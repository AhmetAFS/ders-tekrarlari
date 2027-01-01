/* Günlük tekrarın soru seçimi. Aralıklı tekrar: doğru bilinen soru 1, 3, 7, 14, 30 gün sonra döner; yanlış yarın döner.
   Kayıt 'gunluk-v1': { k: { 'uygulama|soru': [kutu, vade günü, yanlış sayısı] }, g: [{ t: 'YYYY-AA-GG', d: doğru, n: soru }], y: { uygulama: programdaki yanlış turunun bittiği gün } } */
const ARALIK = [1, 1, 3, 7, 14, 30], GUNLUK_KAYIT = 'gunluk-v1', TUR = 10;
const gunNo = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
const gunYaz = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const gunlukOku = oku => { const s = oku(GUNLUK_KAYIT) || {}; return { k: s.k || {}, g: s.g || [], y: s.y || {} }; };
const karistir = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* oku: profilin kaydı, meta: tu:m kaydı (sınavlar), sinif: öğrencinin sınıfı, yalniz: programdaki yanlış turu için uygulama kimlikleri */
function turSec(oku, meta, sinif, yalniz) {
  const S = gunlukOku(oku), bugun = gunNo(), U = KATALOG.filter(u => BANKA[u.id] && (!yalniz || yalniz.includes(u.id)));
  const yakin = new Set((meta.sinav || []).filter(s => { const f = gunNo(new Date(s.t + 'T12:00')) - bugun; return f >= 0 && f <= 14; }).map(s => s.d));
  const ozel = new Set((meta.sinav || []).filter(s => U.some(u => u.ders === s.d && u.sinav === s.t)).map(s => s.d)), sinavda = u => u.sinif === sinif && yakin.has(u.ders) && (!ozel.has(u.ders) || (meta.sinav || []).some(s => s.d === u.ders && s.t === u.sinav));
  /* sınavı olan çalışma her zaman önde, sınavı en yakın olan en önde */
  const kalanGun = u => Math.min(...(meta.sinav || []).filter(s => s.d === u.ders).map(s => gunNo(new Date(s.t + 'T12:00')) - bugun).filter(f => f >= 0));
  const H = { vade: [], zayif: [], gorulen: [], yeni: [] };
  for (const u of U) {
    let dr; try { dr = u.durum?.(oku) || (() => ''); } catch { dr = () => ''; }
    const basladi = !!meta.son?.[u.id], onem = sinavda(u) ? 8 - kalanGun(u) * .25 : (basladi ? 2 : 0) + (u.sinif === sinif ? 1 : 0);
    for (const q of BANKA[u.id]) {
      const id = u.id + '|' + q.i, k = S.k[id], x = { id, u, q, on: onem };
      /* yanlış turunda günü gelmemiş olsa da her yanlış alınır, bilinenler yalnızca yer kalırsa girer */
      if (yalniz) { const d = dr(q.i), y = k ? k[0] === 0 : d === 'z'; H[y ? 'zayif' : k || d ? (k && k[1] <= bugun ? 'vade' : 'gorulen') : 'yeni'].push({ ...x, yeni: !k && !d }); continue; }
      if (k) { if (k[1] <= bugun) H.vade.push({ ...x, on: x.on + (k[0] === 0 ? 8 : 0) + Math.min(3, (bugun - k[1]) / 7) }); continue; }
      const d = dr(q.i); H[d === 'z' ? 'zayif' : d === 'g' ? 'gorulen' : 'yeni'].push({ ...x, yeni: d !== 'z' && d !== 'g' });
    }
  }
  const sec = [], say = {};
  const al = (L, n, enCok) => { for (const x of karistir(L).sort((a, b) => b.on - a.on)) { if (n <= 0 || sec.length >= TUR) return; if (sec.includes(x) || (say[x.u.id] || 0) >= enCok) continue; sec.push(x); say[x.u.id] = (say[x.u.id] || 0) + 1; n--; } };
  /* önce günü gelenler, sonra yanlışlar, sonra öğrenilenler; dersler karışsın diye uygulama başına sınır */
  if (yalniz) for (const h of ['zayif', 'vade', 'gorulen', 'yeni']) al(H[h], 10, 10);
  al(H.vade, 7, 4); al(H.zayif, 6, 4); al(H.gorulen, 6, 4); al(H.vade, 10, 10); al(H.zayif, 10, 10); al(H.gorulen, 10, 6); al(H.yeni, 10, 4); al(H.gorulen, 10, 10); al(H.yeni, 10, 10);
  return karistir(sec);
}
/* yazılı cevapları eşitler: büyük/küçük harf, Türkçe işaret, binlik nokta, birim ve sondaki noktalama önemsiz */
const sadeYaz = v => String(v).replace(/[İIı]/g, 'i').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘`´']/g, '').replace(/(\d)\.(?=\d{3}(\D|$))/g, '$1').replace(/^(\d+)\.(\d+)/, '$1,$2').replace(/[.!?]+$/, '').replace(/\s*\/\s*/g, '/').replace(/\s+/g, ' ').trim()
  .replace(/^([\d,/]+)\s*(parca|kutu|kisi|karo|birimkup|kup|ogrenci|kat|cm²|cm2|cm|°|derece|dakika|km|saat|tl)$/, '$1').replace(/^(\d+),(\d*?)0+$/, (m, a, b) => b ? a + ',' + b : a);
