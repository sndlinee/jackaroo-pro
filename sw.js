const CACHE_NAME = "jackaroo-pro-offline-v1";

const FILES_TO_CACHE = [
  "./",
  "./index.html",

  // Tesseract OCR library
  "./libs/tesseract/tesseract.min.js",
  "./libs/tesseract/worker.min.js",

  // OCR language data
  "./libs/tessdata/eng.traineddata.gz",

  // Tesseract WASM core files
  "./libs/tesseract-core/tesseract-core.wasm.js",
  "./libs/tesseract-core/tesseract-core-simd.wasm.js",
  "./libs/tesseract-core/tesseract-core-lstm.wasm.js",
  "./libs/tesseract-core/tesseract-core-simd-lstm.wasm.js",

  "./libs/tesseract-core/tesseract-core.wasm",
  "./libs/tesseract-core/tesseract-core-simd.wasm",
  "./libs/tesseract-core/tesseract-core-lstm.wasm",
  "./libs/tesseract-core/tesseract-core-simd-lstm.wasm"
];

// Install and cache app files
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(FILES_TO_CACHE);
    })
  );

  self.skipWaiting();
});

// Activate service worker
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      );
    })
  );

  self.clients.claim();
});

// Serve cached files offline
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.match(event.request).then(cachedResponse => {
      if (cachedResponse) {
        return cachedResponse;
      }

      return fetch(event.request).then(response => {
        return response;
      });
    })
  );
});
