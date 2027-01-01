/* Maç: üstten görünen kısa bir hayatta kalma oyunu. Rakipler fırtına robotları. Bölge ödülleri burada işe yarar.
   Sol yarıda parmağını sürükle: koş. Ağaç ve kayaya yaklaş: malzeme topla. Klavye: oklar/WASD, boşluk ışın, E duvar. */
const MR = { deniz: '#1c86c9', sig: '#58c9e6', kum: '#f4dc9a', zemin: '#5fc455', leke: ['#48b04d', '#9ab668', '#d0ab63', '#7bd06a', '#79cf63'], firt: '98,26,206', agac: ['#35a047', '#57c463'], cam: ['#23753a', '#33924a'], ...AYAR.mac };
let M = null;
function macBaslat() {
  S.bilet--; yaz();
  const od = BOLGE.map(gecti), R = 1000, kok = document.createElement('div'); kok.id = 'mc';
  kok.innerHTML = `<canvas aria-label="Maç alanı"></canvas><div class="hud"><div><i id="hc"></i></div><div><i id="hk"></i></div><span id="hm"></span></div><div class="ust"><span class="msjr" id="hr" style="font-weight:700;text-align:right;text-shadow:0 1px 3px #000;line-height:1.25;padding-top:3px"></span><button data-m="dur">Dur</button></div><div class="msj" id="ms" aria-live="polite"></div><div class="dg"><button class="dv">Duvar<small>10</small></button><button class="at">Işın</button></div><div id="ort"></div>`;
  document.body.append(kok); document.body.style.overflow = 'hidden'; TU.molaGizle(true); $('#a').inert = true;
  const c = kok.querySelector('canvas'), x = c.getContext('2d'), rn = (a, b) => a + Math.random() * (b - a), uz = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const P = { x: 0, y: 0, a: -Math.PI / 2, can: 100, kal: od[1] ? 50 : 0, mal: 20, hiz: od[2] ? 205 : 168, menzil: od[0] ? 380 : 285, at: 0, kes: 0, vur: 0, hak: od[4] ? 1 : 0, adim: 0 };
  const yer = (en, sn) => { for (let i = 0; i < 60; i++) { const a = rn(0, 7), r = Math.sqrt(Math.random()) * R * .9, p = { x: Math.cos(a) * r, y: Math.sin(a) * r }; if (uz(p, P) > en && !N.some(o => uz(o, p) < sn)) return p; } return null; };
  const N = [], D = [], I = [], W = [], K = [], LV = [], tus = {}; let hx = 0, hy = 0, yan = 0; let Z, t = 0, son = 0, raf, bt = null, ates = false, W0, H0, olcek, ms = 0;
  for (let i = 0; i < 95; i++) { const p = yer(70, 62); if (p) N.push({ ...p, tip: i % 4 ? (i % 3 ? 'agac' : 'cam') : 'kaya', can: 3, r: i % 4 ? 20 : 23, s: 0 }); }
  /* AYAR.mac.lav: yakan göller; AYAR.mac.kay: buzda kayma */
  for (let i = 0; i < (MR.lav || 0); i++) { const a = rn(0, 7), u = rn(190, R * .88); LV.push({ x: Math.cos(a) * u, y: Math.sin(a) * u, r: rn(38, 62) }); }
  const cem = { x: rn(-260, 260), y: rn(-260, 260), r: R * 1.12 }, faz = [[9, 14, 640], [7, 13, 340], [6, 11, 150]]; let fz = 0, fs = 0, fr = cem.r;
  /* üç dalga: biri bitince ya da fırtına yeni faza geçince sonraki iner; kurulan dalga bitmeden maç kazanılmaz */
  const DALGA = [7, 9, 10]; let dl = 0, ara = 0;
  const kalan = () => D.length + DALGA.slice(dl).reduce((a, b) => a + b, 0);
  function dalga() { if (dl >= DALGA.length) return; for (let i = 0; i < DALGA[dl]; i++) { let p; for (let j = 0; j < 40; j++) { const a = rn(0, 7), u = rn(330, 520); p = { x: P.x + Math.cos(a) * u, y: P.y + Math.sin(a) * u }; if (Math.hypot(p.x, p.y) < R * .96 && uz(p, cem) < cem.r + 60) break; } D.push({ ...p, can: 3, at: rn(1.5, 3), yon: rn(0, 7), s: 0 }); } if (dl++) mesaj(`${dl}. dalga indi!`); }
  const mesaj = (m, s = 2.2) => { $('#ms').textContent = m; ms = s; };
  function boyut() { const d = Math.min(2, devicePixelRatio || 1); W0 = kok.clientWidth; H0 = kok.clientHeight; c.width = W0 * d; c.height = H0 * d; olcek = Math.max(.72, Math.min(1.15, Math.min(W0, H0) / 430)); x.setTransform(d, 0, 0, d, 0, 0); ciz(); }
  const sol = e => e.clientX < W0 * .62;
  c.onpointerdown = e => { if (sol(e) && !bt) { bt = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; c.setPointerCapture(e.pointerId); } };
  c.onpointermove = e => { if (bt?.id === e.pointerId) { bt.dx = e.clientX - bt.x; bt.dy = e.clientY - bt.y; } };
  c.onpointerup = c.onpointercancel = e => { if (bt?.id === e.pointerId) bt = null; };
  const at = kok.querySelector('.at'), dv = kok.querySelector('.dv');
  at.onpointerdown = e => { ates = true; at.setPointerCapture(e.pointerId); }; at.onpointerup = at.onpointercancel = () => { ates = false; };
  dv.onpointerdown = duvar; kok.oncontextmenu = e => e.preventDefault();
  function duvar() { if (M.dur) return; if (P.mal < 10) return mesaj('Malzeme yetmiyor, ağaca yaklaş'); P.mal -= 10; W.push({ x: P.x + Math.cos(P.a) * 46, y: P.y + Math.sin(P.a) * 46, a: P.a, can: 6 }); if (W.length > 14) W.shift(); }
  const kb = e => { const v = e.type === 'keydown', k = e.key.toLowerCase(); if (M.dur) return; if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'w', 'a', 's', 'd', 'e'].includes(k)) e.preventDefault(); tus[k] = v; if (k === ' ') ates = v; if (k === 'e' && v && !e.repeat) duvar(); if (k === 'escape' && v) durdur(); };
  addEventListener('keydown', kb); addEventListener('keyup', kb); addEventListener('resize', boyut);
  const gz = () => { if (document.hidden && !M.dur) durdur(); }; document.addEventListener('visibilitychange', gz);
  const perde = (b, p, d) => { M.dur = true; TU.molaGizle(false); ates = false; bt = null; for (const k in tus) tus[k] = false; $('#ort').innerHTML = `<div class="ort"><div role="dialog" aria-label="${b}"><h2>${b}</h2>${p}<div class="bt">${d}</div></div></div>`; $('#ort button').focus(); };
  const dgm = (m, y, s) => `<button class="b ${s || ''}" data-m="${m}"><span>${y}</span></button>`;
  const durdur = () => M.bitti || perde('Maç durdu', '<p>Robotlar yerinde bekliyor.</p>', dgm('sur', 'Devam et', 's') + dgm('cik', 'Maçtan çık'));
  kok.addEventListener('click', e => { const m = e.target.closest('[data-m]')?.dataset.m; if (m === 'dur') durdur(); if (m === 'sur') { $('#ort').innerHTML = ''; M.dur = false; son = 0; TU.molaGizle(true); } if (m === 'cik') cik(); if (m === 'tekrar') { cik(); macBaslat(); } });
  function cik() { cancelAnimationFrame(raf); TU.molaGizle(false); removeEventListener('keydown', kb); removeEventListener('keyup', kb); removeEventListener('resize', boyut); document.removeEventListener('visibilitychange', gz); kok.remove(); document.body.style.overflow = ''; $('#a').inert = false; M = null; harita(); }
  function bit(z) { M.bitti = true; if (z) { S.zafer++; S.xp += 20; yaz(); } const k = S.bilet ? dgm('tekrar', `Yeni maç (${S.bilet} bilet)`) : '';
    perde(z ? 'Zafer!' : 'Fırtına kazandı', `<p>${z ? `Son kalan sensin, 20 puan kazandın. Toplam zaferin: ${S.zafer}.` : `${kalan()} robot kalmıştı. ${od.every(Boolean) ? 'Duvarları siper yap, çemberin içinde kal.' : 'Yeni bölge kazanırsan çantana güçlü bir eşya eklenir.'}`}</p>`, dgm('cik', 'Haritaya dön', 's') + k); }
  function hasar(n) { if (M.bitti) return; const k = Math.min(P.kal, n); P.kal -= k; P.can -= n - k; P.vur = .2; if (P.can > 0) return; if (P.hak) { P.hak = 0; P.can = 60; P.x = cem.x; P.y = cem.y; I.length = 0; return mesaj('Yedek paraşüt açıldı!'); } P.can = 0; bit(false); }
  /* bir noktanın duvara yakınlığı: duvar yerel ekseninde 12 x 46 kutu */
  const carpar = (p, r) => W.find(w => { const dx = p.x - w.x, dy = p.y - w.y, n = dx * Math.cos(w.a) + dy * Math.sin(w.a), y = -dx * Math.sin(w.a) + dy * Math.cos(w.a); return Math.abs(n) < 7 + r && Math.abs(y) < 42 + r; });
  const it = (p, r) => { for (const o of N) { const u = uz(o, p), e = o.r * .7 + r; if (u < e && u > .01) { p.x += (p.x - o.x) / u * (e - u); p.y += (p.y - o.y) / u * (e - u); } } const u = Math.hypot(p.x, p.y); if (u > R) { p.x *= R / u; p.y *= R / u; } };
  function adim(d) {
    t += d; if (ara > 0 && (ara -= d) <= 0) dalga(); if (ms > 0 && (ms -= d) <= 0) $('#ms').textContent = '';
    /* fırtına: bekle, daral */
    const f = faz[fz]; if (f) { const once = fs; fs += d; if (fs > f[0]) { if (once <= f[0]) mesaj('Fırtına daralıyor!'); cem.r = fr + (f[2] - fr) * Math.min(1, (fs - f[0]) / f[1]); if (fs >= f[0] + f[1]) { fr = f[2]; fs = 0; fz++; ara = 0; dalga(); } } } else if ((fs += d) > 15) return bit(true);
    let vx = (tus.d || tus.arrowright ? 1 : 0) - (tus.a || tus.arrowleft ? 1 : 0), vy = (tus.s || tus.arrowdown ? 1 : 0) - (tus.w || tus.arrowup ? 1 : 0), g = Math.hypot(vx, vy);
    if (bt) { const u = Math.hypot(bt.dx, bt.dy); if (u > 9) { g = Math.min(1, u / 46); vx = bt.dx / u * g; vy = bt.dy / u * g; } } else if (g) { vx /= g; vy /= g; g = 1; }
    const kk = MR.kay ? Math.min(1, d * MR.kay) : 1; hx += ((g ? vx : 0) - hx) * kk; hy += ((g ? vy : 0) - hy) * kk; P.x += hx * P.hiz * d; P.y += hy * P.hiz * d; if (g) { P.a = Math.atan2(vy, vx); P.adim += d * 11; } it(P, 15);
    if (LV.some(l => uz(l, P) < l.r)) { if (yan <= 0) mesaj('Lavdan çık!', 1); yan = 1; hasar(12 * d); } else yan -= d;
    if (uz(P, cem) > cem.r) hasar(7 * d); P.vur -= d; P.at -= d; P.kes -= d; if (M.bitti) return;
    const ya = N.find(o => uz(o, P) < o.r + 30); if (ya && P.kes <= 0) { P.kes = .34; P.mal = Math.min(150, P.mal + 5); ya.s = .15; K.push({ x: ya.x, y: ya.y - 22, y0: '+5', t: .7 }); if (--ya.can <= 0) N.splice(N.indexOf(ya), 1); }
    if (ates && P.at <= 0) { P.at = .27; const h = D.filter(r => uz(r, P) < P.menzil).sort((a, b) => uz(a, P) - uz(b, P))[0]; if (h) P.a = Math.atan2(h.y - P.y, h.x - P.x); for (const s of od[3] ? [-7, 7] : [0]) I.push({ x: P.x + Math.cos(P.a) * 22 - Math.sin(P.a) * s, y: P.y + Math.sin(P.a) * 22 + Math.cos(P.a) * s, a: P.a, h: 620, k: P.menzil / 620, biz: 1 }); }
    for (const r of D.slice()) { const u = uz(r, P), dis = uz(r, cem) > cem.r - 50; r.s -= d; r.at -= d;
      if (dis) r.yon = Math.atan2(cem.y - r.y, cem.x - r.x); else if (u < 560) r.yon = Math.atan2(P.y - r.y, P.x - r.x) + (u < 150 ? 1.7 : 0); else if (Math.random() < d * .5) r.yon = rn(0, 7);
      const h = dis ? 96 : u < 370 ? 92 : 60, n = { x: r.x + Math.cos(r.yon) * h * d, y: r.y + Math.sin(r.yon) * h * d }, w = carpar(n, 13); if (w) w.can -= d * 1.5; else { r.x = n.x; r.y = n.y; } it(r, 13);
      if (u < 285 && r.at <= 0) { r.at = rn(1.15, 2); const a = Math.atan2(P.y - r.y, P.x - r.x) + rn(-.1, .1); I.push({ x: r.x, y: r.y, a, h: 260, k: 1.5 }); } }
    for (const b of I) { b.x += Math.cos(b.a) * b.h * d; b.y += Math.sin(b.a) * b.h * d; b.k -= d; if (b.biz) { const r = D.find(r => uz(r, b) < 20); if (r) { b.k = 0; r.can -= 1; r.s = .12; if (r.can <= 0) { D.splice(D.indexOf(r), 1); K.push({ x: r.x, y: r.y, y0: 'Devre dışı', t: .9 }); if (!kalan()) return bit(true); if (!D.length) { ara = 5; mesaj('Dalga temizlendi, malzeme topla!', 3); } } } } else { const w = carpar(b, 5); if (w) { b.k = 0; w.can--; } else if (uz(b, P) < 19) { b.k = 0; hasar(9); if (M.bitti) return; } } }
    for (const L of [I, K, W]) for (let i = L.length; i--;) { if (L === K) { L[i].t -= d; L[i].y -= 34 * d; } if ((L === I ? L[i].k : L === K ? L[i].t : L[i].can) <= 0) L.splice(i, 1); } N.forEach(o => { o.s -= d; });
  }
  const daire = (X, Y, r, f) => { x.fillStyle = f; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); };
  const kutu = (a, b, w, h, f) => { x.fillStyle = f; x.fillRect(a, b, w, h); };
  function ciz() {
    x.fillStyle = MR.deniz; x.fillRect(0, 0, W0, H0); x.save(); x.translate(W0 / 2, H0 / 2); x.scale(olcek, olcek); x.translate(-P.x, -P.y);
    daire(0, 0, R + 70, MR.sig); daire(0, 0, R + 44, MR.kum); daire(0, 0, R + 8, MR.zemin); [[-420, -380, 300], [430, -330, 260], [-380, 420, 290], [400, 420, 240], [0, 0, 190]].forEach(([a, b, r], i) => daire(a, b, r, MR.leke[i]));
    const gor = W0 / olcek / 2 + 60, gd = H0 / olcek / 2 + 60, ic = o => Math.abs(o.x - P.x) < gor && Math.abs(o.y - P.y) < gd;
    for (const l of LV) if (ic(l)) { daire(l.x, l.y, l.r + 7, '#3a2420'); daire(l.x, l.y, l.r, '#ff6a1f'); daire(l.x - l.r * .15, l.y - l.r * .15, l.r * (.62 + Math.sin(t * 2 + l.x) * .05), '#ffc23d'); }
    for (const w of W) { x.save(); x.translate(w.x, w.y); x.rotate(w.a); kutu(-7, -42, 14, 84, '#7c4a1e'); kutu(-5, -40, 10, 80 * Math.max(.1, w.can / 6), '#d99b55'); for (let i = -30; i < 40; i += 16) kutu(-5, i, 10, 2, '#7c4a1e'); x.restore(); }
    for (const r of D) if (ic(r)) { daire(r.x + 4, r.y + 7, 15, 'rgba(0,0,0,.25)'); x.save(); x.translate(r.x, r.y); x.rotate(r.yon); kutu(-15, -17, 25, 6, '#2b2159'); kutu(-15, 11, 25, 6, '#2b2159'); daire(0, 0, 14, r.s > 0 ? '#fff' : '#9a4dff'); kutu(3, -6, 9, 12, '#1c1440'); daire(8, 0, 3.5, '#ff5ce0'); x.restore(); if (r.can < 3) { kutu(r.x - 15, r.y - 27, 30, 5, '#1c1440'); kutu(r.x - 15, r.y - 27, 10 * r.can, 5, '#ff5ce0'); } }
    { daire(P.x + 3, P.y + 7, 15, 'rgba(0,0,0,.28)'); x.save(); x.translate(P.x, P.y); x.rotate(P.a); const k = KIY[S.kiy], s = Math.sin(P.adim) * 5; daire(s, -7, 6, '#14183f'); daire(-s, 7, 6, '#14183f'); x.fillStyle = P.vur > 0 ? '#fff' : k[2]; x.beginPath(); x.ellipse(0, 0, 11, 15, 0, 0, 7); x.fill(); kutu(-12, -6, 7, 12, k[3]); kutu(6, 4, 19, 6, '#14183f'); kutu(20, 5, 7, 4, '#ffe14a'); daire(1, 0, 8.500, '#f3bf93'); x.fillStyle = k[2]; x.beginPath(); x.arc(0, 0, 9, 1.1, 5.2); x.fill(); x.restore(); if (P.kal > 0) { x.strokeStyle = 'rgba(120,205,255,.85)'; x.lineWidth = 3; x.beginPath(); x.arc(P.x, P.y, 23, 0, 7); x.stroke(); } }
    for (const o of N) if (ic(o)) { const k = o.s > 0 ? 4 : 0; if (o.tip === 'kaya') { daire(o.x + 4, o.y + 6, 23, 'rgba(0,0,0,.2)'); daire(o.x + k, o.y, 23, '#8a92a8'); daire(o.x - 6 + k, o.y - 7, 12, '#b4bccd'); } else { daire(o.x + 5, o.y + 9, 24, 'rgba(0,0,0,.2)'); kutu(o.x - 4, o.y, 8, 16, '#7c4a1e'); const r = MR[o.tip]; daire(o.x + k, o.y - 5, 22, r[0]); daire(o.x - 6 + k, o.y - 11, 12, r[1]); } }
    for (const b of I) { x.save(); x.translate(b.x, b.y); x.rotate(b.a); if (b.biz) { kutu(-12, -3, 20, 6, '#fff3a0'); kutu(-6, -1.5, 16, 3, '#fff'); } else { daire(0, 0, 8, '#ff5ce0'); daire(0, 0, 4, '#fff'); } x.restore(); }
    /* fırtına: çemberin dışını boya */
    x.fillStyle = `rgba(${MR.firt},.56)`; x.beginPath(); x.rect(P.x - 3000, P.y - 3000, 6000, 6000); x.moveTo(cem.x + Math.max(1, cem.r), cem.y); x.arc(cem.x, cem.y, Math.max(1, cem.r), 0, 7, true); x.fill(); x.strokeStyle = '#ecd2ff'; x.lineWidth = 5; x.beginPath(); x.arc(cem.x, cem.y, cem.r, 0, 7); x.stroke();
    x.font = '700 17px Barlow,sans-serif'; x.textAlign = 'center'; x.lineWidth = 4; x.strokeStyle = '#14183f'; x.fillStyle = '#fff'; for (const k of K) { x.strokeText(k.y0, k.x, k.y); x.fillText(k.y0, k.x, k.y); } x.restore();
    if (bt) { x.globalAlpha = .45; x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.arc(bt.x, bt.y, 46, 0, 7); x.stroke(); const u = Math.max(1, Math.hypot(bt.dx, bt.dy) / 46); daire(bt.x + bt.dx / u, bt.y + bt.dy / u, 22, '#fff'); x.globalAlpha = 1; }
    const gen = Math.hypot(P.x - cem.x, P.y - cem.y); if (gen > cem.r - 30) { const a = Math.atan2(cem.y - P.y, cem.x - P.x); x.save(); x.translate(W0 / 2 + Math.cos(a) * 74, H0 / 2 + Math.sin(a) * 74); x.rotate(a); x.fillStyle = '#ffe14a'; x.beginPath(); x.moveTo(18, 0); x.lineTo(-10, -13); x.lineTo(-10, 13); x.fill(); x.restore(); }
    $('#hc').style.width = P.can + '%'; $('#hk').style.width = P.kal * 2 + '%'; $('#hm').textContent = `Malzeme ${P.mal}`; $('#hr').innerHTML = `${kalan()} robot`;
  }
  function dongu(n) { if (!M) return; raf = requestAnimationFrame(dongu); if (M.dur) { son = 0; return; } const d = son ? Math.min(.05, (n - son) / 1000) : 0; son = n; adim(d); ciz(); }
  M = { dur: false, bitti: false, P, D, cem, adim, ciz, W, N, I, LV }; dalga(); boyut();
  perde('Maç başlıyor', '<p>Ekranın soluna parmağını koyup sürükle, koş. Ağaca yaklaşınca malzeme toplarsın. <b>Işın</b> en yakın robotu hedefler, <b>Duvar</b> seni korur.</p><p>Fırtınaya yakalanma, çemberin içinde kal. ' + (MR.not || '') + 'Robotları temizle ya da sona kadar dayan.</p>', dgm('sur', 'Adaya atla', 's') + dgm('cik', 'Vazgeç'));
  $('#ort').addEventListener('click', e => { if (e.target.closest('[data-m=cik]') && !t) { S.bilet++; yaz(); harita(); } }, { capture: true, once: true }); raf = requestAnimationFrame(dongu);
}
