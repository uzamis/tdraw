// T-Draw servis çalışanı: önce bilgisayardaki kopyayı açar, yenisini arka planda indirir (güncelleme bir sonraki açılışta görünür).
const CACHE = 'tdraw-web-4', OCCT = 'tdraw-occt-1';   // OCCT: STEP okuyucu; site güncellenince yeniden inmez
const TEMEL = ['index.html', 'lib/supabase.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(TEMEL.map(u => new Request(u, {cache:'reload'}))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== OCCT).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
async function kaydet(ad, anahtar, res){ if (res && res.ok) await (await caches.open(ad)).put(anahtar, res.clone()); return res; }
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.indexOf('/occt/') >= 0){   // büyük okuyucu dosyaları: önbellekte varsa ağa çıkma
    e.respondWith(caches.match(u.href).then(r => r || fetch(e.request).then(res => kaydet(OCCT, u.href, res)))); return;
  }
  // sayfa hep tek anahtarla saklanır; giriş dönüşündeki ?code=... önbelleğe yazılmaz
  const sayfa = e.request.mode === 'navigate';
  const kok = new URL('./', self.registration.scope).pathname;
  if (sayfa && u.pathname !== kok && u.pathname !== kok + 'index.html') return;   // gizlilik gibi başka sayfalar: doğrudan ağ
  if (!sayfa && u.search) return;
  const anahtar = sayfa ? new URL('index.html', self.registration.scope).href : u.href;
  const ag = fetch(anahtar, {cache:'no-cache'}).then(res => kaydet(CACHE, anahtar, res));
  e.waitUntil(ag.catch(() => {}));
  e.respondWith(caches.match(anahtar).then(r => r || ag));
});
