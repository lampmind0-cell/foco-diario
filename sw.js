// Mude a versão (v1 -> v2) sempre que alterar qualquer ficheiro
const PREFIXO = 'foco-diario-';
const CACHE = PREFIXO + 'v1';
const FICHEIROS = ['./', './index.html', './styles.css', './app.js', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
const URLS = FICHEIROS.map(f => new URL(f, self.location).href);

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FICHEIROS.map(f => new Request(f, { cache: 'reload' }))))
));
// Apaga apenas versões antigas desta aplicação
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIXO) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  url.search = ''; url.hash = '';
  // Outros domínios e ficheiros fora da lista seguem normalmente para a rede
  if (e.request.method !== 'GET' || !URLS.includes(url.href)) return;
  e.respondWith(caches.open(CACHE).then(async c => (await c.match(url.href)) || fetch(e.request)));
});
