/* Açılmış sayfaları çevrimdışı da çalıştırır. Kod önce ağdan gelir; böylece yeni uygulama ve düzeltmeler hemen görünür. */
importScripts('surumler.js');
const AD = 'tekrar-ussu-s' + SURUMLER[0].no, CEKIRDEK = ['./', 'app.css', 'app.js', 'katalog.js', 'surumler.js', 'plan.js', 'program.js', 'ortak/zaman.js', 'ortak/konsol.js', 'ortak/kopru.js', 'ortak/kasa.js', 'ortak/kilit.js', 'ortak/tank/motor.js', 'ortak/tank/tank.css', 'ortak/ada/oyun.js', 'ortak/ada/mac.js', 'ortak/ada/stil.css', 'gunluk/', 'gunluk/gunluk.js', 'gunluk/secim.js', 'gunluk/gunluk.css', 'gunluk/banka.js', 'manifest.webmanifest', 'ikon/ikon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(AD).then(c => c.addAll(CEKIRDEK)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('tekrar-ussu-') && x !== AD).map(x => caches.delete(x)))).then(() => self.clients.claim())));
/* çalışma saati bildirimine dokununca açık sayfa öne gelir, yoksa ana ekran açılır */
self.addEventListener('notificationclick', e => {
  e.notification.close(); const u = e.notification.data?.url || self.registration.scope;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => { const c = L.find(x => x.url.startsWith(u)); return c ? c.focus() : self.clients.openWindow(u); }));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || r.headers.has('range') || /\.mp3$/.test(u.pathname)) return;
  const bizim = u.origin === location.origin, cdn = /^(fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net)$/.test(u.hostname);
  if (!bizim && !cdn) return;
  const anahtar = bizim ? u.origin + u.pathname : r.url; // ?p=profil önbelleği çoğaltmasın
  e.respondWith((async () => {
    const c = await caches.open(AD), ag = () => fetch(r).then(y => { if (y.ok || y.type === 'opaque') c.put(anahtar, y.clone()).catch(() => { }); return y; });
    if (cdn || /\.(webp|png|woff2)$/.test(u.pathname)) { const v = await c.match(anahtar); if (v) { if (bizim) e.waitUntil(ag().catch(() => { })); return v; } return ag(); }
    try { return await ag(); } catch (h) { const v = await c.match(anahtar); if (v) return v; throw h; }
  })());
});
