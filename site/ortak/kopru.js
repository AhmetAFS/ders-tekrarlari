/* Köprü: her çalışma uygulamasının EN BAŞINDA yüklenir.
   1) localStorage/sessionStorage kayıtlarını aktif profile göre ayırır (uygulama kodu değişmez).
   2) window.TU ile öğrencinin adını verir: TU.ad, TU.ek('in') → "Deniz’in". HTML'de <span data-tu-ad="in"></span>.
   3) Üste "Üs" dönüş çubuğu koyar. Kendi düğmesini koyan uygulama <script data-cubuk="yok"> yazar. */
(() => {
  const betik = document.currentScript, KOK = new URL('../', betik.src);
  const P = Storage.prototype, oku = P.getItem, yaz = P.setItem, sil = P.removeItem, L = window.localStorage;
  const j = (k, y) => { try { return JSON.parse(oku.call(L, k)) ?? y; } catch { return y; } };
  const uyg = location.pathname.replace(KOK.pathname, '').split('/')[1] || '';
  const liste = j('tu:profiller', []), ist = new URLSearchParams(location.search).get('p') || oku.call(L, 'tu:aktif');
  const pr = liste.find(p => p.id === ist);
  if (!pr) { location.replace(KOK.href); return; }

  const on = `tu:p:${pr.id}:`;
  P.getItem = function (k) { return oku.call(this, on + k); };
  P.removeItem = function (k) { return sil.call(this, on + k); };
  P.clear = function () { Object.keys(this).filter(k => k.startsWith(on)).forEach(k => sil.call(this, k)); };
  P.setItem = function (k, v) { yaz.call(this, on + k, v); if (this === L) iz(); };

  let izT = 0;
  function iz() {
    if (Date.now() - izT < 20000) return; izT = Date.now();
    const m = j('tu:m:' + pr.id, {}), d = new Date(), g = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (uyg && uyg !== 'index.html') m.son = { ...m.son, [uyg]: izT }; m.gun = [...new Set([...(m.gun || []), g])].slice(-60);
    try { yaz.call(L, 'tu:m:' + pr.id, JSON.stringify(m)); } catch { }
  }

  const INCE = /(?:kemal|cemal|celal|bilal|hilal|nihal|zuhal|ikbal|iclal|meral|seval|resul)$/;
  function ek(tur) {
    if (!tur) return pr.ad;
    const k = pr.ad.toLocaleLowerCase('tr').replace(/[^\p{L}]+$/u, ''), son = k.slice(-1), unlu = 'aâeıiîoöuûü';
    const un = [...k].filter(h => unlu.includes(h)).pop() || 'e', acik = unlu.includes(son);
    const kalin = 'aâıouû'.includes(un) && !INCE.test(k), yuv = 'oöuûü'.includes(un);
    const dort = kalin ? (yuv ? 'u' : 'ı') : (yuv ? 'ü' : 'i'), iki = kalin ? 'a' : 'e';
    return pr.ad + '’' + ({ in: (acik ? 'n' : '') + dort + 'n', e: (acik ? 'y' : '') + iki, i: (acik ? 'y' : '') + dort, den: ('fstkçşhp'.includes(son) ? 't' : 'd') + iki + 'n' }[tur] || '');
  }
  const cik = () => { location.href = KOK.href; };
  window.TU = Object.freeze({ ad: pr.ad, sinif: pr.sinif, ek, cik, kok: KOK.href, meta: () => j('tu:m:' + pr.id, {}) });

  const hazir = () => {
    if (!document.documentElement.lang) document.documentElement.lang = 'tr';
    document.querySelectorAll('[data-tu-ad]').forEach(e => { e.textContent = ek(e.dataset.tuAd); });
    if (betik.dataset.cubuk === 'yok') return;
    const s = document.createElement('style');
    s.textContent = '#tu-cubuk{display:flex;align-items:center;justify-content:space-between;gap:12px;background:#10243a;color:#fff;font:600 15px/1.2 system-ui,-apple-system,sans-serif;padding:0 14px 0 4px;box-sizing:border-box;width:100%;letter-spacing:0;text-align:start}#tu-cubuk a{display:flex;align-items:center;gap:6px;min-height:44px;padding:0 10px;color:#fff;text-decoration:none}#tu-cubuk a:focus-visible{outline:3px solid #ffd23f;outline-offset:-3px}#tu-cubuk span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}@media print{#tu-cubuk{display:none}}';
    const c = document.createElement('div'); c.id = 'tu-cubuk';
    c.innerHTML = '<a><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg>Tekrar Üssü</a><span></span>';
    c.firstChild.href = KOK.href; c.lastChild.textContent = pr.ad;
    document.head.append(s); document.body.prepend(c);
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', hazir) : hazir();
})();
