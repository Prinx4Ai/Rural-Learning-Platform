// ---- Service Worker ----
const CACHE_NAME = 'stem-cache-v1';
const urlsToCache = [
    '/',
    '/index.html',
    '/quiz.html',
    '/styles.css',
    '/app.js',
    '/assets/logo.png',
    '/assets/background.jpg'
];

// Install event: cache all essential files
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('[ServiceWorker] Caching app shell');
                return cache.addAll(urlsToCache);
            })
    );
    self.skipWaiting();
});

// Activate event: clean up old caches
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cache => {
                    if (cache !== CACHE_NAME) {
                        console.log('[ServiceWorker] Removing old cache:', cache);
                        return caches.delete(cache);
                    }
                })
            );
        })
    );
    self.clients.claim();
});

// Fetch event: serve cached content if offline
self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                // Serve cached file if available
                if (response) return response;

                // Otherwise, fetch from network
                return fetch(event.request)
                    .then(fetchResponse => {
                        // Optionally cache new GET requests dynamically
                        if (event.request.method === 'GET') {
                            caches.open(CACHE_NAME).then(cache => {
                                cache.put(event.request, fetchResponse.clone());
                            });
                        }
                        return fetchResponse;
                    })
                    .catch(() => {
                        // Offline fallback for pages
                        if (event.request.destination === 'document') {
                            return caches.match('/index.html');
                        }
                    });
            })
    );
});
