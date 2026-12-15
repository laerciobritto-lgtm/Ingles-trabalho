/* Guarda o app no aparelho para abrir rápido e funcionar sem internet. */
const CACHE = 'ingles-v0.4.7';
const FILES = ['./', 'index.html', 'app.css', 'firebase-config.js', 'content.js', 'auth.js', 'tutor.js', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon.svg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Rede primeiro (assim cada versão nova aparece logo); sem internet, usa a cópia guardada.
  e.respondWith(fetch(e.request).then(res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return res; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
