const CACHE_NAME = 'gamma-x-ultimate-alert-v1';
const APP_SHELL = ['./', './index.html', './manifest.json', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-512-maskable.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET') return;
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    caches.match(req).then((cached) => cached || fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
      return res;
    }).catch(() => cached))
  );
});

// THIS is what fires even when the PWA is closed — the backend's background
// scheduler sends a push message, the OS wakes this service worker, and it
// shows a system notification with vibration. Not literally the phone's
// alarm-clock sound (browsers don't allow that), but a strong, hard-to-miss alert.
self.addEventListener('push', (event) => {
  let data = { title: 'Gamma X Alert', body: '' };
  try { data = event.data.json(); } catch (e) { data.body = event.data ? event.data.text() : ''; }
  const options = {
    body: data.body || '',
    vibrate: [300, 100, 300, 100, 300, 100, 300],
    tag: 'gammax-ultimate-signal',
    requireInteraction: true,
    icon: './icons/icon-192.png',
    badge: './icons/icon-192.png',
    data
  };
  event.waitUntil(self.registration.showNotification(data.title || 'Gamma X Alert', options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow('./'));
});
