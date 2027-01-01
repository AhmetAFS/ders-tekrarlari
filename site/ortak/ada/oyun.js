/* Ada oyunlarının ortak motoru: harita, kartlar, soru turları, yazılı provası, final. Maç mac.js içinde.
   Her adanın veri.js dosyası AYAR, BOLGE (beş bölge) ve YAZILI verir; ayrıntı README.md içinde. */
const ANAHTAR = AYAR.kayit, GECER = 75, FN = AYAR.final * BOLGE.length, FG = Math.ceil(FN * .8), HAK = FN - FG, SORUM = {}; BOLGE.forEach(b => b.soru.forEach(q => SORUM[q.id] = { ...q, b }));
const $ = s => document.querySelector(s);
/* q: soru → [doğru, yanlış, seri]; kart: okunan bölge; bol: bölgenin en iyi yüzdesi; yz: yazılı → işaretlenen ölçüt; fin: finalin en iyisi */
let S = { q: {}, kart: {}, bol: {}, yz: {}, fin: { en: 0, ok: 0 }, xp: 0, bilet: 0, zafer: 0, kiy: 0 };
try { const k = JSON.parse(localStorage.getItem(ANAHTAR)); if (k) S = { ...S, ...k }; } catch { }
const yaz = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(S)); } catch { } };
const kar = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sade = v => String(v).replace(/[İIı]/g, 'i').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
const kacis = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/* metinli sorular karışırken aynı metnin soruları yan yana kalır */
const karMetin = L => { const g = new Map(); kar(L).forEach(q => { const k = q.x || q.id; g.set(k, [...(g.get(k) || []), q]); }); return [...g.values()].flat(); };
/* okunuş: AYAR.ses dilinde ses yoksa düğmeler gizli kalır */
let SES = null; const sesBul = () => { try { const v = speechSynthesis.getVoices().filter(x => x.lang.toLowerCase().startsWith(AYAR.ses)); SES = v.find(x => x.localService) || v[0] || null; } catch { } document.documentElement.classList.toggle('sesli', !!SES); };
if (AYAR.ses && 'speechSynthesis' in window) { sesBul(); speechSynthesis.addEventListener?.('voiceschanged', sesBul); }
const soyle = t => { if (!SES) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.voice = SES; u.lang = SES.lang; u.rate = .88; speechSynthesis.speak(u); };
const gecti = b => (S.bol[b.id] || 0) >= GECER, hepsi = () => BOLGE.every(gecti);

const sv = (v, i) => `<svg viewBox="0 0 ${v}" aria-hidden="true">${i}</svg>`;
const IK = {
  tik: sv('24 24', '<path d="M4 12.5 10 18 20 6" fill="none" stroke="#fff" stroke-width="4"/>'),
  kilit: sv('24 24', '<path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="#14183f" stroke-width="3"/><rect x="5" y="11" width="14" height="10" rx="2" fill="#14183f"/>'),
  ok: sv('24 24', '<path d="M12 3v15M5 11l7 8 7-8" fill="none" stroke="#14183f" stroke-width="4"/>'),
  sandik: sv('48 48', '<path d="M5 20q0-12 12-12h14q12 0 12 12z" fill="#f0b32e"/><path d="M5 22h38v18H5z" fill="#b8741c"/><path d="M5 20h38v5H5z" fill="#7c4a0e"/><path d="M20 17h8v13h-8z" fill="#ffe14a"/><circle cx="24" cy="23" r="2.4" fill="#7c4a0e"/>'),
  kalem: sv('48 48', '<path d="M9 5h24l7 7v31H9z" fill="#fff"/><path d="M15 17h18M15 24h18M15 31h10" stroke="#8d93c9" stroke-width="3"/><path d="m24 40 3-9L41 17l6 6-14 14z" fill="#ff6b5e"/><path d="m24 40 3-9 6 6z" fill="#ffe0b0"/>'),
  mac: sv('48 48', '<circle cx="24" cy="24" r="20" fill="#8b3df0"/><circle cx="24" cy="24" r="12" fill="#49b85a"/><path d="M24 2v11M24 35v11M2 24h11M35 24h11" stroke="#ffe14a" stroke-width="4"/>'),
};
const GEAR = [
  ['#8fa2b8', '<path d="M4 19h28v6H4z" fill="#dfe5ff"/><path d="M8 25h8l-3 9H7z" fill="#8fa2b8"/><path d="M32 17h4v10h-4z" fill="#ffe14a"/>'],
  ['#3ec25f', '<path d="M20 3 34 8v11q0 12-14 18Q6 31 6 19V8z" fill="#45b6ff"/><path d="M20 3v34Q6 31 6 19V8z" fill="#8fd6ff"/>'],
  ['#3f9dff', '<path d="M10 5h11v17l13 5v7H8z" fill="#ff8a3d"/><path d="M8 32h26v4H8z" fill="#fff"/><path d="M2 14h6M1 20h7M3 26h5" stroke="#fff" stroke-width="2.5"/>'],
  ['#a85bff', '<path d="M3 10h24v6H3zM3 24h24v6H3z" fill="#dfe5ff"/><path d="M29 11h9v4h-9zM29 25h9v4h-9z" fill="#ff5ce0"/>'],
  ['#ffb02e', '<path d="M3 19Q5 4 20 4t17 15q-4-4-8.500 0-4-4-8.500 0-4-4-8.500 0-4-4-8.500 0z" fill="#ff6b5e"/><path d="M4 19 20 35 36 19M12 19l8 16 8-16" fill="none" stroke="#fff" stroke-width="1.800"/><circle cx="20" cy="35" r="3" fill="#ffe14a"/>'],
];
const gear = i => sv('40 40', GEAR[i][1]);
const KIY = [['Kâşif', 0, '#2f8fff', '#ffcf5a'], ['Orman', 100, '#2fa354', '#d8f05a'], ['Lav', 250, '#e8452c', '#2b2b3d'], ['Kutup', 400, '#e9f4ff', '#45b6ff'], ['Altın', 600, '#f5b51d', '#5a1fb8']];
const kisi = i => sv('36 42', `<path d="M8 41V26q0-7 10-7t10 7v15z" fill="${KIY[i][2]}"/><path d="M12 21h12l-2 20h-8z" fill="${KIY[i][3]}" opacity=".85"/><circle cx="18" cy="12" r="8.500" fill="#f3bf93"/><path d="M8 12Q7 2 18 2t10 10q-5-5-10-5T8 12z" fill="${KIY[i][2]}"/><path d="M11 10h14v4H11z" fill="#14183f"/>`);

/* ---- harita ---- */
const sinavGun = () => { const b = new Date(), s = (TU.meta().sinav || []).filter(x => x.d === AYAR.ders).map(x => { const [y, a, g] = x.t.split('-').map(Number); return Math.round((Date.UTC(y, a - 1, g) - Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())) / 864e5); }).filter(n => n >= 0); return s.length ? Math.min(...s) : null; };
function harita() {
  const n = BOLGE.filter(gecti).length, sira = BOLGE.find(b => !gecti(b)), g = sinavGun(), kl = BOLGE.length - n;
  const bugun = g === null ? '' : g === 0 ? 'Sınav bugün. Kartlara son bir kez göz at, gerisi sende.' : kl ? `Bugünün görevi: <b>${BOLGE.filter(b => !gecti(b)).slice(0, Math.ceil(kl / Math.max(1, g - 1))).map(b => b.ad).join(' ve ')}</b>` : S.fin.ok ? 'Ada senin. Her gün bir final ya da yazılı provası yeter.' : 'Bugünün görevi: <b>Son Çember</b>';
  /* fırtına her kazanılan bölgede geri çekilir */
  const r = [128, 152, 176, 202, 232, 300][n];
  $('#a').innerHTML = `<div class="ic"><div class="hb"><h1>${AYAR.ad}</h1>${g === null ? '' : `<div class="sv">${g ? `<b>${g} gün</b>sınava` : '<b>Bugün</b>sınav'}</div>`}</div>
  <div class="hrt"><svg viewBox="0 0 400 400" role="img" aria-label="Ada haritası, ${n} bölge kurtarıldı">${AYAR.harita}<mask id="mk"><path d="M0 0h400v400H0z" fill="#fff"/><circle cx="200" cy="200" r="${r}" fill="#000"/></mask><path d="M0 0h400v400H0z" fill="${AYAR.pus}" opacity=".62" mask="url(#mk)"/><circle cx="200" cy="200" r="${r}" fill="none" stroke="#e3c2ff" stroke-width="4"/></svg>
  ${BOLGE.map(b => `<button class="pin ${gecti(b) ? 'ok' : b === sira ? 'sr' : ''}" style="left:${b.x}%;top:${b.y}%" data-a="bolge" data-v="${b.id}"><i>${gecti(b) ? IK.tik : IK.ok}</i><span>${b.ad}</span></button>`).join('')}</div>
  <p class="plan">${bugun || (n ? `Fırtınayı ${n} bölgeden sürdün. ${kl ? 'Sıradaki seni bekliyor.' : 'Son Çember açıldı.'}` : `${kacis(TU.ad)}, ada fırtınanın altında. Bir bölge kazan, fırtına geri çekilsin.`)}</p>
  <button class="b s g" data-a="${sira ? 'bolge' : 'finalAc'}" data-v="${sira?.id || ''}"><span>${sira ? `${sira.ye} atla` : S.fin.ok ? 'Son Çember’i yeniden oyna' : 'Son Çember’e gir'}</span></button>
  <div class="sat"><button class="st" data-a="finalAc">${IK.sandik}<span><h3>Son Çember</h3><small>${hepsi() ? `Final: ${FN} karışık soru, ${HAK} hata hakkı.` : `Final. ${kl} bölge daha kazanınca açılır.`}</small></span><em>${S.fin.en ? S.fin.en + '/' + FN : ''}</em></button>
  <button class="st" data-a="yazili">${IK.kalem}<span><h3>Yazılı provası</h3><small>Cevabını yaz, örnekle karşılaştır, kendini puanla.</small></span><em>${Object.keys(S.yz).length}/${YAZILI.length}</em></button>
  <button class="st" data-a="mac">${IK.mac}<span><h3>Maç</h3><small>${S.bilet ? 'Fırtına daralıyor, robotları temizle, son kalan ol.' : 'Bir soru turunu bitir, maç bileti kazan.'}</small></span><em>${S.bilet} bilet</em></button></div>
  <section class="alt"><h2>Çantan</h2><p>Her bölge maçta işine yarayan bir eşya verir.</p><ul class="cnt">${BOLGE.map((b, i) => `<li class="${gecti(b) ? '' : 'yok'}" style="--c:${GEAR[i][0]}">${gear(i)}${b.odul[0]}</li>`).join('')}</ul></section>
  <section class="alt"><h2>Kıyafetin</h2><p>${S.xp} puanın var. İlk denemede her doğru cevap 10 puan.</p><div class="kyf">${KIY.map((k, i) => `<button data-a="kiy" data-v="${i}" aria-pressed="${S.kiy === i}" ${S.xp < k[1] ? 'disabled' : ''} aria-label="${k[0]}${S.xp < k[1] ? `, ${k[1]} puanda açılır` : ''}">${kisi(i)}${S.xp < k[1] ? k[1] : k[0]}</button>`).join('')}</div></section></div>`;
  scrollTo(0, 0);
}
const ust = (sol, sag = '') => `<div class="ub"><button class="geri" data-a="harita">${sol}</button>${sag}</div>`;
function bolge(id) {
  const b = BOLGE.find(x => x.id === id), i = BOLGE.indexOf(b), y = S.bol[id];
  $('#a').innerHTML = `<div class="ic">${ust('Haritaya dön')}<h1 class="bb">${b.ad}</h1><p>${b.konu}. ${y === undefined ? 'Önce kartları topla, sonra sandıkları aç.' : `En iyi sonucun yüzde ${y}.`}</p>
  <div class="sat" style="grid-template-columns:1fr"><button class="st" data-a="kart" data-v="${id}">${IK.kalem}<span><h3>Kartları topla</h3><small>${b.kart.length} kısa kart, yaklaşık iki dakika.</small></span><em>${S.kart[id] ? 'Tamam' : ''}</em></button>
  <button class="st" data-a="tur" data-v="${id}">${IK.sandik}<span><h3>Sandıkları aç</h3><small>${b.soru.length} soru. Yüzde ${GECER} ile bölge senin olur.</small></span><em>${gecti(b) ? 'Senin' : ''}</em></button></div>
  <section class="alt"><h2>Bölge ödülü</h2><div class="odl">${gear(i)}<div><h3>${b.odul[0]}</h3>${b.odul[1]}.</div></div></section></div>`; scrollTo(0, 0);
}
function kart(id, n = 0) {
  const b = BOLGE.find(x => x.id === id), k = b.kart[n], son = n === b.kart.length - 1;
  if (son) { S.kart[id] = 1; yaz(); }
  $('#a').innerHTML = `<div class="ic">${ust('Haritaya dön', `<span>${b.ad}</span>`)}<article class="k" style="--c:${GEAR[BOLGE.indexOf(b)][0]}"><h2 tabindex="-1">${k.b}</h2>${k.m}</article><div class="nk" role="img" aria-label="Kart ${n + 1} / ${b.kart.length}">${b.kart.map((_, i) => `<i class="${i <= n ? 'v' : ''}"></i>`).join('')}</div>
  <div class="iki"><button class="b" data-a="kart" data-v="${id}" data-n="${n - 1}" ${n ? '' : 'disabled'}><span>Geri</span></button>${son ? `<button class="b s" data-a="tur" data-v="${id}"><span>Sandıkları aç</span></button>` : `<button class="b s" data-a="kart" data-v="${id}" data-n="${n + 1}"><span>Sonraki kart</span></button>`}</div></div>`;
  scrollTo(0, 0); $('.k h2').focus({ preventScroll: true });
}

/* ---- soru turu ---- */
let T = null;
function turBaslat(tip, L, b) { T = { tip, b, L, sira: L.slice(), ilk: new Map(), tekrar: false }; soru(); }
const bolgeTuru = id => { const b = BOLGE.find(x => x.id === id); turBaslat('bolge', karMetin(b.soru).map(q => SORUM[q.id]), b); };
/* final: her bölgeden AYAR.final soru, zorlanılanlar önce */
const finalTuru = () => turBaslat('final', karMetin(BOLGE.flatMap(b => kar(b.soru).map(q => { const x = S.q[q.id] || [0, 0, 0]; return [SORUM[q.id], x[1] * 2 - x[2] + Math.random() * 2]; }).sort((a, c) => c[1] - a[1]).slice(0, AYAR.final).map(x => x[0]))));
function soru() {
  const q = T.sira[0]; if (!q) return turSonu();
  T.bitti = false; T.hata = 0; const y = [...T.ilk.values()].filter(v => !v).length;
  $('#a').innerHTML = `<div class="ic">${ust('Turdan çık', T.tip === 'final' ? `<span class="klk" role="img" aria-label="${Math.max(0, HAK - y)} hata hakkın kaldı">Kalkan ${[...Array(HAK).keys()].map(i => `<i class="${i < HAK - y ? '' : 'x'}"></i>`).join('')}</span>` : `<span>${T.b.ad}</span>`)}
  <div class="cub" role="img" aria-label="${T.L.length} sorudan ${T.ilk.size} tanesi cevaplandı">${T.L.map(l => `<i class="${T.ilk.has(l.id) ? (T.ilk.get(l.id) ? 'd' : 'y') : l === q ? 's' : ''}"></i>`).join('')}</div>
  ${T.tekrar ? '<p class="nr"><b>Bir daha dene</b></p>' : T.tip === 'final' ? `<p class="nr">${q.b.ad}</p>` : ''}${q.x ? `<div class="mt"><p>${q.x}</p><button class="ses" data-a="ses" data-t="${kacis(q.x.replace(/<[^>]+>/g, ' '))}">Metni dinle</button></div>` : ''}<h2 class="so" tabindex="-1">${q.s}</h2>${q.r ? `<div class="rsm">${q.r}</div>` : ''}<div id="al"></div><div id="sn" aria-live="polite"></div></div>`;
  TIP[q.t]($('#al'), q); scrollTo(0, 0); $('.so').focus({ preventScroll: true });
}
function bitir(ok) {
  if (T.bitti) return; T.bitti = true; const q = T.sira.shift();
  if (!T.ilk.has(q.id)) { T.ilk.set(q.id, ok); const x = S.q[q.id] || [0, 0, 0]; S.q[q.id] = [x[0] + (ok ? 1 : 0), x[1] + (ok ? 0 : 1), ok ? x[2] + 1 : 0]; if (ok) S.xp += 10; yaz(); }
  if (!ok) T.sira.push(q); if (T.sira.length && T.sira.every(s => T.ilk.has(s.id))) T.tekrar = true;
  $('#sn').innerHTML = `<div class="sn ${ok ? '' : 'y'}"><h3>${ok ? ['İsabet!', 'Sandık açıldı!', 'Tam isabet!'][T.ilk.size % 3] : 'Bu sandık kapalı kaldı'}</h3><p>${q.e}</p>${ok ? '' : '<p>Turun sonunda bir daha gelecek.</p>'}</div><div class="ilt"><button class="b s g" data-a="ileri"><span>${T.sira.length ? 'Sıradaki' : 'Turu bitir'}</span></button></div>`;
  const i = $('[data-a=ileri]'); i.focus({ preventScroll: true }); $('.sn').scrollIntoView({ block: 'nearest' });
}
/* çok adımlı sorularda bir sürçme affedilir */
const adim = (b, ok) => { if (ok) return; T.hata++; b.classList.add('y'); setTimeout(() => b.classList.remove('y'), 500); };
const TIP = {
  sec(k, q, L = kar(q.o.map((_, i) => i)), d = 0) {
    k.innerHTML = `<div class="sk ${q.o.every(o => o.length < 17) ? 'ik' : ''}">${L.map(i => `<button data-i="${i}">${q.o[i]}</button>`).join('')}</div>`;
    k.onclick = e => { const b = e.target.closest('button'); if (!b || T.bitti) return; k.querySelectorAll('button').forEach(x => { x.disabled = true; if (+x.dataset.i === d) x.classList.add('d'); else if (x === b) x.classList.add('y'); }); bitir(+b.dataset.i === d); };
  },
  dy(k, q) { TIP.sec(k, { o: ['Doğru', 'Yanlış'] }, [0, 1], q.d ? 0 : 1); },
  yaz(k, q) {
    k.innerHTML = '<form autocomplete="off"><label><span class="gizli">Cevabın</span><input type="text" name="c" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Cevabını yaz"></label><button class="b s"><span>Kontrol et</span></button></form>';
    k.firstChild.onsubmit = e => { e.preventDefault(); const c = e.target.elements.c, v = sade(c.value); if (!v || T.bitti) return; const ok = q.y.some(y => sade(y) === v); c.disabled = true; e.target.querySelector('button').remove(); if (!ok) k.insertAdjacentHTML('beforeend', `<p style="margin:12px 0 0">Doğrusu: <b>${q.y[0]}</b></p>`); bitir(ok); };
  },
  es(k, q) {
    const sol = kar(q.c.map((_, i) => i)), sag = kar(q.c.map((_, i) => i)); let sc = null, n = 0;
    k.innerHTML = `<div class="es"><div class="prc">${sol.map(i => `<button data-l="${i}" aria-pressed="false">${q.c[i][0]}</button>`).join('')}</div><div class="prc">${sag.map(i => `<button data-r="${i}">${q.c[i][1]}</button>`).join('')}</div></div>`;
    k.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.dataset.l) { sc?.setAttribute('aria-pressed', 'false'); sc = b; b.setAttribute('aria-pressed', 'true'); return; }
      if (!sc) { $('#duyuru').textContent = 'Önce soldan birini seç.'; k.querySelector('[data-l]:not(:disabled)').focus(); return; }
      const ok = sc.dataset.l === b.dataset.r; adim(b, ok); if (!ok) return;
      for (const x of [sc, b]) { x.disabled = true; x.classList.add('d'); } sc.setAttribute('aria-pressed', 'false'); sc = null; if (++n === q.c.length) bitir(T.hata < 2); };
  },
  sira(k, q) {
    let n = 0; k.innerHTML = `<ol class="srl">${q.l.map(() => '<li class="bos"></li>').join('')}</ol><div class="prc hz">${kar(q.l.map((_, i) => i)).map(i => `<button data-i="${i}">${q.l[i]}</button>`).join('')}</div>`;
    k.onclick = e => { const b = e.target.closest('button'); if (!b) return; const ok = +b.dataset.i === n; adim(b, ok); if (!ok) return; const l = k.querySelectorAll('li')[n]; l.className = ''; l.textContent = q.l[n]; b.remove(); k.querySelector('.hz button')?.focus({ preventScroll: true }); if (++n === q.l.length) bitir(T.hata < 2); };
  },
  ayir(k, q) {
    const L = kar(q.l); let n = 0; const goster = () => { k.querySelector('.kt').textContent = L[n][0]; };
    k.innerHTML = `<p class="kt" aria-live="polite"></p><div class="kutu">${q.k.map((x, i) => `<button data-i="${i}">${x}</button>`).join('')}</div>`; goster();
    k.onclick = e => { const b = e.target.closest('button'); if (!b || T.bitti) return; const ok = +b.dataset.i === L[n][1]; adim(b, ok); if (!ok) return; if (++n === L.length) { k.innerHTML = `<div class="es">${q.k.map((x, i) => `<div class="prc"><b>${x}</b>${q.l.filter(l => l[1] === i).map(l => `<button class="d" disabled>${l[0]}</button>`).join('')}</div>`).join('')}</div>`; bitir(T.hata < 2); } else goster(); };
  },
  harf(k, q) {
    const H = [...q.k]; let n = 0, L; do L = kar(H.map((_, i) => i)); while (L.map(i => H[i]).join('') === q.k);
    k.innerHTML = `<div class="hrf">${H.map(() => '<b></b>').join('')}</div><div class="hrf">${L.map(i => `<button data-h="${H[i]}">${H[i]}</button>`).join('')}</div>`;
    k.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled || T.bitti) return; const ok = b.dataset.h === H[n]; adim(b, ok); if (!ok) return; k.querySelectorAll('.hrf b')[n].textContent = H[n]; b.disabled = true; if (++n === H.length) bitir(T.hata < 2); };
  },
};
function turSonu() {
  const d = [...T.ilk.values()].filter(Boolean).length, n = T.L.length, Y = T.L.filter(q => !T.ilk.get(q.id)), b = T.b, final = T.tip === 'final';
  let kaz, ilk = false; S.bilet = Math.min(5, S.bilet + 1);
  if (final) { kaz = d >= FG; S.fin = { en: Math.max(S.fin.en, d), ok: S.fin.ok || (kaz ? 1 : 0) }; }
  else { const y = Math.round(d / n * 100); ilk = !gecti(b) && y >= GECER; S.bol[b.id] = Math.max(S.bol[b.id] || 0, y); kaz = y >= GECER; }
  yaz();
  $('#a').innerHTML = `<div class="ic"><div class="znf ${kaz ? '' : 'ol'}"><h1>${kaz ? (final ? 'Zafer!' : 'Bölge senin!') : final ? 'Fırtına yakaladı' : 'Az kaldı'}</h1></div><p class="plan" style="text-align:center">${n} sorunun ${d} tanesini ilk denemede bildin. ${kaz ? (final ? 'Adanın son kalanı sensin.' : 'Fırtına geri çekildi.') : final ? `En az ${FG} doğru gerekiyor. Aşağıdakilere bakıp yeniden gir.` : `Bölge için yüzde ${GECER} gerekiyor.`}</p>
  ${ilk ? `<div class="odl">${gear(BOLGE.indexOf(b))}<div><h3>${b.odul[0]}</h3>${b.odul[1]}.</div></div>` : ''}
  ${Y.length ? `<h2 style="font-size:28px">Bunlara yeniden bak</h2><ul class="yl">${Y.map(q => `<li>${q.s}<small>${q.e}</small></li>`).join('')}</ul>` : ''}
  <div class="bt">${kaz ? `${TU.gorev ? `<a class="b s" href="${TU.kok}"><span>Programa dön</span></a>` : ''}<button class="b${TU.gorev ? '' : ' s'}" data-a="harita"><span>Haritaya dön</span></button>` : `<button class="b s" data-a="${final ? 'finalAc' : 'tur'}" data-v="${b?.id || ''}"><span>Yeniden dene</span></button>${final ? '' : `<button class="b" data-a="kart" data-v="${b.id}"><span>Kartlara bak</span></button>`}<button class="b" data-a="harita"><span>Haritaya dön</span></button>`}<button class="b" data-a="mac"><span>Maç biletini kullan</span></button></div></div>`;
  T = null; scrollTo(0, 0);
}

/* ---- yazılı provası ---- */
function yazili(i) {
  if (i === undefined) { $('#a').innerHTML = `<div class="ic">${ust('Haritaya dön')}<h1 class="bb">Yazılı provası</h1><p>Sınavdaki gibi tam cümleyle yaz. Sonra örnek cevabı aç ve kendini dürüstçe puanla.</p><div class="sat" style="grid-template-columns:1fr">${YAZILI.map((y, n) => `<button class="st" style="grid-template-columns:1fr auto" data-a="yz" data-v="${n}"><span>${y.s}</span><em>${S.yz[y.id] === undefined ? '' : `${S.yz[y.id]}/${y.o.length}`}</em></button>`).join('')}</div></div>`; return scrollTo(0, 0); }
  const y = YAZILI[i];
  $('#a').innerHTML = `<div class="ic">${ust('Haritaya dön', `<span>${+i + 1} / ${YAZILI.length}</span>`)}<h2 class="so" tabindex="-1">${y.s}</h2>${y.m ? `<div class="mt" style="margin-bottom:14px"><p>${y.m}</p></div>` : ''}<form id="yz" data-i="${i}"><label><span class="gizli">Cevabın</span><textarea name="c" placeholder="Cevabını buraya yaz"></textarea></label><button class="b s"><span>Örnek cevabı gör</span></button></form><div id="sn"></div></div>`; scrollTo(0, 0);
}
document.addEventListener('submit', e => { if (e.target.id !== 'yz') return; e.preventDefault(); const t = e.target.elements.c, i = +e.target.dataset.i, y = YAZILI[i];
  if (t.value.trim().length < 15) { $('#sn').innerHTML = '<p style="margin-top:12px" role="alert">Önce en az bir cümle yaz; örneğe sonra bakmak daha çok işe yarar.</p>'; return t.focus(); }
  t.readOnly = true; e.target.querySelector('button').remove(); $('#sn').innerHTML = `<div class="sn"><h3>Örnek cevap</h3><p>${y.c}</p></div><h3 style="font-size:26px;margin:20px 0 10px">Cevabında hangileri var?</h3><div class="sk">${y.o.map((o, n) => `<label class="olc"><input type="checkbox" value="${n}"><span>${o}</span></label>`).join('')}</div><div class="bt"><button class="b s" data-a="yzKaydet" data-v="${i}"><span>Puanımı kaydet</span></button></div>`; $('.sn').scrollIntoView({ block: 'nearest' }); });

const IS = {
  ses: (v, b) => soyle(b.dataset.t),
  harita, bolge, kart: (v, b) => kart(v, +(b.dataset.n || 0)), tur: bolgeTuru, ileri: soru, yazili: () => yazili(), yz: v => yazili(v),
  finalAc: () => { if (hepsi()) return finalTuru(); const b = BOLGE.find(x => !gecti(x)); $('#duyuru').textContent = 'Final için önce bütün bölgeleri kazan.'; bolge(b.id); },
  yzKaydet: v => { const y = YAZILI[v], p = document.querySelectorAll('#sn input:checked').length, ilk = S.yz[y.id] === undefined; S.yz[y.id] = p; if (ilk) { S.xp += 10; S.bilet = Math.min(5, S.bilet + 1); } yaz(); +v + 1 < YAZILI.length ? yazili(+v + 1) : yazili(); },
  kiy: v => { S.kiy = +v; yaz(); const y = scrollY; harita(); scrollTo(0, y); $(`[data-a=kiy][data-v="${v}"]`).focus({ preventScroll: true }); },
  mac: () => { if (S.bilet > 0) return macBaslat(); const b = BOLGE.find(x => !gecti(x)) || BOLGE[0]; $('#duyuru').textContent = 'Maç bileti için bir soru turu bitir.'; bolge(b.id); },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) IS[b.dataset.a]?.(b.dataset.v, b); });
document.addEventListener('keydown', e => { const n = +e.key; if (n && T && !T.bitti && !e.target.matches('input,textarea')) document.querySelectorAll('.sk button')[n - 1]?.click(); });
harita();
/* çalışma programından açıldıysa doğrudan o bölüm gelir: b-<bölge>, final, yazili */
if (TU.gorev) { const b = BOLGE.find(b => 'b-' + b.id === TU.gorev), y = YAZILI.findIndex(y => S.yz[y.id] === undefined); if (b) bolge(b.id); else if (TU.gorev === 'final') IS.finalAc(); else if (TU.gorev.startsWith('yazili')) yazili(y < 0 ? undefined : y); }

/* Günlük tekrar bankası için (araclar/banka.py) */
window.TU_BANKA = () => BOLGE.flatMap(b => b.soru.filter(q => q.g !== 0 && !q.r).map(q => {
  const x = { i: q.id, k: b.konu, q: q.s, e: q.e, x: q.x };
  return q.t === 'sec' ? { ...x, o: q.o, d: 0 } : q.t === 'dy' ? { ...x, q: 'Doğru mu, yanlış mı?<br>' + q.s, o: ['Doğru', 'Yanlış'], d: q.d ? 0 : 1, s: 1 } : q.t === 'yaz' ? { ...x, y: q.y } : null;
}).filter(Boolean));
