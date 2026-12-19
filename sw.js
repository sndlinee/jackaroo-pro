
const CACHE_NAME = "jackaroo-pro-offline-v2";

const FILES_TO_CACHE = [
  "./",
  "./index.html",

  // Tesseract JavaScript
  "./libs/tesseract/tesseract.min.js",
  "./libs/tesseract/worker.min.js",

  // English OCR data
  "./libs/tessdata/eng.traineddata.gz",

  // Core JavaScript loaders
  "./libs/tesseract-core/tesseract-core.js",
  "./libs/tesseract-core/tesseract-core-lstm.js",
  "./libs/tesseract-core/tesseract-core-simd.js",
  "./libs/tesseract-core/tesseract-core-simd-lstm.js",

  // WASM JavaScript loaders
  "./libs/tesseract-core/tesseract-core.wasm.js",
  "./libs/tesseract-core/tesseract-core-simd.wasm.js",
  "./libs/tesseract-core/tesseract-core-lstm.wasm.js",
  "./libs/tesseract-core/tesseract-core-simd-lstm.wasm.js",

  // WASM binaries
  "./libs/tesseract-core/tesseract-core.wasm",
  "./libs/tesseract-core/tesseract-core-simd.wasm",
  "./libs/tesseract-core/tesseract-core-lstm.wasm",
  "./libs/tesseract-core/tesseract-core-simd-lstm.wasm"
];

// Install
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      cache.addAll(FILES_TO_CACHE)
    )
  );

  self.skipWaiting();
});

// Activate
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key.startsWith("jackaroo-pro-offline-")
            && key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    )
  );

  self.clients.claim();
});

// Offline-first file loading
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);

  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;

      return fetch(event.request).then(response => {
        if (response.ok) {
          const copy = response.clone();

          caches.open(CACHE_NAME).then(cache =>
            cache.put(event.request, copy)
          );
        }

        return response;
      });
    })
  );
});
