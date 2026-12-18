// Service worker: permite abrir la app instalada sin conexión.
// - Archivos con hash en el nombre (JS de Expo, fuentes): primero la caché, nunca cambian.
// - Todo lo demás (index.html, manifest, íconos): primero la red, y la caché si no hay conexión.
// La caché se separa por scope, por si hay más de una app publicada en el mismo dominio.
const CACHE = 'finanz:' + self.registration.scope;
const SHELL = ['./', 'manifest.webmanifest', 'icons/apple-touch-icon.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

const isHashed = (url) => url.pathname.includes('/_expo/static/') || url.pathname.includes('/assets/');

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) (await caches.open(CACHE)).put(request, response.clone());
  return response;
}

async function networkFirst(request, fallbackUrl) {
  try {
    const response = await fetch(request);
    if (response.ok) (await caches.open(CACHE)).put(request, response.clone());
    return response;
  } catch (error) {
    const cached = (await caches.match(request)) || (fallbackUrl && (await caches.match(fallbackUrl)));
    if (cached) return cached;
    throw error;
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;

  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request, self.registration.scope));
  } else if (isHashed(url)) {
    event.respondWith(cacheFirst(request));
  } else {
    event.respondWith(networkFirst(request));
  }
});
