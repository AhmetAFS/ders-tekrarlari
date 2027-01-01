/* Köprü: her çalışma uygulamasının EN BAŞINDA yüklenir.
   1) localStorage/sessionStorage kayıtlarını aktif profile göre ayırır (uygulama kodu değişmez).
   2) window.TU ile öğrencinin adını verir: TU.ad, TU.ek('in') → "Deniz’in". HTML'de <span data-tu-ad="in"></span>.
   3) Üste "Üs" dönüş çubuğu koyar. Kendi düğmesini koyan uygulama <script data-cubuk="yok"> yazar.
   4) Mola düğmesini ve çalışma saati uyarısını (zaman.js) yükler; mola sürerken uygulamanın saatlerini, animasyonlarını ve seslerini dondurur.
   5) Programdan açıldıysa TU.gorev istenen bölümün kimliğidir (adresteki #g=...).
   6) TU.molaGizle(true): maç oynanırken mola düğmesi küçük ve dokunmatik ekranlarda gizlenir, bilgisayarda kapısı daha geç açılır; oyun bitince false verilir. */
(() => {
  const betik = document.currentScript, KOK = new URL('../', betik.src);
  /* açılırken bağlantı kopar da uygulamanın bir dosyası gelmezse sayfa kendini yeniler, dakikada en çok bir kez */
  addEventListener('error', e => { const d = e.target, a = d.tagName === 'SCRIPT' ? d.src : d.rel === 'stylesheet' ? d.href : ''; if (document.readyState === 'complete' || !a || !a.startsWith(location.origin)) return;
    try { if (Date.now() - (sessionStorage.tuYenile || 0) < 6e4) return; sessionStorage.tuYenile = Date.now(); } catch { return; } location.reload(); }, true);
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
  const cik = () => { location.href = KOK.href; }, gorev = /^#g=([\w.-]+)$/.exec(location.hash)?.[1] || '';
  window.TU = Object.freeze({ ad: pr.ad, sinif: pr.sinif, ek, cik, kok: KOK.href, gorev, meta: () => j('tu:m:' + pr.id, {}), molaGizle: g => document.documentElement.style.setProperty('--tu-mola', g ? 'none' : '') });

  /* ---- mola: durdur() ile donan her şey surdur() ile kaldığı yerden sürer; zaman.js özgün işlevleri (ham) kullanır ---- */
  const W = window, ham = { AudioContext: W.AudioContext || W.webkitAudioContext }, Z = new Map(), AC = new Set(), MD = new Set(); let no = 1e9, donuk = false, susan = [], duran = [];
  for (const k of ['setTimeout', 'clearTimeout', 'setInterval', 'requestAnimationFrame', 'cancelAnimationFrame']) ham[k] = W[k].bind(W);
  /* z: { t: 0 tek sefer, 1 yinelenen, 2 kare; f, a, ms; b: kurulduğu an; kl: kalan süre; h: tarayıcının kimliği } */
  function baslat(i, z, kl) {
    z.b = performance.now(); z.kl = kl;
    if (z.t === 2) z.h = ham.requestAnimationFrame(t => { Z.delete(i); z.f(t); });
    else if (z.t === 1 && kl === z.ms) z.h = ham.setInterval(() => { z.b = performance.now(); z.f(...z.a); }, kl);
    else z.h = ham.setTimeout(() => { z.t ? baslat(i, z, z.ms) : Z.delete(i); z.f(...z.a); }, kl);
  }
  const birak = z => z.t === 2 ? ham.cancelAnimationFrame(z.h) : ham.clearTimeout(z.h);
  const ekle = (t, f, ms, a) => { const i = ++no, z = { t, f, ms, a, kl: ms }; Z.set(i, z); if (!donuk) baslat(i, z, ms); return i; };
  const sil2 = i => { const z = Z.get(i); if (!z) return ham.clearTimeout(i); Z.delete(i); if (!donuk) birak(z); };
  W.setTimeout = (f, ms, ...a) => typeof f === 'function' ? ekle(0, f, Math.max(0, +ms || 0), a) : ham.setTimeout(f, ms, ...a);
  W.setInterval = (f, ms, ...a) => typeof f === 'function' ? ekle(1, f, Math.max(4, +ms || 0), a) : ham.setInterval(f, ms, ...a);
  W.requestAnimationFrame = f => ekle(2, f, 0, []); W.clearTimeout = W.clearInterval = W.cancelAnimationFrame = sil2;
  const cal = HTMLMediaElement.prototype.play; ham.oynat = m => cal.call(m); HTMLMediaElement.prototype.play = function () { MD.add(this); if (!donuk) return cal.call(this); susan.push(this); return Promise.resolve(); };
  for (const k of ['AudioContext', 'webkitAudioContext']) if (W[k]) { const O = W[k]; W[k] = class extends O { constructor(...a) { super(...a); AC.add(this); } }; }
  function durdur() {
    if (donuk) return; donuk = true; const n = performance.now(); Z.forEach(z => { birak(z); z.kl = Math.max(0, z.kl - (n - z.b)); });
    susan = [...MD].filter(m => !m.paused && !m.ended); susan.forEach(m => m.pause());
    duran = [...AC].filter(c => c.state === 'running').map(c => { c.suspend().catch(() => { }); return () => c.resume().catch(() => { }); });
    for (const a of document.getAnimations?.() || []) if (a.playState === 'running' && a.effect?.target?.getRootNode?.() === document) { a.pause(); duran.push(() => a.play()); }
  }
  function surdur() { if (!donuk) return; donuk = false; [...Z].forEach(([i, z]) => baslat(i, z, z.kl)); new Set(susan).forEach(m => cal.call(m).catch(() => { })); duran.forEach(f => { try { f(); } catch { } }); susan = []; duran = []; }

  const hazir = () => {
    const z = document.createElement('script'); z.src = new URL('ortak/zaman.js', KOK).href; document.head.append(z);
    z.onload = () => TU_ZAMAN.kur({ id: pr.id, ad: pr.ad, kok: KOK.href, ham, durdur, surdur, uyg: uyg || 'gunluk', oku: TU.meta, yaz: m => { try { yaz.call(L, 'tu:m:' + pr.id, JSON.stringify(m)); } catch { } } });
    if (!document.documentElement.lang) document.documentElement.lang = 'tr';
    document.querySelectorAll('[data-tu-ad]').forEach(e => { e.textContent = ek(e.dataset.tuAd); });
    /* telefonda sayfanın sonu mola düğmesinin üstüne kaydırılabilsin diye boşluk bırakılır */
    const s = document.createElement('style'), bs = document.createElement('div'); bs.id = 'tu-bosluk'; document.head.append(s); document.body.append(bs);
    s.textContent = '#tu-bosluk{display:none;height:var(--tu-mola-yer,88px)}@media(max-width:900px),(pointer:coarse){#tu-bosluk{display:block}}@media print{#tu-bosluk{display:none}}';
    if (betik.dataset.cubuk === 'yok') return;
    s.textContent += '#tu-cubuk{display:flex;align-items:center;justify-content:space-between;gap:12px;background:#10243a;color:#fff;font:600 15px/1.2 system-ui,-apple-system,sans-serif;padding:0 14px 0 4px;box-sizing:border-box;width:100%;letter-spacing:0;text-align:start}#tu-cubuk a{display:flex;align-items:center;gap:6px;min-height:44px;padding:0 10px;color:#fff;text-decoration:none}#tu-cubuk a:focus-visible{outline:3px solid #ffd23f;outline-offset:-3px}#tu-cubuk span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}@media print{#tu-cubuk{display:none}}';
    const c = document.createElement('div'); c.id = 'tu-cubuk';
    c.innerHTML = '<a><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5 8 12l7 7"/></svg></a><span></span>';
    c.firstChild.href = KOK.href; c.firstChild.append(gorev ? 'Programa dön' : 'Tekrar Üssü'); c.lastChild.textContent = pr.ad;
    document.body.prepend(c);
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', hazir) : hazir();
})();
