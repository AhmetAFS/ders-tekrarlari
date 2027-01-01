/* Çalışma programı hesabı (ekran program.js içinde). Ekrana dokunmaz; ana ekran ve denemeler aynı kuralları kullanır.
   Kurallar: her sınavın öğrenme görevleri sınavdan iki gün önceye kadar biter; son akşama final, yazılı provası ve yanlış turu kalır.
   Yük günlere dengeli yayılır, bir günde en çok üç (uzun günlerde dört) ders olur, sınavı yakın olan ders önce gelir.
   Süre yetmezse planla() en az önemli görevleri bırakır, program bunu açıkça söyler.
   Ayarlar tu:m kaydının plan alanında durur:
     hi, hs: hafta içi ve hafta sonu dakikası · gun: { tarih: o günün dakikası } · bi, bs: başlama saatleri · uy: uyarı açık mı · ch: cihaz
     uyg: { 'ders|sınav tarihi': [seçilen uygulamalar] } · df: { 'ders|tarih': defter görevi sayısı } · sab: { görev: elle seçilen gün } · yap: { defter görevi: bittiği gün }
     bugun: { t: gün, g: [görevler], a: ayar izi, n, b } · gec: [{ t, n: planlanan, b: biten, e: [yapılmayan görevler] }] */
const PLAN0 = { hi: 50, hs: 90, bi: '17:00', bs: '', uy: 1, ch: 'baba', gun: {}, uyg: {}, df: {}, sab: {}, yap: {}, gec: [] };
const planAyar = m => ({ ...PLAN0, ...(m.plan || {}) });
const gunEkle = (t, n) => { const [y, a, g] = t.split('-').map(Number); return new Date(Date.UTC(y, a - 1, g + n)).toISOString().slice(0, 10); };
const gunFark = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5), haftaSonu = t => [0, 6].includes(new Date(t + 'T00:00Z').getUTCDay());
const gunDk = (A, t) => A.gun[t] ?? (haftaSonu(t) ? A.hs : A.hi);

/* sınav için kullanılabilecek uygulamalar ve seçili olanlar: önce o sınava hazırlanan, yoksa aynı dersin en yenisi */
function planUyg(s, A, sinif) {
  const U = KATALOG.filter(u => u.ders === s.d && u.gorev), B = U.filter(u => u.sinif === sinif), o = B.filter(u => u.sinav === s.t), sec = A.uyg[s.d + '|' + s.t];
  return { U, S: sec ? U.filter(u => sec.includes(u.id)) : o.length ? o : B.sort((a, b) => a.eklendi < b.eklendi ? 1 : -1).slice(0, 1) };
}
/* bir sınavın bütün görevleri, yapılma sırasıyla */
function planGorev(s, A, sinif, oku) {
  const e = s.d + '|' + s.t, aksam = gunEkle(s.t, -1), { S } = planUyg(s, A, sinif), L = [];
  for (const u of S) { let g = []; try { g = u.gorev(oku); } catch { } for (const x of g) L.push({ ...x, id: u.id + '/' + x.k, e, d: s.d, t: s.t, u }); }
  const df = A.df[e] ?? (S.length ? 0 : 3);
  for (let i = 1; i <= df; i++) L.push({ id: `defter/${e}/${i}`, e, d: s.d, t: s.t, k: 'defter', ad: 'Defterinden çalış', ack: i < df ? 'Konu tekrarı ve örnek sorular' : 'Son tekrar: yanlışların ve formüllerin', dk: 20, s: i === df && df > 1 ? 1 : 0, ok: !!A.yap[`defter/${e}/${i}`] });
  if (S.length) { const y = oku('gunluk-v1')?.y || {}, sb = A.sab[`yanlis/${e}`], ilk = gunEkle(aksam, -2), bas = sb && sb < ilk ? sb : ilk; L.push({ id: `yanlis/${e}`, e, d: s.d, t: s.t, k: 'yanlis', ad: 'Yanlış turu', ack: 'Zorlandığın 10 soru', dk: 5, s: 1, ok: S.every(u => y[u.id] >= bas), us: S.map(u => u.id) }); }
  return L.filter(x => !x.s).concat(L.filter(x => x.s));
}

/* görevleri günlere dağıtır. C: gün → dakika, L: bitmemiş görevler, bugun: ilk gün, siki: karıştırmadan yalnızca sınav sırasıyla */
function dagit(L, C, bugun, sab, siki) {
  const son = L.reduce((a, x) => x.t > a ? x.t : a, gunEkle(bugun, 1)), G = []; for (let t = bugun; t < son; t = gunEkle(t, 1)) G.push({ t, cap: C(t), L: [], dk: 0 });
  const gun = t => G[gunFark(bugun, t)], koy = (g, x) => { g.L.push(x); g.dk += x.dk; }, H = [], sig = [];
  for (const [no, x0] of L.entries()) { // elle taşınan görev seçilen günde kalır
    const x = { ...x0, no };
    const aks = gunEkle(x.t, -1), t = sab[x.id];
    if (t && t >= bugun && t <= aks) koy(gun(t), x); else H.push({ ...x, aks, son: x.s || aks <= bugun ? aks : gunEkle(aks, -1) });
  }
  /* önce son akşamlar ayrılır; sığmayan akşam görevi öğrenme görevleriyle birlikte öne alınır */
  const havuz = H.filter(x => !x.s);
  for (const x of H.filter(x => x.s)) { const g = gun(x.aks); if (g.dk + x.dk <= g.cap) koy(g, x); else havuz.push({ ...x, son: x.aks > bugun ? gunEkle(x.aks, -1) : x.aks }); }
  const bos = g => Math.max(0, g.cap - g.dk), uygun = (x, t) => !x.s || t >= gunEkle(x.aks, -2); // öne alınan akşam görevi sınavdan en çok üç gün önce yapılır
  for (let i = 0; i < G.length && havuz.length; i++) {
    const g = G[i], F = t => { let n = 0; for (let j = i; j < G.length && G[j].t <= t; j++) n += bos(G[j]); return n; };
    /* bugün yapılması gereken pay: en sıkışık tarihe kadarki iş / o tarihe kadarki süre */
    let yog = 0; for (const t of new Set(havuz.map(x => x.son))) { const w = havuz.reduce((a, x) => a + (x.son <= t ? x.dk : 0), 0), f = F(t); yog = Math.max(yog, f ? w / f : w ? 9 : 0); }
    const yer = bos(g), hedef = Math.min(yer, Math.ceil(yer * yog)), ilk = e => havuz.find(x => x.e === e && uygun(x, g.t)), sinir = g.cap >= 80 ? 4 : 3, say = {}; let al = 0;
    const E = [...new Set(havuz.filter(x => uygun(x, g.t)).map(x => x.e))].sort((a, b) => ilk(a).son < ilk(b).son ? -1 : ilk(a).son > ilk(b).son ? 1 : 0);
    const kota = Object.fromEntries(E.map(e => [e, Math.min(3, Math.ceil(havuz.filter(x => x.e === e).length / (G.filter((x, j) => j >= i && x.t <= ilk(e).son && bos(x) > 0).length || 1)))]));
    while (al < hedef - 2) {
      const ders = new Set(g.L.map(x => x.e)), U = E.filter(e => ilk(e) && ilk(e).dk <= yer - al && (siki || ders.has(e) || ders.size < sinir)); if (!U.length) break;
      const e = siki ? U[0] : U.find(e => (say[e] || 0) < kota[e]) ?? U.slice().sort((a, b) => (say[a] || 0) - (say[b] || 0))[0], x = ilk(e);
      koy(g, x); al += x.dk; say[e] = (say[e] || 0) + 1; havuz.splice(havuz.indexOf(x), 1);
    }
    for (let j = havuz.length - 1; j >= 0; j--) if (havuz[j].son <= g.t) sig.unshift(...havuz.splice(j, 1));
  }
  sig.push(...havuz);
  /* açıkta kalan göreve, öbür görevleri kendi tarihini aşmayan başka günlere kaydırarak yer açmayı dene */
  let adim = 0;
  const yerAc = (g, dk, d, K) => {
    if (bos(g) >= dk) return true; if (!d || adim > 1500) return false;
    for (const y of g.L.filter(y => y.son && !y.s && !K.has(y)).sort((a, b) => a.son < b.son ? 1 : -1)) for (const h of G) {
      if (h === g || h.t > y.son || h.cap < y.dk) continue; adim++; const eski = G.map(q => [q.L.slice(), q.dk]), K2 = new Set(K).add(y);
      if (yerAc(h, y.dk, d - 1, K2)) { g.L.splice(g.L.indexOf(y), 1); g.dk -= y.dk; koy(h, y); if (yerAc(g, dk, d, K2)) return true; }
      G.forEach((q, i) => { [q.L, q.dk] = eski[i]; });
    }
    return false;
  };
  for (const x of sig.slice()) { const Y = G.filter(g => g.t <= x.son && g.cap >= x.dk && uygun(x, g.t)); let g; for (const d of [1, 2, 3]) { adim = 0; if ((g = Y.find(g => yerAc(g, x.dk, d, new Set())))) break; } if (g) { koy(g, x); sig.splice(sig.indexOf(x), 1); } }
  /* kaydırma sırayı bozduysa aynı sınavın eşit süreli görevleri yeniden sıraya dizilir */
  for (const e of new Set(L.map(x => x.e))) for (const dk of new Set(L.map(x => x.dk))) { const Y = G.flatMap(g => g.L.filter(x => x.e === e && x.dk === dk && x.son && !x.s).map(x => [g, x])), D = Y.map(y => y[1]).sort((a, b) => a.no - b.no); Y.forEach(([g, x], i) => { g.L[g.L.indexOf(x)] = D[i]; }); }
  /* gün içinde sınavı yakın olan önce; bir sınavın görevleri kendi sırasında kalır */
  G.forEach(g => g.L.sort((a, b) => a.t < b.t ? -1 : a.t > b.t ? 1 : a.no - b.no));
  return { G, sig };
}
const enIyi = (L, C, t, sab) => { const a = dagit(L, C, t, sab, false); if (!a.sig.length) return a; const b = dagit(L, C, t, sab, true), n = x => x.sig.reduce((c, y) => c + y.dk, 0); return n(b) < n(a) ? b : a; };
/* süre yetmezse hangi görev bırakılır (küçük olan önce): ikinci yazılı, yazılı, bütün bölümleri isteyen final, sondaki bölümler; deneme, zayıf konular, defter ve yanlış turu en son */
const birakSira = (x, L) => x.k === 'yazili2' ? 1 : x.k.startsWith('yazili') ? 2 : x.k === 'final' ? x.hep ? 3 : 5.5 : x.k === 'yanlis' || x.k === 'defter' || x.z ? 6 : 5 - L.filter(y => y.e === x.e && !y.s).indexOf(x) / 100;
const sonGun = (x, bugun) => { const a = gunEkle(x.t, -1); return x.s || a <= bugun ? a : gunEkle(a, -1); };
/* işin süreyi aştığı ilk gün; yoksa '' (dağıtmadan önce ucuz denetim) */
function tasan(L, C, bugun) {
  const T = [...new Set(L.map(x => sonGun(x, bugun)))].sort(); let t = bugun, f = C(bugun);
  for (const s of T) { while (t < s) f += C(t = gunEkle(t, 1)); if (L.reduce((a, x) => a + (sonGun(x, bugun) <= s ? x.dk : 0), 0) > f) return s; }
  return '';
}
const sigar = (L, C, bugun, sab) => { if (tasan(L, C, bugun)) return null; const P = enIyi(L, C, bugun, sab); return P.sig.length ? null : P; };
function planla(L, C, bugun, sab) {
  let K = L.slice(), P = null; const bir = [], eksik = (x, D) => x.hep && L.some(y => y.e === x.e && y.u === x.u && !y.s && !D.includes(y));
  const birak = t => {
    const yuk = {}; K.forEach(x => { yuk[x.e] = (yuk[x.e] || 0) + x.dk; });
    const x = K.filter(y => sonGun(y, bugun) <= t && !sab[y.id]).sort((a, b) => birakSira(a, L) - birakSira(b, L) || yuk[b.e] - yuk[a.e])[0] || K.find(y => sonGun(y, bugun) <= t);
    for (const y of [x, ...K.filter(y => y !== x && y.u === x.u && y.e === x.e && !x.s && y.hep)]) { K = K.filter(z => z !== y); bir.push(y); }
  };
  while (K.length) { const t = tasan(K, C, bugun); if (t) { birak(t); continue; } P = enIyi(K, C, bugun, sab); if (!P.sig.length) break; birak(P.sig.reduce((a, x) => sonGun(x, bugun) > a ? sonGun(x, bugun) : a, bugun)); }
  /* yer kaldıysa bırakılanlar önem sırasıyla geri alınır */
  for (const x of bir.slice().reverse()) { const D = L.filter(y => y === x || K.includes(y)); if (eksik(x, D)) continue; const Q = sigar(D, C, bugun, sab); if (Q) { K = D; P = Q; bir.splice(bir.indexOf(x), 1); } }
  return { G: P && K.length ? P.G : dagit([], C, bugun, sab).G, sig: L.filter(x => bir.includes(x)) };
}

/* m: tu:m kaydı, oku: profil kaydını okuyan işlev, bugun: 'YYYY-AA-GG'
   döner: S sınavlar ve görevleri, G günler (ilk gün bugün), sig sığmayanlar, ek: her güne kaç dakika eklenirse sığar (0: sığıyor, null: eklemeyle çözülmüyor) */
function planKur(m, oku, sinif, bugun) {
  const A = planAyar(m), S = (m.sinav || []).filter(s => s.t > bugun).sort((a, b) => a.t < b.t ? -1 : 1).map(s => ({ ...s, L: planGorev(s, A, sinif, oku) }));
  const hep = S.flatMap(s => s.L), ID = new Map(hep.map(x => [x.id, x])), acik = hep.filter(x => !x.ok), iz = JSON.stringify([gunDk(A, bugun), S.map(s => [s.d, s.t, A.uyg[s.d + '|' + s.t], A.df[s.d + '|' + s.t]]), Object.entries(A.sab).filter(([k, t]) => t >= bugun && ID.has(k))]);
  /* bugünün listesi gün içinde sabit kalır: görev bitince yerine yenisi gelmez, yalnızca süre ya da sınavlar değişince yeniden kurulur */
  const es = A.bugun?.t === bugun ? A.bugun : null, bit = es ? es.g.map(id => ID.get(id)).filter(x => x?.ok) : [], bitDk = bit.reduce((a, x) => a + x.dk, 0);
  const kap = ek => t => Math.max(0, gunDk(A, t) + (gunDk(A, t) ? ek : 0) - (t === bugun ? bitDk : 0));
  let P;
  if (es && es.a === iz && es.g.every(id => ID.has(id))) {
    const ac = es.g.map(id => ID.get(id)).filter(x => !x.ok), K = new Set(ac.map(x => x.id)), yarin = gunEkle(bugun, 1), D = planla(acik.filter(x => !K.has(x.id)), t => t === bugun ? 0 : kap(0)(t), bugun, A.sab);
    P = { G: [{ t: bugun, cap: gunDk(A, bugun), L: es.g.map(id => ID.get(id)), dk: 0 }, ...D.G.slice(1)], sig: D.sig }; if (!D.G.length) P.G = P.G.slice(0, 1);
  } else {
    P = planla(acik, kap(0), bugun, A.sab); const g = P.G[0] || { t: bugun, L: [] }; P = { G: [{ ...g, cap: gunDk(A, bugun), L: [...bit, ...g.L] }, ...P.G.slice(1)], sig: P.sig };
  }
  P.G.forEach(g => { g.dk = g.L.reduce((a, x) => a + x.dk, 0); });
  let ek = 0; if (P.sig.length) { ek = null; for (const n of [10, 20, 30, 40, 50, 60]) if (sigar(acik, kap(n), bugun, A.sab)) { ek = n; break; } }
  return { A, S, G: P.G, sig: P.sig, ek, iz };
}
/* bugünün listesini kayda yazar; gün değiştiyse önceki günün sonucunu geçmişe ekler. Değişiklik olduysa true döner. */
function planSabitle(m, P, oku, sinif, bugun) {
  const A = planAyar(m), g = P.G[0]?.L || [], y = { t: bugun, g: g.map(x => x.id), a: P.iz, n: g.length, b: g.filter(x => x.ok).length }, e = A.bugun;
  if (e && JSON.stringify(e) === JSON.stringify(y)) return false;
  if (e && e.t < bugun && e.n) { const ID = new Map((m.sinav || []).flatMap(s => planGorev(s, A, sinif, oku)).map(x => [x.id, x])); const yok = e.g.filter(id => !ID.get(id)?.ok); A.gec = [...A.gec.filter(x => x.t !== e.t), { t: e.t, n: e.n, b: Math.max(e.b, e.n - yok.length), e: yok }].slice(-30); }
  A.bugun = y; m.plan = A; return true;
}
