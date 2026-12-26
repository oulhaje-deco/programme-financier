import { getToken, onMessage } from 'firebase/messaging';
import { FIREBASE_VAPID_KEY, getFirebaseMessaging } from '../firebase';
import { PageId } from '../types';
import { getNotificationPermission, parsePageParam } from './pushNotifications';

const FCM_TOKEN_KEY = 'barnamaji_mali_fcm_token_v1';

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
  reason?: 'missing-vapid' | 'permission-denied' | 'unsupported' | 'sw-missing' | 'error';
}

async function getActiveServiceWorkerRegistration(): Promise<ServiceWorkerRegistration | null> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return null;
  try {
    const existing = await navigator.serviceWorker.getRegistration();
    if (existing) return existing;
    // Wait briefly in case registration is still finishing
    return await Promise.race([
      navigator.serviceWorker.ready,
      new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 2500)),
    ]);
  } catch {
    return null;
  }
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
    const registration = await getActiveServiceWorkerRegistration();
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
    return { token: null, reason: 'error' };
  } catch {
    return { token: null, reason: 'error' };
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
    const title = payload.notification?.title ?? payload.data?.title ?? 'برنامجي المالي';
    const body = payload.notification?.body ?? payload.data?.body ?? '';
    const page = parsePageParam(payload.data?.page) ?? 'income';
    const tag = payload.data?.tag;
    if (title || body) {
      onPayload({ title, body, page, tag });
    }
  });

  return unsubscribe;
}
