import { initializeApp } from 'firebase/app';
import { getAnalytics, isSupported as isAnalyticsSupported } from 'firebase/analytics';
import {
  getMessaging,
  isSupported as isMessagingSupported,
  type Messaging,
} from 'firebase/messaging';

export const firebaseConfig = {
  apiKey: 'AIzaSyBQsI-MaVlPmIEHRL9lnF9h8gCDfrrH47k',
  authDomain: 'barnamaji-mali.firebaseapp.com',
  projectId: 'barnamaji-mali',
  storageBucket: 'barnamaji-mali.firebasestorage.app',
  messagingSenderId: '272368201073',
  appId: '1:272368201073:web:03a91c2bceb7f5d3351ad0',
  measurementId: 'G-2KJN7L9WRD',
};

// Public Web Push certificate key from Firebase Console -> Project Settings -> Cloud Messaging
export const FIREBASE_VAPID_KEY =
  (import.meta.env.VITE_FIREBASE_VAPID_KEY as string | undefined)?.trim() ||
  'BEiR-HtvPG7Fo2ElgFYcGrQgbNCyqpzNdLumbZdZryis06Fe8hDy40fpyCzYOXP_rRiFyfg3bWlaaidhhi5i_MY';

export const firebaseApp = initializeApp(firebaseConfig);

export function initFirebaseAnalytics(): void {
  if (typeof window === 'undefined') return;
  void isAnalyticsSupported()
    .then((supported) => {
      if (supported) getAnalytics(firebaseApp);
    })
    .catch(() => {
      // Analytics is optional and may be blocked by ad blockers or iframe policies
    });
}

let messagingPromise: Promise<Messaging | null> | null = null;

export function getFirebaseMessaging(): Promise<Messaging | null> {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (!messagingPromise) {
    messagingPromise = isMessagingSupported()
      .then((supported) => (supported ? getMessaging(firebaseApp) : null))
      .catch(() => null);
  }
  return messagingPromise;
}
