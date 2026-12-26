/* Push & Notification click handler imported by the Workbox service worker.
 * Compatible with both standard Web Push and Firebase Cloud Messaging (FCM) payloads.
 */

self.addEventListener('push', function (event) {
  var payload = {};
  if (event.data) {
    try {
      payload = event.data.json();
    } catch (e) {
      payload = { notification: { body: event.data.text() } };
    }
  }

  var notif = payload.notification || {};
  var data = payload.data || {};
  var fcmOptions = payload.fcmOptions || {};
  var title = notif.title || data.title || 'برنامجي المالي';
  var body = notif.body || data.body || '';
  var page = data.page || 'expenses';
  var tag = data.tag || notif.tag || payload.collapse_key || 'barnamaji-mali-' + page;
  var url = fcmOptions.link || data.url || '/?page=' + encodeURIComponent(page);

  event.waitUntil(
    self.registration.showNotification(title, {
      body: body,
      icon: notif.icon || '/pwa-192x192.png',
      badge: '/pwa-192x192.png',
      tag: tag,
      renotify: true,
      dir: 'auto',
      vibrate: [150, 80, 150],
      data: {
        page: page,
        url: url,
      },
    }),
  );
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  var data = event.notification.data || {};
  var page = typeof data.page === 'string' && data.page ? data.page : '';
  var rawUrl = typeof data.url === 'string' && data.url ? data.url : '';

  var targetPath = '/';
  if (rawUrl && rawUrl.indexOf(self.location.origin) === 0) {
    targetPath = rawUrl;
  } else if (rawUrl && rawUrl.indexOf('/') === 0) {
    targetPath = rawUrl;
  } else if (page) {
    targetPath = '/?page=' + encodeURIComponent(page);
  }

  var resolvedPage = page;
  if (!resolvedPage && targetPath.indexOf('page=') !== -1) {
    try {
      resolvedPage = new URL(targetPath, self.location.origin).searchParams.get('page') || '';
    } catch (e) {
      resolvedPage = '';
    }
  }

  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then(function (clientList) {
        for (var i = 0; i < clientList.length; i++) {
          var client = clientList[i];
          if (client.url.indexOf(self.location.origin) === 0 && 'focus' in client) {
            if (resolvedPage) {
              client.postMessage({
                type: 'NOTIFICATION_NAVIGATE',
                page: resolvedPage,
              });
            }
            return client.focus();
          }
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(targetPath);
        }
        return undefined;
      }),
  );
});
