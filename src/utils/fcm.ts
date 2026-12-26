import { getToken, onMessage } from 'firebase/messaging';
import { FIREBASE_VAPID_KEY, getFirebaseMessaging } from '../firebase';
import { PageId } from '../types';
import { getNotificationPermission, parsePageParam } from './pushNotifications';

const FCM_TOKEN_KEY = 'barnamaji_mali_fcm_token_v1';
export const FCM_SW_URL = '/firebase-messaging-sw.js';
export const FCM_SW_SCOPE = '/firebase-cloud-messaging-push-scope';

export function getConfiguredVapidKey(): string {
  return FIREBASE_VAPID_KEY;
}

export function getSavedFcmToken(): string | null {
  try {
    return window.localStorage.getItem(FCM_TOKEN_KEY);
  } catch {
    return null;
  }
}

export interface FcmRegistrationResult {
  token: string | null;
  reason?:
    | 'missing-vapid'
    | 'permission-denied'
    | 'unsupported'
    | 'sw-missing'
    | 'error';
  errorMessage?: string;
}

export interface FcmDiagnosticStatus {
  permission: NotificationPermission | 'unsupported';
  fcmSupported: boolean;
  swActive: boolean;
  swScope: string | null;
  hasVapidKey: boolean;
  token: string | null;
  isEmbedded: boolean;
}

function isInsideIframe(): boolean {
  try {
    return typeof window !== 'undefined' && window.self !== window.top;
  } catch {
    return true;
  }
}

async function waitForServiceWorkerActive(
  registration: ServiceWorkerRegistration,
  timeoutMs = 5000,
): Promise<ServiceWorkerRegistration | null> {
  if (registration.active) return registration;

  const candidate = registration.installing || registration.waiting;
  if (!candidate) return registration.active ? registration : null;

  return new Promise((resolve) => {
    let settled = false;
    const finish = (reg: ServiceWorkerRegistration | null) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      candidate.removeEventListener('statechange', onStateChange);
      resolve(reg);
    };

    const onStateChange = () => {
      if (registration.active || candidate.state === 'activated') {
        finish(registration);
      } else if (candidate.state === 'redundant') {
        finish(null);
      }
    };

    const timer = window.setTimeout(() => {
      finish(registration.active ? registration : null);
    }, timeoutMs);

    candidate.addEventListener('statechange', onStateChange);
  });
}

export async function getExistingPushServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }
  try {
    const rootReg = await navigator.serviceWorker.getRegistration('/');
    if (rootReg && rootReg.active) return rootReg;

    const fcmReg = await navigator.serviceWorker.getRegistration(FCM_SW_SCOPE);
    if (fcmReg && fcmReg.active) return fcmReg;

    return rootReg || fcmReg || null;
  } catch {
    return null;
  }
}

async function getOrRegisterFcmServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }
  try {
    // 1. Reuse production Workbox SW at root if already registered
    const rootReg = await navigator.serviceWorker.getRegistration('/');
    if (rootReg) {
      const activeRoot = await waitForServiceWorkerActive(rootReg);
      if (activeRoot) return activeRoot;
    }

    // 2. Reuse existing dedicated FCM SW if already registered
    const existingFcm = await navigator.serviceWorker.getRegistration(FCM_SW_SCOPE);
    if (existingFcm) {
      const activeFcm = await waitForServiceWorkerActive(existingFcm);
      if (activeFcm) return activeFcm;
    }

    // 3. Register /firebase-messaging-sw.js under Firebase's standard scope
    //    so FCM works on dev preview too without conflicting with Workbox /sw.js.
    const registered = await navigator.serviceWorker.register(FCM_SW_URL, {
      scope: FCM_SW_SCOPE,
    });
    return await waitForServiceWorkerActive(registered);
  } catch (err) {
    console.warn('[FCM] Service worker registration failed:', err);
    return null;
  }
}

export async function getFcmDiagnosticStatus(): Promise<FcmDiagnosticStatus> {
  const permission = getNotificationPermission();
  const messaging = await getFirebaseMessaging();
  const swReg = await getExistingPushServiceWorker();
  return {
    permission,
    fcmSupported: Boolean(messaging),
    swActive: Boolean(swReg?.active),
    swScope: swReg?.scope ?? null,
    hasVapidKey: Boolean(getConfiguredVapidKey()),
    token: getSavedFcmToken(),
    isEmbedded: isInsideIframe(),
  };
}

export async function registerFcmToken(): Promise<FcmRegistrationResult> {
  const perm = getNotificationPermission();
  if (perm !== 'granted') {
    return { token: null, reason: 'permission-denied' };
  }

  const vapidKey = getConfiguredVapidKey();
  if (!vapidKey) {
    return { token: null, reason: 'missing-vapid' };
  }

  const messaging = await getFirebaseMessaging();
  if (!messaging) {
    return { token: null, reason: 'unsupported' };
  }

  try {
    const registration = await getOrRegisterFcmServiceWorker();
    if (!registration) {
      return { token: null, reason: 'sw-missing' };
    }

    const token = await getToken(messaging, {
      vapidKey,
      serviceWorkerRegistration: registration,
    });

    if (token) {
      try {
        window.localStorage.setItem(FCM_TOKEN_KEY, token);
      } catch {
        // Ignore storage errors
      }
      return { token };
    }
    return { token: null, reason: 'error', errorMessage: 'Empty FCM token' };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    console.warn('[FCM] getToken failed:', errorMessage);
    return { token: null, reason: 'error', errorMessage };
  }
}

export async function listenForegroundFcmMessages(
  onPayload: (msg: { title: string; body: string; page: PageId; tag?: string }) => void,
): Promise<() => void> {
  const messaging = await getFirebaseMessaging();
  if (!messaging) {
    return () => {};
  }

  const unsubscribe = onMessage(messaging, (payload) => {
    const title =
      payload.notification?.title ?? payload.data?.title ?? 'برنامجي المالي';
    const body = payload.notification?.body ?? payload.data?.body ?? '';
    const page = parsePageParam(payload.data?.page) ?? 'expenses';
    const tag = payload.data?.tag;
    if (title || body) {
      onPayload({ title, body, page, tag });
    }
  });

  return unsubscribe;
}
