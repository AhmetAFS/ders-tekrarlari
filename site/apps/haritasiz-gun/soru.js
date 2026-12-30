/* Soru türlerinin ekranları. Her biri host içine çizer, bitince done({ok, ek, kalan}) çağırır; {tus, sil2} döndürebilir. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const kar = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
const kac = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const AZ = matchMedia('(prefers-reduced-motion:reduce)');
const oynat = (e, k, o) => { if (!e || AZ.matches || !e.animate) return Promise.resolve(); const a = e.animate(k, o); return a.finished.catch(() => { }); };
const bek = ms => new Promise(r => setTimeout(r, ms));
const svgNokta = (svg, e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y]; };
const yon = (v, a, b) => `${Math.abs(v)}° ${v >= 0 ? a : b}`, koord = (f, l) => `${yon(f, 'Kuzey', 'Güney')}, ${yon(l, 'Doğu', 'Batı')}`;
const RENK5 = ['#4358dd', '#e0374c', '#2f9a55', '#f08a1c', '#8a3fc4', '#0a9a99'];

/* ---- dokunmalı haritalar ---- */
const KOMAD = { gr: 'Yunanistan', bg: 'Bulgaristan', ge: 'Gürcistan', am: 'Ermenistan', nx: 'Nahçıvan', az: 'Azerbaycan’ın ana toprakları', ir: 'İran', iq: 'Irak', sy: 'Suriye', ro: 'Romanya', ua: 'Ukrayna', ru: 'Rusya', ly: 'Libya', eg: 'Mısır', lb: 'Lübnan', kk: 'KKTC', tr: 'Türkiye' };
const TURKDIG = { ir: 'İran', mn: 'Moğolistan', cn: 'Çin', ru: 'Rusya', gr: 'Yunanistan', in: 'Hindistan', pk: 'Pakistan', af: 'Afganistan', tj: 'Tacikistan' };
const KOMET = { gr: [150, 400], bg: [214, 208], ge: [735, 214], am: [806, 288], nx: [830, 372], ir: [850, 448], iq: [716, 522], sy: [590, 494] };
const HAR = {
  kita: { vb: '0 4 720 352', ad: 'Dünya haritası', ciz: () => `<rect width="720" height="360" fill="${DENIZ}"/>` + dunyaKara(false), adi: k => KITA[k]?.[0], renk: k => KITA[k][1], yer: k => pD(KITA[k][2]), bul: e => e.target.closest('[data-k]')?.dataset.k, bos: 'Orası deniz. Bir kıtaya dokun.', s: 21 },
  okyanus: { vb: '0 4 720 352', ad: 'Dünya haritası', ciz: () => `<rect width="720" height="360" fill="${DENIZ}"/><g pointer-events="none">${dunyaKara()}</g>`, adi: k => OKY[k]?.[0], yer: k => pD(OKY[k][1][0]), bul: (e, svg) => { const [x, y] = svgNokta(svg, e), [l, f] = tersD(x, y); for (const k in GEO.DUNYA) if (coz('DUNYA', k, 10).some(p => _ic(l, f, p[0]))) return null; const o = okyanusBul(l, f); return o === 'ic' ? 'ic' : o; }, bos: 'Orası kara. Bir okyanusa dokun.', s: 21, c: '#0f4f86' },
  komsu: { vb: '60 96 860 500', ad: 'Türkiye ve komşuları', ciz: () => { const nx = p => { const r = p[0], x = r.reduce((a, q) => a + q[0], 0) / r.length, y = r.reduce((a, q) => a + q[1], 0) / r.length; return x < 46.4 && y < 40; }; const az = coz('KOMSU', 'az', 100); return komsuTaban().replace(/<path d="[^"]*"[^>]*data-k="az"\/>/, kalinyol(yolu(az.filter(p => !nx(p)), pK), '#5c5a6e', 1.8, '#eef0f4', 'data-k="az"') + kalinyol(yolu(az.filter(nx), pK), '#5c5a6e', 1.8, '#eef0f4', 'data-k="nx"')) + `<circle cx="786" cy="306" r="19" fill="#000" opacity="0" data-k="am"/><circle cx="783" cy="333" r="15" fill="#000" opacity="0" data-k="nx"/>` + `<g pointer-events="none">${yz(488, 345, 'TÜRKİYE', 36)}</g>`; }, adi: k => KOMAD[k], renk: (k, i) => ['#8ecae6', '#ffb84a', '#5cc684', '#f36d85', '#a58cf5', '#ffd35c'][i % 6], yer: k => KOMET[k], bul: e => e.target.closest('[data-k]')?.dataset.k, bos: 'Orası deniz. Bir ülkeye dokun.', s: 27 },
  iklim: { vb: '0 0 1000 452', ad: 'Türkiye haritası', ciz: () => iklimHarita(false, false), adi: k => IKLIM[k]?.[0], renk: k => IKLIM[k][1], yer: k => ({ kd: [520, 105], ak: [250, 390], ks: [560, 245] })[k], bul: e => e.target.closest('[data-k]')?.dataset.k, bos: 'Orası deniz. Türkiye’nin üstüne dokun.', s: 36 },
  turk: { vb: '0 0 1000 520', ad: 'Türk dünyası haritası', ciz: () => turkTaban(0) + `<g pointer-events="none">${yz(...pU([35, 38.4]), 'Türkiye', 28)}${yz(...pU([50.6, 44.6]), '', 20)}</g>`, adi: k => TURKD[k]?.[0] || TURKDIG[k], renk: () => '#36c4d2', yer: k => { const [x, y] = pU(TURKD[k][1]); return [x, y + 8]; }, bul: e => e.target.closest('[data-k]')?.dataset.k, bos: 'Orası bizim aradığımız yer değil.', s: 27 },
};

const SORU = {
  sec(h, q, o, done) {
    const d = q.sabit ? q.d : 0, S = q.sabit ? q.o.map((_, i) => i) : kar(q.o.map((_, i) => i)); let bit = false;
    const kisa = q.o.every(x => x.length < 26);
    h.innerHTML = `<div class="siklar ${kisa ? 'iki' : ''}">${S.map((i, n) => `<button type="button" class="sik" data-i="${i}"><b>${'ABCD'[n]}</b><span>${q.o[i]}</span></button>`).join('')}</div>`;
    const sec = b => { if (bit || !b || b.disabled) return; bit = true; const i = +b.dataset.i; $$('.sik', h).forEach(x => { x.disabled = true; if (+x.dataset.i === d) x.classList.add('dog'); }); if (i !== d) b.classList.add('yan'); done({ ok: i === d, ek: i === d ? '' : `<p><b>Seçtiğin şık:</b> ${q.w?.[i] || ''}</p><p><b>Doğrusu:</b> ${q.o[d]}</p>` }); };
    h.onclick = e => sec(e.target.closest('.sik'));
    return { tus: k => { const n = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'abcd'.indexOf(k.toLowerCase()); if (n >= 0) sec($$('.sik', h)[n]); }, sil2: () => { if (bit) return false; kar($$('.sik', h).filter(x => +x.dataset.i !== d)).slice(0, 2).forEach(x => { x.disabled = true; x.classList.add('sili'); }); return true; } };
  },
  ayir(h, q, o, done) {
    const H = q.m.map((_, i) => i); let S;
    if (o.sadece?.length) S = kar([...o.sadece, ...kar(H.filter(i => !o.sadece.includes(i))).slice(0, 2)]);
    else { S = q.kova.map((_, k) => kar(H.filter(i => q.m[i][1] === k))[0]); S = kar([...S, ...kar(H.filter(i => !S.includes(i))).slice(0, (q.n || H.length) - S.length)]); }
    let p = 0, kilit = false; const yan = [];
    h.innerHTML = `<div class="ayir"><div class="deste"><span class="kno"></span><div class="kagit"></div></div><div class="kovalar k${q.kova.length}">${q.kova.map((k, i) => `<button type="button" class="kova" data-i="${i}" style="--c:${RENK5[i]}">${k}</button>`).join('')}</div><div class="ayn" aria-live="polite"></div></div>`;
    const kg = $('.kagit', h), an = $('.ayn', h);
    const ciz = () => { if (p >= S.length) return done({ ok: !yan.length, kalan: yan, ek: yan.length ? '<p><b>Karışan kartlar:</b></p><ul>' + yan.map(i => `<li>${q.m[i][0]} → <b>${q.kova[q.m[i][1]]}</b>. ${q.m[i][2]}</li>`).join('') + '</ul>' : '' }); $('.kno', h).textContent = `Kart ${p + 1} / ${S.length}`; kg.textContent = q.m[S[p]][0]; kg.className = 'kagit'; an.innerHTML = ''; kilit = false; oynat(kg, [{ transform: 'translateY(-26px) rotate(-5deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 200, easing: 'ease-out' }); };
    const at = async i => {
      if (kilit || !(i >= 0 && i < q.kova.length)) return; kilit = true; const m = q.m[S[p]], ok = m[1] === i, b = $$('.kova', h)[i];
      if (ok) { ses('tik'); kg.classList.add('dog'); b.classList.add('ye'); const r = kg.getBoundingClientRect(), t = b.getBoundingClientRect(); await oynat(kg, [{ transform: 'none', opacity: 1 }, { transform: `translate(${t.left + t.width / 2 - r.left - r.width / 2}px,${t.top - r.top}px) scale(.35) rotate(9deg)`, opacity: .2 }], { duration: 270, easing: 'ease-in' }); b.classList.remove('ye'); if (AZ.matches) await bek(260); p++; ciz(); }
      else { ses('yanlis'); yan.push(S[p]); kg.classList.add('yan'); oynat(kg, [{ transform: 'translateX(-9px)' }, { transform: 'translateX(9px)' }, { transform: 'translateX(-5px)' }, { transform: 'none' }], { duration: 260 }); an.innerHTML = `<p><b>${q.kova[m[1]]}</b> olacaktı. ${m[2]}</p><button type="button" class="btn kucuk" data-sira>${p + 1 < S.length ? 'Sıradaki kart' : 'Tamam'}</button>`; $('[data-sira]', an).focus({ preventScroll: true }); }
    };
    h.onclick = e => { if (e.target.closest('[data-sira]')) { p++; ciz(); } else { const b = e.target.closest('.kova'); if (b) at(+b.dataset.i); } };
    ciz(); return { tus: k => { if (k === 'Enter' && $('[data-sira]', an)) return; at(+k - 1); } };
  },
  esle(h, q, o, done) {
    const L = q.f ? q.p.map((_, i) => i) : kar(q.p.map((_, i) => i)), R = kar(q.p.map((_, i) => i)), es = {}; let se = L[0], bit = false;
    h.innerHTML = `<div class="esle"><div class="kol">${L.map(i => `<button type="button" class="es sol" data-l="${i}"><i></i><span>${q.p[i][0]}</span></button>`).join('')}</div><div class="kol">${R.map(i => `<button type="button" class="es sag" data-r="${i}"><i></i><span>${q.p[i][1]}</span></button>`).join('')}</div></div><div class="alt"><span class="yon">Sarı kartın eşini sağdan seç. Başka karta geçmek için soldan dokun.</span><button type="button" class="btn" data-kont disabled>Kontrol et</button></div>`;
    const ciz = () => { $$('.sol', h).forEach((b, n) => { const l = +b.dataset.l, v = es[l] != null; b.classList.toggle('sec', se === l); b.style.setProperty('--c', v ? RENK5[n] : ''); b.classList.toggle('bagli', v); $('i', b).textContent = v ? n + 1 : ''; }); $$('.sag', h).forEach(b => { const r = +b.dataset.r, l = Object.keys(es).find(k => es[k] === r), n = l == null ? -1 : L.indexOf(+l); b.style.setProperty('--c', n >= 0 ? RENK5[n] : ''); b.classList.toggle('bagli', n >= 0); $('i', b).textContent = n >= 0 ? n + 1 : ''; }); $('[data-kont]', h).disabled = Object.keys(es).length < q.p.length; };
    h.onclick = e => {
      if (bit) return; const l = e.target.closest('.sol'), r = e.target.closest('.sag');
      if (l) { ses('tik'); const i = +l.dataset.l; if (es[i] != null) delete es[i]; se = i; ciz(); }
      else if (r) { const i = +r.dataset.r; ses('tik'); if (se == null) { const k = Object.keys(es).find(k => es[k] === i); if (k != null) { delete es[k]; se = +k; } } else { for (const k in es) if (es[k] === i) delete es[k]; es[se] = i; se = L.find(x => es[x] == null) ?? null; } ciz(); }
      else if (e.target.closest('[data-kont]')) { bit = true; const y = L.filter(i => es[i] !== i); $$('.es', h).forEach(b => { b.disabled = true; const l2 = b.dataset.l != null ? +b.dataset.l : +Object.keys(es).find(k => es[k] === +b.dataset.r); b.classList.add(es[l2] === l2 ? 'dog' : 'yan'); }); $('.alt', h).remove(); done({ ok: !y.length, ek: y.length ? '<p><b>Doğru eşleşme:</b></p><ul>' + y.map(i => `<li>${q.p[i][0]} → <b>${q.p[i][1]}</b></li>`).join('') + '</ul>' : '' }); }
    };
    ciz(); return { tus: k => { if (k === 'Enter') $('[data-kont]', h)?.click(); } };
  },
  bosluk(h, q, o, done) {
    const K = kar([...q.b, ...(q.x || [])]), dol = q.b.map(() => null); let ak = 0, bit = false;
    h.innerHTML = `<p class="cumle">${q.s.replace(/\{(\d)\}([^\s{]*)/g, (_, i, x) => `<span class="nb"><button type="button" class="yuva" data-y="${i}">&nbsp;</button>${x}</span>`)}</p><div class="kelimeler">${K.map((k, i) => `<button type="button" class="kel" data-k="${i}">${k}</button>`).join('')}</div><div class="alt"><span class="yon">Kelimeye dokun, boşluğa yerleşsin. Boşluğa dokunursan geri çıkar.</span><button type="button" class="btn" data-kont disabled>Kontrol et</button></div>`;
    const ciz = () => { $$('.yuva', h).forEach((b, i) => { b.textContent = dol[i] == null ? '\u00a0' : K[dol[i]]; b.classList.toggle('dolu', dol[i] != null); b.classList.toggle('ak', ak === i); }); $$('.kel', h).forEach((b, i) => b.disabled = dol.includes(i)); $('[data-kont]', h).disabled = dol.includes(null); };
    h.onclick = e => {
      if (bit) return; const y = e.target.closest('.yuva'), k = e.target.closest('.kel');
      if (y) { ses('tik'); ak = +y.dataset.y; dol[ak] = null; ciz(); } else if (k && ak >= 0) { ses('tik'); dol[ak] = +k.dataset.k; ak = dol.indexOf(null); ciz(); }
      else if (e.target.closest('[data-kont]')) { bit = true; const y2 = q.b.map((b, i) => K[dol[i]] === b); $$('.yuva', h).forEach((b, i) => { b.disabled = true; b.classList.add(y2[i] ? 'dog' : 'yan'); }); $('.alt', h).remove(); $('.kelimeler', h).remove(); done({ ok: y2.every(Boolean), ek: y2.every(Boolean) ? '' : `<p><b>Doğrusu:</b> ${q.s.replace(/\{(\d)\}/g, (_, i) => `<b class="dz">${q.b[i]}</b>`)}</p>` }); }
    };
    ciz(); return { tus: k => { if (k === 'Enter') $('[data-kont]', h)?.click(); } };
  },
  sirala(h, q, o, done) {
    let K; do K = kar(q.o.map((_, i) => i)); while (K.every((v, i) => v === i)); const S = []; let bit = false;
    h.innerHTML = `<div class="sirala"><span class="uc">${q.u[0]}</span><ol></ol><span class="uc">${q.u[1]}</span></div><div class="kelimeler"></div><div class="alt"><span class="yon">Sırayla dokun. Yanlış koyduğuna dokunursan geri çıkar.</span><button type="button" class="btn" data-kont disabled>Kontrol et</button></div>`;
    const ciz = () => { $('ol', h).innerHTML = q.o.map((_, i) => `<li>${S[i] == null ? '<span class="yer"></span>' : `<button type="button" class="kel sr" data-g="${i}">${q.o[S[i]]}</button>`}</li>`).join(''); $('.kelimeler', h).innerHTML = K.filter(i => !S.includes(i)).map(i => `<button type="button" class="kel" data-k="${i}">${q.o[i]}</button>`).join(''); $('[data-kont]', h).disabled = S.length < q.o.length; };
    h.onclick = e => { if (bit) return; const k = e.target.closest('[data-k]'), g = e.target.closest('[data-g]'); if (k) { ses('tik'); S.push(+k.dataset.k); ciz(); } else if (g) { ses('tik'); S.splice(+g.dataset.g, 1); ciz(); } else if (e.target.closest('[data-kont]')) { bit = true; const ok = S.every((v, i) => v === i); $$('.sr', h).forEach((b, i) => { b.disabled = true; b.classList.add(S[i] === i ? 'dog' : 'yan'); }); $('.alt', h).remove(); $('.kelimeler', h).remove(); done({ ok, ek: ok ? '' : `<p><b>Doğru sıra:</b> ${q.o.join(' → ')}</p>` }); } };
    ciz(); return { tus: k => { if (k === 'Enter') $('[data-kont]', h)?.click(); } };
  },
  sayi(h, q, o, done) {
    let bit = false; h.innerHTML = `<form class="sayi"><input id="sayiGir" inputmode="numeric" autocomplete="off" maxlength="7" aria-label="Cevabın"><span>${q.br}</span><button class="btn">Kontrol et</button></form>`;
    const g = $('input', h); $('form', h).onsubmit = e => { e.preventDefault(); if (bit) return; const t = g.value.trim().replace(/\s/g, '').replace(/\.(?=\d{3}$)/, '').replace(',', '.'); if (!/^-?\d+(\.\d+)?$/.test(t)) { g.focus(); oynat(g, [{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 200 }); return; } bit = true; const v = +t, ok = Math.abs(v - q.a) <= (q.tol || 0); g.disabled = true; $('button', h).remove(); g.classList.add(ok ? 'dog' : 'yan'); done({ ok, ek: ok ? '' : `<p><b>Doğrusu:</b> ${q.a} ${q.br}</p>` }); };
    if (matchMedia('(pointer:fine)').matches) setTimeout(() => g.isConnected && g.focus({ preventScroll: true }), 60); return { yaz: 1 };
  },
  dy(h, q, o, done) {
    const S = kar(q.m.map((_, i) => i)), c = {}; let bit = false;
    h.innerHTML = `<div class="dy">${S.map(i => `<div class="dyr" data-i="${i}"><p>${q.m[i][0]}</p><div role="group"><button type="button" data-c="1" aria-pressed="false">Doğru</button><button type="button" data-c="0" aria-pressed="false">Yanlış</button></div></div>`).join('')}</div><div class="alt"><span class="yon">Hepsini işaretle, sonra kontrol et.</span><button type="button" class="btn" data-kont disabled>Kontrol et</button></div>`;
    h.onclick = e => { if (bit) return; const b = e.target.closest('[data-c]'); if (b) { ses('tik'); const r = b.closest('.dyr'); c[r.dataset.i] = b.dataset.c === '1'; $$('[data-c]', r).forEach(x => x.setAttribute('aria-pressed', x === b)); $('[data-kont]', h).disabled = Object.keys(c).length < S.length; } else if (e.target.closest('[data-kont]')) { bit = true; const y = S.filter(i => c[i] !== q.m[i][1]); $$('.dyr', h).forEach(r => { const i = +r.dataset.i; $$('button', r).forEach(x => x.disabled = true); r.classList.add(y.includes(i) ? 'yan' : 'dog'); r.insertAdjacentHTML('beforeend', `<small><b>${q.m[i][1] ? 'Doğru.' : 'Yanlış.'}</b> ${q.m[i][2]}</small>`); }); $('.alt', h).remove(); done({ ok: !y.length, ek: '' }); } };
    return { tus: k => { if (k === 'Enter') $('[data-kont]', h)?.click(); } };
  },
  dokun(h, q, o, done) {
    const H = HAR[q.h], A = q.m.map((_, i) => i); let S = o.sadece?.length ? kar([...o.sadece, ...kar(A.filter(i => !o.sadece.includes(i))).slice(0, 2)]) : kar(A).slice(0, q.n || A.length), p = 0, dn = 0; const yan = new Set();
    h.innerHTML = `<div class="bul"><span>Bul:</span><b></b><i></i></div><div class="har"><svg class="fig tik" viewBox="${H.vb}" role="img" aria-label="${H.ad}">${H.ciz()}<g class="et" pointer-events="none"></g></svg></div><p class="hn" aria-live="polite"></p>`;
    const svg = $('svg', h), n = $('.hn', h), et = $('.et', h);
    const hed = () => { $('.bul b', h).textContent = q.m[S[p]][1]; $('.bul i', h).textContent = `${p + 1} / ${S.length}`; dn = 0; oynat($('.bul b', h), [{ transform: 'scale(1.25)' }, { transform: 'none' }], { duration: 220 }); };
    const boya = (k, i) => { if (H.renk) $$(`path[data-k="${k}"]`, svg).forEach(x => x.setAttribute('fill', H.renk(k, i))); const [x, y] = H.yer(k), t = H.adi(k), W = t.length > 11 && (q.h === 'kita' || q.h === 'okyanus') && !['arktik', 'guney', 'an'].includes(k) ? t.split(' ') : [t]; et.insertAdjacentHTML('beforeend', W.map((w, j) => yz(x, y + 7 + (j - (W.length - 1) / 2) * H.s * 1.05, w, H.s, H.c || INK)).join('')); };
    svg.onclick = e => {
      if (p >= S.length) return; const k = H.bul(e, svg), hk = q.m[S[p]][0];
      if (k === hk) { ses('dogru', Math.min(5, p)); boya(k, p); n.textContent = ''; $$('.pari', svg).forEach(x => x.remove()); if (++p >= S.length) { const y = [...yan]; $('.bul', h).innerHTML = '<b>Harita tamam!</b>'; return done({ ok: !y.length, kalan: y, ek: y.length ? `<p><b>Bir daha bakman gerekenler:</b> ${y.map(i => q.m[i][1]).join(', ')}</p>` : '' }); } hed(); return; }
      if (k === 'ic') { n.textContent = 'Orası bir iç deniz. Okyanusa dokun.'; return; } const ad = k && H.adi(k);
      if (!ad) { n.textContent = H.bos; return; } if (k === 'tr') { n.textContent = 'Orası biziz!'; return; }
      ses('yanlis'); yan.add(S[p]); dn++; const [x, y] = svgNokta(svg, e); et.insertAdjacentHTML('beforeend', `<g class="vt">${ln(`M${x - 10} ${y - 10}l20 20M${x + 10} ${y - 10}l-20 20`, '#e0263c', 6)}</g>`); const v = $$('.vt', et).pop(); setTimeout(() => v.remove(), 900);
      n.innerHTML = `Orası <b>${ad}</b>. Biz <b>${q.m[S[p]][1]}</b> arıyoruz.`;
      if (dn >= 2) { const [a, b] = H.yer(hk); $$('.pari', svg).forEach(x => x.remove()); et.insertAdjacentHTML('beforeend', `<circle class="pari" cx="${a}" cy="${b}" r="${H.s * 1.6}" fill="none" stroke="#e0263c" stroke-width="${H.s * .22}"/>`); n.innerHTML += ' Kırmızı halkanın içine dokun.'; }
    };
    hed(); return {};
  },
  nisan(h, q, o, done) {
    const tr = q.h === 'tr'; let nk = null, bit = false; const ic = tr ? F.trizgara().replace(/^<svg[^>]*>|<\/svg>$/g, '') : `<rect width="720" height="360" fill="${DENIZ}"/>` + dunyaKara() + dunyaIzgara();
    h.innerHTML = `<div class="har"><svg class="fig tik" viewBox="${tr ? '-10 -60 1080 510' : '0 4 720 352'}" role="img" aria-label="Koordinat haritası">${ic}<g class="et" pointer-events="none"></g></svg></div><div class="alt"><span class="yon" aria-live="polite">Haritaya dokunup nişan al.</span><button type="button" class="btn" data-at disabled>Fırlat!</button></div>`;
    const svg = $('svg', h), et = $('.et', h), u = tr ? 1.55 : 1; const art = (x, y, c) => `<circle cx="${x}" cy="${y}" r="${13 * u}" fill="none" stroke="#fff" stroke-width="${8 * u}"/><circle cx="${x}" cy="${y}" r="${13 * u}" fill="none" stroke="${c}" stroke-width="${4.4 * u}"/>` + ln(`M${x - 22 * u} ${y}H${x + 22 * u}M${x} ${y - 22 * u}V${y + 22 * u}`, c, 3 * u);
    svg.onclick = e => { if (bit) return; const [x, y] = svgNokta(svg, e); nk = [x, y]; et.innerHTML = art(x, y, '#7a1fd0'); $('[data-at]', h).disabled = false; $('.yon', h).textContent = 'Nişan hazır. İstersen yerini değiştir.'; ses('tik'); };
    $('[data-at]', h).onclick = () => { if (bit || !nk) return; bit = true; ses('firlat'); const [l, f] = (tr ? tersT : tersD)(...nk), [hx, hy] = (tr ? pT : pD)([q.lon, q.lat]), ok = tr ? Math.abs(l - q.lon) <= .8 && Math.abs(f - q.lat) <= .7 : Math.max(Math.abs(l - q.lon), Math.abs(f - q.lat)) <= Math.max(11, Math.min(14.5, 12 * 360 / svg.clientWidth)); et.innerHTML = (ok ? '' : art(...nk, '#e0263c')) + ln(`M${hx} ${tr ? -40 : 6}V${tr ? 440 : 354}M${tr ? 0 : 0} ${hy}H${tr ? 1000 : 720}`, '#1f8a4c', 4 * u, 'stroke-dasharray="10 7"') + nokta(hx, hy, '#2f9a55', 10 * u); $('.alt', h).remove(); done({ ok, ek: ok ? '' : `<p><b>Senin vurduğun yer:</b> yaklaşık ${koord(Math.round(f), Math.round(l))}. <b>Hedef:</b> ${koord(q.lat, q.lon)} (yeşil nokta).</p>` }); };
    return { tus: k => { if (k === 'Enter') $('[data-at]', h)?.click(); } };
  },
};
