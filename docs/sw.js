// T-Draw servis çalışanı: çevrimdışı açılış için önbellek. Siteyi güncelleyince CACHE adındaki sürümü artırın.
const CACHE = 'tdraw-web-2';
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png']))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const kaydet = res => { if (res && res.ok){ const cp = res.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); } return res; };
  if (u.pathname.indexOf('/occt/') >= 0) e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(kaydet)));   // büyük okuyucu dosyaları: önce önbellek
  else e.respondWith(fetch(e.request).then(kaydet).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));   // diğerleri: önce ağ, yoksa önbellek
});
