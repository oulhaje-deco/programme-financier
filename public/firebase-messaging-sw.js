/* Firebase Cloud Messaging service worker (used when Workbox /sw.js is not active,
 * e.g. dev preview or default /firebase-cloud-messaging-push-scope registration).
 * Shares the exact same push & notificationclick logic from /push-sw.js.
 */
importScripts('/push-sw.js');

self.addEventListener('install', function () {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(self.clients.claim());
});
