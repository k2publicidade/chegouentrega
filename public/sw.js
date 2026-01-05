// Service Worker for Chegou Entrega PWA
// Handles offline functionality and cache management

const CACHE_VERSION = 'v1-chegou-entrega';
const RUNTIME_CACHE = 'runtime';
const STATIC_ASSETS = 'static-assets';

// Assets to cache on install
const STATIC_ASSETS_TO_CACHE = [
  '/',
  '/manifest.json',
  '/offline.html',
];

// Install event - cache static assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_ASSETS).then((cache) => {
      return cache.addAll(STATIC_ASSETS_TO_CACHE).catch((err) => {
        console.log('Error caching static assets:', err);
      });
    })
  );
  self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== STATIC_ASSETS && cacheName !== RUNTIME_CACHE) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch event - implement caching strategies
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip cross-origin requests
  if (url.origin !== location.origin) {
    return;
  }

  // Skip API routes - NetworkFirst strategy
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/admin/api/')) {
    event.respondWith(networkFirst(request));
    return;
  }

  // Skip POST, PUT, DELETE - always go to network
  if (request.method !== 'GET') {
    event.respondWith(fetch(request));
    return;
  }

  // Images - CacheFirst strategy (30 days)
  if (request.destination === 'image') {
    event.respondWith(cacheFirst(request, 30 * 24 * 60 * 60));
    return;
  }

  // Fonts - CacheFirst strategy (60 days)
  if (request.destination === 'font') {
    event.respondWith(cacheFirst(request, 60 * 24 * 60 * 60));
    return;
  }

  // CSS, JS - StaleWhileRevalidate strategy
  if (request.destination === 'style' || request.destination === 'script') {
    event.respondWith(staleWhileRevalidate(request));
    return;
  }

  // HTML pages - NetworkFirst strategy
  if (request.mode === 'navigate' || request.destination === 'document') {
    event.respondWith(networkFirst(request, 5));
    return;
  }

  // Default - NetworkFirst
  event.respondWith(networkFirst(request));
});

// NetworkFirst strategy: Try network first, fallback to cache
async function networkFirst(request, timeoutSeconds = 10) {
  const cache = await caches.open(RUNTIME_CACHE);

  try {
    const networkPromise = fetch(request);
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Network timeout')), timeoutSeconds * 1000)
    );

    const response = await Promise.race([networkPromise, timeoutPromise]);

    // Cache successful responses
    if (response.ok) {
      cache.put(request, response.clone());
    }

    return response;
  } catch (error) {
    const cachedResponse = await cache.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }

    // Return offline page for navigation requests
    if (request.mode === 'navigate') {
      return cache.match('/offline.html').catch(() => {
        return new Response('Você está offline. Por favor, verifique sua conexão.', {
          status: 503,
          statusText: 'Service Unavailable',
          headers: new Headers({
            'Content-Type': 'text/plain',
          }),
        });
      });
    }

    return new Response('Recurso não disponível offline.', {
      status: 503,
      statusText: 'Service Unavailable',
    });
  }
}

// CacheFirst strategy: Use cache, fallback to network
async function cacheFirst(request, maxAge = 24 * 60 * 60) {
  const cache = await caches.open(RUNTIME_CACHE);
  const cachedResponse = await cache.match(request);

  if (cachedResponse) {
    return cachedResponse;
  }

  try {
    const networkResponse = await fetch(request);

    if (networkResponse.ok) {
      cache.put(request, networkResponse.clone());
    }

    return networkResponse;
  } catch (error) {
    return new Response('Recurso não disponível offline.', {
      status: 503,
      statusText: 'Service Unavailable',
    });
  }
}

// StaleWhileRevalidate strategy: Return cache, update in background
async function staleWhileRevalidate(request) {
  const cache = await caches.open(RUNTIME_CACHE);
  const cachedResponse = await cache.match(request);

  const fetchPromise = fetch(request).then((networkResponse) => {
    if (networkResponse.ok) {
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  });

  return cachedResponse || fetchPromise;
}

// Handle messages from clients
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
