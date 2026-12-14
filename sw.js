const CACHE_NAME = "travessia-literaria-v2";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./favicon.ico",
  "./fonts/fonts.css",
  "./fonts/inter-latin-400-normal.woff2",
  "./fonts/inter-latin-500-normal.woff2",
  "./fonts/inter-latin-600-normal.woff2",
  "./fonts/inter-latin-700-normal.woff2",
  "./fonts/inter-latin-800-normal.woff2",
  "./fonts/inter-latin-ext-400-normal.woff2",
  "./fonts/inter-latin-ext-500-normal.woff2",
  "./fonts/inter-latin-ext-600-normal.woff2",
  "./fonts/inter-latin-ext-700-normal.woff2",
  "./fonts/inter-latin-ext-800-normal.woff2",
  "./fonts/lora-latin-400-italic.woff2",
  "./fonts/lora-latin-400-normal.woff2",
  "./fonts/lora-latin-600-normal.woff2",
  "./fonts/lora-latin-ext-400-italic.woff2",
  "./fonts/lora-latin-ext-400-normal.woff2",
  "./fonts/lora-latin-ext-600-normal.woff2",
  "./icons/apple-touch-icon.png",
  "./icons/favicon-16.png",
  "./icons/favicon-32.png",
  "./icons/icon-128.png",
  "./icons/icon-144.png",
  "./icons/icon-192.png",
  "./icons/icon-256.png",
  "./icons/icon-384.png",
  "./icons/icon-512.png",
  "./icons/icon-72.png",
  "./icons/icon-96.png",
  "./icons/icon-maskable-192.png",
  "./icons/icon-maskable-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  // Nunca intercepta o envio de resultados ao Google Forms: sempre precisa ir direto à rede.
  if (event.request.url.includes("docs.google.com/forms")) return;

  // Página (HTML): busca primeiro na rede, para o aluno sempre ter a versão mais recente;
  // sem internet, usa a cópia guardada.
  const isPage = event.request.mode === "navigate" ||
    (event.request.headers.get("accept") || "").includes("text/html");
  if (isPage) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          return response;
        })
        .catch(() => caches.match(event.request).then((c) => c || caches.match("./index.html")))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          if (response && response.status === 200 && event.request.method === "GET") {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => cached);
    })
  );
});
