/* Guarda o app no aparelho para abrir rápido e funcionar sem internet. */
const CACHE = 'ingles-v0.7.1';
const FILES = ['./', 'index.html', 'app.css', 'firebase-config.js', 'content.js', 'auth.js', 'tutor.js', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon.svg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
/* as gravações das frases ficam num cache próprio, que não é apagado a cada versão nova:
   o nome do arquivo muda quando a frase muda, então a cópia guardada vale para sempre */
const AUDIO = 'ingles-audio-1';
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== AUDIO).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (/\/audio\/[a-z]{2}-[fm]\/[0-9a-f]{8}\.mp3$/.test(u.pathname)) {
    e.respondWith(caches.open(AUDIO).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(res => { if (res.ok && res.status === 200) c.put(e.request, res.clone()); return res; }))));
    return;
  }
  // Rede primeiro (assim cada versão nova aparece logo); sem internet, usa a cópia guardada.
  e.respondWith(fetch(e.request).then(res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return res; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
