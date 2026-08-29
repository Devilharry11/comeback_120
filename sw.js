// Comeback // 120 — service worker
// Caches only the static shell (HTML/manifest/icons/fonts) so the app loads
// instantly on repeat visits and shows something on a flaky connection.
// It deliberately does NOT cache or replay API calls to Supabase — habit
// logs, scores, streaks, reviews and checkpoints always come from the
// database, never from a stale offline cache, to avoid silently showing
// or losing out-of-date data.

const CACHE_NAME = 'comeback120-shell-v1';
const SHELL_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icons/icon-192.png',
  '/icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Never intercept API calls — those must always hit the network.
  if (url.hostname.includes('supabase.co') || event.request.method !== 'GET') {
    return;
  }

  // Shell assets: cache-first, falling back to network.
  if (SHELL_ASSETS.some((path) => url.pathname === path) || url.origin === self.location.origin) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        const network = fetch(event.request)
          .then((resp) => {
            if (resp && resp.ok) {
              const clone = resp.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
            }
            return resp;
          })
          .catch(() => cached);
        return cached || network;
      })
    );
  }
});
