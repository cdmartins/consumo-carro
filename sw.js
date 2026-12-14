// Service worker do Rende+: guarda os arquivos do app para abrir mesmo sem internet.
const VERSAO = 'rende-v1';
const ARQUIVOS = ['./', './index.html', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSAO).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if(e.request.method !== 'GET' || url.origin !== location.origin) return;
  // Rede primeiro (pega atualizações); sem internet, usa a cópia guardada.
  e.respondWith(
    fetch(e.request).then(res => {
      if(res.ok){ const copia = res.clone(); caches.open(VERSAO).then(c => c.put(e.request, copia)); }
      return res;
    }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('./index.html')))
  );
});
