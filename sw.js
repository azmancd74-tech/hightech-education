/* =========================================================
   HIGHTECH EDUCATION — service worker (PWA / luar talian)
   Strategi: rangkaian dahulu, cache sebagai sandaran.
   ========================================================= */

const CACHE_NAME = 'hte-v3';

const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './books.js',
  './reader.js',
  './cloud.js',
  './supabase-config.js',
  './encyclopedia/index.js',
  './encyclopedia/helpers.js',
  './encyclopedia/sains.js',
  './encyclopedia/matematik.js',
  './encyclopedia/sejarah.js',
  './encyclopedia/geografi.js',
  './encyclopedia/bahasa.js',
  './encyclopedia/teknologi.js',
  './encyclopedia/kesihatan.js',
  './encyclopedia/alam-sekitar.js',
  './pdf-reader.js',
  './manifest.webmanifest',
  './assets/favicon.svg',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/apple-touch-icon.png',
  './assets/pdf/modul-pecahan.pdf',
  './assets/vendor/pdfjs/pdf.min.mjs',
  './assets/vendor/pdfjs/pdf.worker.min.mjs',
  './assets/vendor/supabase/supabase.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const fresh = await fetch(request);
        if (fresh && fresh.ok) {
          cache.put(request, fresh.clone()).catch(() => {});
        }
        return fresh;
      } catch {
        const cached = await cache.match(request);
        if (cached) return cached;

        // Untuk navigasi, pulangkan halaman utama jika ia tersimpan.
        if (request.mode === 'navigate') {
          const fallback = await cache.match('./index.html');
          if (fallback) return fallback;
        }

        return Response.error();
      }
    })(),
  );
});
