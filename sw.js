// Cambia il numero a ogni pubblicazione, altrimenti i telefoni tengono la versione vecchia.
const VERSIONE = "verimed-v11";
const FILE = ["./", "index.html", "style.css", "app.js", "dati.js", "farmacie.js", "nomi.js", "regole.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "favicon.svg", "favicon-32.png", "apple-touch-icon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSIONE).then(c => c.addAll(FILE))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== VERSIONE).map(n => caches.delete(n)))));
  self.clients.claim();
});
// Prima la rete, poi la copia salvata: in sviluppo vedi sempre l'ultima versione, senza rete funziona lo stesso.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then(r => { const copia = r.clone(); caches.open(VERSIONE).then(c => c.put(e.request, copia)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
