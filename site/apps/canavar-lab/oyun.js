/* Canavar Laboratuvarı: laboratuvar ekranı, kartlar, soru turları, yazma provası, deneme sınavı, sipariş oyunu. */
const ANAHTAR = 'canavar-lab-v1', GECER = 80, $ = s => document.querySelector(s);
/* q: soru → [doğru, yanlış, seri]; kart: okunan istasyon; bol: istasyonun en iyi yüzdesi; yz: yazma görevi → en iyi cümle sayısı; fin: denemenin en iyi puanı (30); m: canavar; sip: doğru kurulan sipariş */
let S = { q: {}, kart: {}, bol: {}, yz: {}, fin: { en: 0, ok: 0 }, sip: 0, m: { r: 'grün', g: 0, a: '', k: 0, o: '', s: '', z: 'er', ad: '' } };
try { const k = JSON.parse(localStorage.getItem(ANAHTAR)); if (k) S = { ...S, ...k, m: { ...S.m, ...k.m } }; } catch { }
const yaz = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(S)); } catch { } };
const kar = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, rast = a => a[Math.floor(Math.random() * a.length)];
const kacis = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const gecti = b => (S.bol[b.id] || 0) >= GECER, acik = a => ISTASYON.some(b => b.acar[0] === a && gecti(b)), bul = id => ISTASYON.find(x => x.id === id);

/* ---- ses: cihazda Almanca ses yoksa düğmeler gizli kalır ---- */
let SES = null;
const sesBul = () => { try { const v = speechSynthesis.getVoices().filter(x => /^de([-_]|$)/i.test(x.lang)); SES = v.find(x => x.localService) || v[0] || null; } catch { } document.documentElement.classList.toggle('sesli', !!SES); };
if ('speechSynthesis' in window) { sesBul(); speechSynthesis.addEventListener?.('voiceschanged', sesBul); }
const soyle = t => { if (!SES) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t.replace(/<br>/g, ' ').replace(/<[^>]+>/g, '')); u.voice = SES; u.lang = 'de-DE'; u.rate = .85; speechSynthesis.speak(u); };
const sesD = (t, y = 'Dinle') => `<button type="button" class="ses" data-a="ses" data-t="${kacis(t)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor"/><path d="M16 8q4 4 0 8M18.500 5q7 7 0 14" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/></svg>${y}</button>`;

/* ---- laboratuvar ---- */
const sinavGun = () => { const b = new Date(), s = (TU.meta().sinav || []).filter(x => x.d === 'Almanca').map(x => { const [y, a, g] = x.t.split('-').map(Number); return Math.round((Date.UTC(y, a - 1, g) - Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())) / 864e5); }).filter(n => n >= 0); return s.length ? Math.min(...s) : null; };
function lab() {
  const K = ISTASYON.filter(b => !gecti(b)), n = ISTASYON.length - K.length, sira = K[0], g = sinavGun();
  const plan = g === 0 ? 'Sınav bugün. Kartlara son bir kez göz at, gerisi sende.' : K.length ? (g === null ? `Her istasyon canavarına yeni bir parça kazandırır. Harfler sınav kâğıdındaki bölümlerle aynı.` : `Bugünün görevi: <b>${K.slice(0, Math.ceil(K.length / Math.max(1, g - 1))).map(b => b.ad).join(' ve ')}</b>`) : S.fin.ok ? 'Hazırsın. Her gün bir yazma provası ya da deneme yeter.' : 'Bugünün görevi: <b>Deneme sınavı</b>';
  $('#a').innerHTML = `<div class="ic"><div class="hb"><h1>Canavar Laboratuvarı</h1>${g === null ? '' : `<div class="sv">${g ? `<b>${g} gün</b>sınava` : '<b>Bugün</b>sınav'}</div>`}</div>
  <div class="lb"><div class="tup" style="--d:${8 + n * 14}%"><i></i>${canavar(S.m)}</div><div class="lbs"><div class="bln">${n ? anlat(S.m).map(c => `<span>${c}</span>`).join(' ') : `${kacis(TU.ad)}, tüpte yalnızca bir hamur var. İlk istasyonu kazan, gözleri açılsın!`}</div><div class="bls">${n ? sesD(anlat(S.m).join(' ')) : ''}<button class="kb" data-a="duzen">Canavarı düzenle</button></div></div></div>
  <p class="plan">${plan}</p><button class="b g" data-a="${sira ? 'ist' : 'deneme'}" data-v="${sira?.id || ''}">${sira ? `${sira.h}: ${sira.ad}` : S.fin.ok ? 'Denemeyi yeniden çöz' : 'Deneme sınavına gir'}</button>
  <ol class="isl">${ISTASYON.map(b => `<li><button data-a="ist" data-v="${b.id}" class="${gecti(b) ? 'ok' : ''}"><em>${b.h}</em><span><b>${b.ad}</b>${b.konu}</span><i>${S.bol[b.id] === undefined ? '' : `%${S.bol[b.id]}`}</i></button></li>`).join('')}</ol>
  <h2 class="ar">Sınava hazırlan</h2><div class="sat"><button data-a="yazma"><b>Yazma provası</b><span>Steckbrief’ten 5 cümle yaz, cümlelerin tek tek kontrol edilsin.</span><i>${Object.values(S.yz).filter(x => x >= 5).length}/${YAZMA.length}</i></button>
  <button data-a="deneme"><b>Deneme sınavı</b><span>A’dan F’ye altı bölüm, 30 puan. Gerçek sınavla aynı düzen.</span><i>${S.fin.en ? S.fin.en + '/30' : ''}</i></button>
  <button data-a="siparis"><b>Canavar siparişi</b><span>Müşterinin Almanca tarifini oku, canavarı doğru kur.</span><i>${S.sip || ''}</i></button></div></div>`;
  scrollTo(0, 0);
}
const ust = (sag = '', sol = 'Laboratuvara dön') => `<div class="ub"><button class="geri" data-a="lab">${sol}</button>${sag ? `<span>${sag}</span>` : ''}</div>`;
function ist(id) {
  const b = bul(id), y = S.bol[id];
  $('#a').innerHTML = `<div class="ic">${ust(b.de)}<div class="ib"><em>${b.h}</em><div><h1>${b.ad}</h1><p>${b.konu}</p></div></div><p>${y === undefined ? 'Önce kartlara bak, sonra soruları çöz.' : `En iyi sonucun yüzde ${y}.`}</p>
  <div class="sat"><button data-a="kart" data-v="${id}"><b>Kartlar</b><span>${b.kart.length} kısa kart.</span><i>${S.kart[id] ? 'Tamam' : ''}</i></button><button data-a="tur" data-v="${id}"><b>${b.soru.length} soru çöz</b><span>Yüzde ${GECER} ile istasyon senin olur.</span><i>${gecti(b) ? 'Kazanıldı' : ''}</i></button></div>
  <p class="odl ${gecti(b) ? 'al' : ''}">${gecti(b) ? 'Ödülün açık' : 'Ödül'}: <b>${b.acar[1]}</b></p></div>`; scrollTo(0, 0);
}
function kart(id, n = 0) {
  const b = bul(id), k = b.kart[n], son = n === b.kart.length - 1; if (son) { S.kart[id] = 1; yaz(); }
  $('#a').innerHTML = `<div class="ic">${ust(`${b.h}: ${b.ad}`)}<article class="k"><h2 tabindex="-1">${k.b}</h2>${k.ozel ? `<div id="vf"></div><div class="vk">${Object.entries(PARCA).map(([x, [a, w]]) => `<button class="${a}" data-a="parca" data-v="${x}">${a} ${w}</button>`).join('')}</div>` : k.m}${k.ses ? sesD(k.ses) : ''}</article>
  <div class="nk" role="img" aria-label="Kart ${n + 1} / ${b.kart.length}">${b.kart.map((_, i) => `<i class="${i <= n ? 'v' : ''}"></i>`).join('')}</div>
  <div class="iki"><button class="b a" data-a="kart" data-v="${id}" data-n="${n - 1}" ${n ? '' : 'disabled'}>Geri</button><button class="b" data-a="${son ? 'tur' : 'kart'}" data-v="${id}" data-n="${n + 1}">${son ? 'Soruları çöz' : 'Sonraki kart'}</button></div></div>`;
  if (k.ozel) parca('kopf', 1); scrollTo(0, 0); $('.k h2').focus({ preventScroll: true });
}
function parca(x, sessiz) { const [a, w, tr, c] = PARCA[x]; $('#vf').innerHTML = `${figur(x)}<p aria-live="polite"><b class="${a}">${a} ${w}</b>${tr}${c ? `<small>çoğulu: die ${c}</small>` : ''}</p>`; document.querySelectorAll('.vk button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === x)); if (!sessiz) soyle(`${a} ${w}`); }

/* ---- soru turu ---- */
let T = null;
const ihtiyac = q => { const x = S.q[q.id]; return (x ? (x[2] === 0 ? 6 : 1 - x[2]) : 4) + Math.random() * 2; }, zor = L => L.map(q => [q, ihtiyac(q)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
/* metin soruları metin metin gelir */
const metinSec = n => METIN.map(m => [m, Math.max(...m.soru.map((_, i) => ihtiyac(SORUM[m.id + (i + 1)])))]).sort((a, b) => b[1] - a[1]).slice(0, n).flatMap(([m]) => m.soru.map((_, i) => SORUM[m.id + (i + 1)]));
const sorular = (b, g, n) => b.id === 'lesen' ? metinSec(n) : zor(b.soru.filter(q => q.g === g)).slice(0, n);
const basla = (tip, L, b) => { T = { tip, b, L, sira: L.slice(), ilk: new Map(), puan: {}, tekrar: false }; soru(); };
const tur = id => { const b = bul(id); basla('ist', id === 'lesen' ? metinSec(METIN.length) : kar(b.soru), b); };
/* denemede her bölüm 5 puan: A ve B’de beş resimli tek soru, E’de bir metin */
const DENEME = { koerper: ['yaz', 1], schmerz: ['res', 1], satz: ['diz', 5], seinihr: ['sec', 5], lesen: ['metin', 1] };
const deneme = () => { const y = rast(YAZMA.filter(x => !x.ben)); basla('fin', [...ISTASYON.slice(0, 5).flatMap(b => sorular(b, ...DENEME[b.id])), { id: 'yz-' + y.id, t: 'brief', s: y.s, y, b: ISTASYON[5] }]); };
function soru() {
  const q = T.sira[0]; if (!q) return turSonu(); T.bitti = false; T.hata = 0;
  $('#a').innerHTML = `<div class="ic">${ust(T.tip === 'fin' ? `${q.b.h}) ${q.b.konu}` : `${q.b.h}: ${q.b.ad}`, 'Turdan çık')}<div class="cub" role="img" aria-label="${T.L.length} sorudan ${T.ilk.size} tanesi cevaplandı">${T.L.map(l => `<i class="${T.ilk.has(l.id) ? (T.ilk.get(l.id) ? 'd' : 'y') : l === q ? 's' : ''}"></i>`).join('')}</div>
  ${T.tekrar ? '<p class="nr">Bir daha dene</p>' : ''}${q.x ? `<div class="mt"><b>${q.xb}</b><p>${q.x}</p>${sesD(q.x, 'Metni dinle')}</div>` : ''}<h2 class="so" tabindex="-1">${q.s}</h2>${q.t === 'yaz' && q.f ? `<div class="rs">${figur(q.f, q.agri)}</div>` : ''}<div id="al"></div><div id="sn" aria-live="polite"></div></div>`;
  TIP[q.t]($('#al'), q); scrollTo(0, 0); $('.so').focus({ preventScroll: true });
}
function bitir(ok, not = '', puan) {
  if (T.bitti) return; T.bitti = true; const q = T.sira.shift();
  if (!T.ilk.has(q.id)) { T.ilk.set(q.id, ok); T.puan[q.b.h] = (T.puan[q.b.h] || 0) + (puan ?? (ok ? 1 : 0)); if (q.t !== 'brief') { const x = S.q[q.id] || [0, 0, 0]; S.q[q.id] = [x[0] + (ok ? 1 : 0), x[1] + (ok ? 0 : 1), ok ? x[2] + 1 : 0]; yaz(); } }
  if (!ok && T.tip === 'ist') T.sira.push(q); if (T.sira.length && T.sira.every(s => T.ilk.has(s.id))) T.tekrar = true;
  $('#sn').innerHTML = `${q.t === 'brief' ? '' : `<div class="sn ${ok ? '' : 'y'}"><h3>${ok ? ['Richtig!', 'Super!', 'Sehr gut!'][T.ilk.size % 3] : 'Olmadı'}</h3>${not}<p>${q.e}</p>${q.de ? sesD(q.de) : ''}${ok || T.tip === 'fin' ? '' : '<p class="tk">Turun sonunda bir daha gelecek.</p>'}</div>`}<div class="ilt"><button class="b g" data-a="ileri">${T.sira.length ? 'Sıradaki' : 'Bitir'}</button></div>`;
  $('[data-a=ileri]').focus({ preventScroll: true }); $('#sn').firstElementChild.scrollIntoView({ block: 'nearest' });
}
const adim = (b, ok) => { if (ok) return; T.hata++; b.classList.add('y'); setTimeout(() => b.classList.remove('y'), 500); };
const HARF = '<div class="hf" aria-label="Almanca harfler">' + [...'äöüß'].map(h => `<button type="button" data-a="harf" data-v="${h}">${h}</button>`).join('') + '</div>';
const acUml = v => sadeDe(String(v).replace(/ä/gi, 'ae').replace(/ö/gi, 'oe').replace(/ü/gi, 'ue')), duz = v => String(v).trim().replace(/\s+/g, ' ').replace(/\s*[.!?]+$/, '');
const esit = (v, y) => sadeDe(v) === sadeDe(y) || acUml(v) === acUml(y);
function dogruMu(q, v) { if (q.ic) { const k = ' ' + sadeDe(v) + ' ', u = ' ' + acUml(v) + ' '; return q.ic.some(i => k.includes(` ${sadeDe(i)} `) || u.includes(` ${acUml(i)} `)); } return q.y.some(y => esit(v, y)); }
/* doğru ama yazımı eksik: büyük harf, ä/ö/ü/ß */
function yazimNotu(q, v) { const d = duz(v); if (q.ic) { const de = duz(q.de); const ana = q.ic.find(i => esit(i, v)); if (!ana) return sadeDe(v) === sadeDe(de) && d !== de ? `<p>Yazımına dikkat: <b>${de}.</b></p>` : ''; const k = de.split(' ').find(w => sadeDe(w) === sadeDe(ana)); return (k && d !== k ? `<p>Yazımına dikkat: <b>${k}</b></p>` : '') + `<p>Sınavda tam cümle yaz: <b>${q.de}</b></p>`; }
  const y = q.y.find(y => d === y) ? '' : q.y.find(y => esit(v, y)); return (y ? `<p>Yazımına dikkat: <b>${y}</b></p>` : '') + (q.tam && !/ /.test(d) ? '<p>Sınavda tam cümle yazman daha güvenli.</p>' : ''); }
const TIP = {
  sec(k, q) {
    const d = q.d || 0, L = q.sabit ? q.o.map((_, i) => i) : kar(q.o.map((_, i) => i));
    k.innerHTML = `<div class="sk ${q.res ? 'rk' : q.o.every(o => o.length < 15) ? 'ik' : ''} ${q.o.length === 3 ? 'uc' : ''}">${L.map((i, n) => `<button data-i="${i}" ${q.res ? `aria-label="Resim ${n + 1}"` : ''} class="${q.g === 'art' ? q.o[i] : ''}">${q.res ? figur(q.o[i]) : q.o[i]}</button>`).join('')}</div>`;
    k.onclick = e => { const b = e.target.closest('button'); if (!b || T.bitti) return; k.querySelectorAll('button').forEach(x => { x.disabled = true; if (+x.dataset.i === d) x.classList.add('d'); else if (x === b) x.classList.add('y'); }); bitir(+b.dataset.i === d); };
  },
  yaz(k, q) {
    k.innerHTML = `<form autocomplete="off"><label><span class="gizli">Cevabın</span><input type="text" name="c" lang="de" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Almanca yaz"></label>${HARF}<button class="b">Kontrol et</button></form>`;
    k.firstChild.onsubmit = e => { e.preventDefault(); const c = e.target.elements.c, v = c.value; if (!sadeDe(v) || T.bitti) return; const ok = dogruMu(q, v); c.disabled = true; e.target.querySelector('.hf').remove(); e.target.querySelector('.b').remove(); bitir(ok, ok ? yazimNotu(q, v) : `<p>Doğrusu: <b>${q.ic || q.tam ? q.de : q.y[0]}</b></p>`); };
  },
  es(k, q) {
    const sol = kar(q.c.map((_, i) => i)), sag = kar(q.c.map((_, i) => i)); let sc = null, n = 0;
    k.innerHTML = `<div class="es"><div class="prc">${sol.map(i => `<button data-l="${i}" aria-pressed="false">${q.c[i][0]}</button>`).join('')}</div><div class="prc">${sag.map(i => `<button data-r="${i}">${q.c[i][1]}</button>`).join('')}</div></div>`;
    k.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.dataset.l) { sc?.setAttribute('aria-pressed', 'false'); sc = b; b.setAttribute('aria-pressed', 'true'); return; }
      if (!sc) { $('#duyuru').textContent = 'Önce soldan birini seç.'; return k.querySelector('[data-l]:not(:disabled)').focus(); }
      const ok = sc.dataset.l === b.dataset.r; adim(b, ok); if (!ok) return; for (const x of [sc, b]) { x.disabled = true; x.classList.add('d'); } sc.setAttribute('aria-pressed', 'false'); sc = null; if (++n === q.c.length) bitir(T.hata < 2); };
  },
  ayir(k, q) {
    const L = kar(q.l); let n = 0; const goster = () => { k.querySelector('.kt').textContent = L[n][0]; };
    k.innerHTML = `<p class="kt" aria-live="polite"></p><div class="kutu">${q.k.map((x, i) => `<button class="${x}" data-i="${i}">${x}</button>`).join('')}</div>`; goster();
    k.onclick = e => { const b = e.target.closest('button'); if (!b || T.bitti) return; const ok = +b.dataset.i === L[n][1]; adim(b, ok); if (!ok) return; if (++n === L.length) { k.innerHTML = `<div class="kutu">${q.k.map((x, i) => `<p class="${x}">${q.l.filter(l => l[1] === i).map(l => `${x} ${l[0]}`).join('<br>')}</p>`).join('')}</div>`; bitir(T.hata < 2); } else goster(); };
  },
  diz(k, q) {
    let S2 = []; const D = q.l.join(' '); let H; do H = kar(q.l.map((_, i) => i)); while (H.map(i => q.l[i]).join(' ') === D);
    k.innerHTML = `<div class="dzs" aria-live="polite"></div><div class="dzh"></div><p class="ip">${q.n === '?' ? 'Soru kelimesiyle başla.' : 'Cümleye kimden ya da neden söz ediliyorsa onunla başla.'}</p><button class="b" data-k="1">Kontrol et</button>`;
    const ciz = () => { k.querySelector('.dzs').innerHTML = S2.map((i, n) => `<button data-g="${i}">${n ? q.l[i] : bas(q.l[i])}</button>`).join('') + (S2.length === H.length ? `<b>${q.n}</b>` : ''); k.querySelector('.dzh').innerHTML = H.map(i => `<button data-s="${i}" ${S2.includes(i) ? 'disabled' : ''}>${q.l[i]}</button>`).join(''); k.querySelector('[data-k]').disabled = S2.length < H.length; }; ciz();
    k.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled || T.bitti) return; if (b.dataset.s) { S2.push(+b.dataset.s); ciz(); (k.querySelector('.dzh button:not(:disabled)') || k.querySelector('[data-k]')).focus({ preventScroll: true }); } else if (b.dataset.g) { S2 = S2.filter(i => i !== +b.dataset.g); ciz(); }
      else { const c = S2.map(i => q.l[i]).join(' '), ok = c === D || q.alt.includes(c); k.querySelector('.dzs').classList.add(ok ? 'd' : 'y'); k.querySelector('.dzh').remove(); k.querySelector('.ip').remove(); b.remove(); bitir(ok); } };
  },
  cok(k, q) {
    let uyar = false; k.innerHTML = `<form autocomplete="off"><ol class="ck">${q.r.map((x, i) => `<li class="${x.f ? 'rm' : ''}">${x.f ? figur(x.f, x.agri) : `<span>${x.s}</span>`}<div><input type="text" name="c" lang="de" aria-label="${x.f ? 'Resim' : 'Satır'} ${i + 1}" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="${i < q.r.length - 1 ? 'next' : 'done'}" placeholder="Almanca yaz"><small></small></div></li>`).join('')}</ol>${HARF}<p class="eks" role="alert"></p><button class="b">Kontrol et</button></form>`;
    const f = k.firstChild, I = [...f.querySelectorAll('input')]; f.addEventListener('focusin', e => { if (e.target.name === 'c') f.sonKutu = e.target; });
    f.addEventListener('keydown', e => { const i = I.indexOf(e.target); if (e.key === 'Enter' && i >= 0 && i < I.length - 1) { e.preventDefault(); I[i + 1].focus(); } });
    f.onsubmit = e => { e.preventDefault(); if (T.bitti) return; const bos = I.find(x => !sadeDe(x.value)); if (bos && !uyar) { uyar = true; f.querySelector('.eks').textContent = 'Boş kalan var. Bilmiyorsan yeniden “Kontrol et”e bas.'; return bos.focus(); }
      let n = 0; I.forEach((x, i) => { const s = q.r[i], ok = !!sadeDe(x.value) && dogruMu(s, x.value), li = x.closest('li'); n += ok; x.disabled = true; li.classList.add(ok ? 'd' : 'y'); li.querySelector('small').innerHTML = ok ? yazimNotu(s, x.value).replace(/<\/?p>/g, ' ') : `Doğrusu: <b>${s.de}</b>`; });
      f.querySelector('.hf').remove(); f.querySelector('.eks').remove(); f.querySelector('.b').remove(); bitir(n >= I.length - 1, `<p><b>${n}/${I.length}</b> doğru.</p>`, T.tip === 'fin' ? n : undefined); };
  },
  brief(k, q) { k.innerHTML = yazmaForm(q.y); k.querySelector('form').onsubmit = e => { e.preventDefault(); const n = yazmaBak(q.y, e.target); if (n === null) return; bitir(n >= 4, '', n); }; },
};
function turSonu() {
  const d = [...T.ilk.values()].filter(Boolean).length, n = T.L.length, b = T.b, fin = T.tip === 'fin', Y = T.L.filter(q => !T.ilk.get(q.id) && q.t !== 'brief'), top = Object.values(T.puan).reduce((a, c) => a + c, 0); let kaz, ilk = false;
  if (fin) { kaz = top >= 24; S.fin = { en: Math.max(S.fin.en, top), ok: S.fin.ok || (kaz ? 1 : 0) }; }
  else { const y = Math.round(d / n * 100); kaz = y >= GECER; ilk = kaz && !gecti(b); S.bol[b.id] = Math.max(S.bol[b.id] || 0, y);
    if (ilk) Object.assign(S.m, { goz: { g: 2 }, agiz: { a: 'groß' }, kol: { k: 2 }, kulak: { o: 'groß' }, sac: { s: 'rot' }, ad: { ad: 'Zottel' } }[b.acar[0]]); }
  yaz();
  const bolum = fin ? ISTASYON.map(s => { const p = T.puan[s.h] || 0; return `<li><em>${s.h}</em><span>${s.konu}</span><b class="${p < 4 ? 'az' : ''}">${p}/5</b></li>`; }).join('') : '';
  $('#a').innerHTML = `<div class="ic snc"><div class="tup" style="--d:${kaz ? 100 : 35}%"><i></i>${canavar(S.m)}</div><h1>${fin ? `${top} / 30` : ilk ? 'Yeni parça!' : kaz ? 'Sehr gut!' : 'Az kaldı'}</h1><p class="plan">${fin ? (kaz ? 'Bu puanla sınava hazırsın.' : 'Hazır olmak için 24 puan hedefle. Düşük kalan bölüme dönüp bir tur çöz.') : `${n} sorunun ${d} tanesini ilk denemede bildin. ${kaz ? (ilk ? `<b>${b.acar[1]}.</b>` : '') : `İstasyon için yüzde ${GECER} gerekiyor.`}`}</p>${bolum ? `<ul class="bol">${bolum}</ul>` : ''}
  <div class="bt">${ilk ? `<button class="b${TU.gorev ? ' a' : ''}" data-a="duzen">Canavarı düzenle</button>` : ''}${kaz ? `${TU.gorev ? `<a class="b" href="${TU.kok}">Programa dön</a>` : ''}<button class="b ${ilk || TU.gorev ? 'a' : ''}" data-a="lab">Laboratuvara dön</button>` : `<button class="b" data-a="${fin ? 'deneme' : 'tur'}" data-v="${b?.id || ''}">Yeniden dene</button>${fin ? '' : `<button class="b a" data-a="kart" data-v="${b.id}">Kartlara bak</button>`}<button class="b a" data-a="lab">Laboratuvara dön</button>`}</div>
  ${Y.length ? `<h2 class="ar">Bunlara yeniden bak</h2><ul class="yl">${Y.map(q => `<li>${q.f ? figur(q.f, q.agri) : ''}<div>${q.f ? '' : q.s}<small>${q.e}</small></div></li>`).join('')}</ul>` : ''}</div>`;
  T = null; scrollTo(0, 0);
}

/* ---- yazma provası ---- */
const yazmaForm = y => `${y.tab ? `<table class="stb">${y.tab.map(r => `<tr><th>${r[0]}</th><td>${r[1]}</td></tr>`).join('')}</table>` : `<p class="ipc">Şunlardan söz et: ${y.k.map(k => k[0].toLocaleLowerCase('tr')).join(', ')}.</p>`}<form><label><span class="gizli">Yazın</span><textarea name="c" lang="de" autocapitalize="sentences" autocorrect="off" spellcheck="false">${y.bas}</textarea></label>${HARF}<button class="b">Cümlelerimi kontrol et</button></form><div id="yb" aria-live="polite"></div>`;
function yazmaBak(y, f) {
  const t = f.elements.c, s = sadeDe(t.value), a = sadeDe(y.bas), D = y.k.map(k => new RegExp(`\\b(${k[1]})\\b`).test(s));
  if (s.length < a.length + 12) { $('#yb').innerHTML = '<p role="alert">Önce birkaç cümle yaz; örneklere sonra bakmak daha çok işe yarar.</p>'; t.focus(); return null; }
  const n = D.filter(Boolean).length, uy = [];
  if (y.z && !new RegExp(y.z === 'e' ? '\\ber\\b' : '\\bsie\\b').test(s)) uy.push(y.z === 'e' ? 'Bu bir erkek: cümlelere <b>Er</b> ile başla.' : 'Bu bir kız: cümlelere <b>Sie</b> ile başla.');
  if (y.z && /\bich (bin|habe|komme|wohne|spreche|heisse)\b/.test(s)) uy.push('Başkasını tanıtıyorsun: <b>ich</b> yerine <b>er</b> ya da <b>sie</b> kullan.');
  if (/\b(haare|augen|bruder|schwester|jahre|deutsch|familie|tennis|musik)\b/.test(t.value)) uy.push('İsimler büyük harfle başlar: <b>Haare, Augen, Bruder, Jahre</b>.');
  t.readOnly = true; f.querySelector('.hf').remove(); f.querySelector('.b').remove();
  $('#yb').innerHTML = `<div class="sn ${n >= 5 ? '' : 'y'}"><h3>${Math.min(n, 99)} doğru bilgi</h3><p>${n >= 5 ? 'Beş cümle hedefini tutturdun.' : 'Sınav 5 cümle istiyor. Eksiklerin örnekleri aşağıda.'} Kontrol yalnızca kalıplara bakar; farklı kurduğun doğru bir cümleyi kaçırabilir.</p></div>${uy.length ? `<ul class="uy">${uy.map(u => `<li>${u}</li>`).join('')}</ul>` : ''}<ul class="kl">${y.k.map((k, i) => `<li class="${D[i] ? 'd' : ''}"><b>${k[0]}</b><span>${D[i] ? 'Var, doğru' : `Örnek: ${k[2]}`}</span></li>`).join('')}</ul>${sesD(y.bas.replace(/ (Er|Sie) ist $/, ' ') + y.k.map(k => k[2]).join(' '), 'Örneği dinle')}`;
  const id = y.id; S.yz[id] = Math.max(S.yz[id] || 0, n); yaz(); return Math.min(5, n);
}
function yazma(i) {
  if (i === undefined) { $('#a').innerHTML = `<div class="ic">${ust('Schreiben')}<h1 class="bb">Yazma provası</h1><p>Sınavın F bölümü: karttaki bilgilerden cümle kur. Elle deftere yazıp sonra buraya geçirirsen daha da iyi.</p><div class="sat">${YAZMA.map((y, n) => `<button data-a="yaz1" data-v="${n}"><b>${y.ad}</b><span>${y.s}</span><i>${S.yz[y.id] === undefined ? '' : S.yz[y.id] >= 5 ? 'Tamam' : `${S.yz[y.id]}/5`}</i></button>`).join('')}</div></div>`; return scrollTo(0, 0); }
  const y = YAZMA[i]; $('#a').innerHTML = `<div class="ic">${ust(y.ad)}<h2 class="so" tabindex="-1">${y.s}</h2><div id="al">${yazmaForm(y)}</div></div>`; scrollTo(0, 0);
  $('#al form').onsubmit = e => { e.preventDefault(); if (yazmaBak(y, e.target) === null) return; $('#al').insertAdjacentHTML('beforeend', `<div class="bt"><button class="b" data-a="yaz1" data-v="${i}">Bir daha yaz</button><button class="b a" data-a="yazma">Öbür görevler</button></div>`); $('#yb').scrollIntoView({ block: 'nearest' }); };
}

/* ---- canavar düzenleme ve sipariş ---- */
const ALAN = [['r', 'Renk', Object.keys(RENK)], ['g', 'Göz', [1, 2, 3, 4], 'goz'], ['a', 'Ağız', ['klein', 'groß'], 'agiz'], ['k', 'Kol', [2, 4], 'kol'], ['o', 'Kulak', ['klein', 'groß'], 'kulak'], ['s', 'Saç', Object.keys(SACR), 'sac']];
/* seçeneklerde Almanca yazmaz: renk kutusu, sayı ya da büyük/küçük işareti; siparişte okuduğunu anlaması gerekir */
const TRAD = { grün: 'yeşil', blau: 'mavi', rot: 'kırmızı', gelb: 'sarı', lila: 'mor', orange: 'turuncu', schwarz: 'siyah', klein: 'küçük', groß: 'büyük' };
const secici = (m, acikMi) => ALAN.map(([f, ad, L, kl]) => acikMi(kl) ? `<fieldset><legend>${ad}</legend>${L.map(v => `<button type="button" data-f="${f}" data-d="${v}" aria-pressed="${m[f] == v}" ${f === 'r' || f === 's' ? `class="rn" style="--c:${(f === 'r' ? RENK : SACR)[v]}" aria-label="${TRAD[v]}"` : ''}>${f === 'r' || f === 's' ? '' : TRAD[v] || v}</button>`).join('')}</fieldset>` : `<p class="kl2">${ad}: <b>${ISTASYON.find(b => b.acar[0] === kl).ad}</b> istasyonunda kazanılır.</p>`).join('');
function duzen() {
  const m = S.m, adA = acik('ad');
  $('#a').innerHTML = `<div class="ic">${ust('Mein Monster')}<div class="dz2"><div><div class="tup" style="--d:60%"><i></i><span id="cz">${canavar(m)}</span></div><div class="bln" id="an"></div><div id="as"></div></div><div class="sec2">${secici(m, kl => !kl || acik(kl))}${adA ? `<fieldset><legend>Ad ve cinsiyet</legend><label class="gizli" for="cad">Canavarın adı</label><input id="cad" maxlength="14" value="${kacis(m.ad)}"><button type="button" data-f="z" data-d="er" aria-pressed="${m.z === 'er'}">er</button><button type="button" data-f="z" data-d="sie" aria-pressed="${m.z === 'sie'}">sie</button></fieldset>` : `<p class="kl2">Ad: <b>${ISTASYON[5].ad}</b> istasyonunda kazanılır.</p>`}</div></div></div>`;
  const g = () => { $('#cz').innerHTML = canavar({ ...m, ad: kacis(m.ad) }); $('#an').innerHTML = anlat(m).map(c => `<span>${kacis(c)}</span>`).join(' '); $('#as').innerHTML = sesD(anlat(m).join(' ')); yaz(); }; g();
  $('.sec2').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; const f = b.dataset.f, v = b.dataset.d; m[f] = f === 'g' || f === 'k' ? +v : v; $('.sec2').querySelectorAll(`[data-f=${f}]`).forEach(x => x.setAttribute('aria-pressed', x === b)); g(); };
  if (adA) $('#cad').oninput = e => { m.ad = e.target.value.trim(); g(); }; scrollTo(0, 0);
}
let SP = null;
const sipYeni = () => { const z = rast(['er', 'sie']); return { r: rast(Object.keys(RENK)), g: rast([1, 2, 3, 4]), a: rast(['klein', 'groß']), k: rast([2, 4]), o: rast(['klein', 'groß']), s: rast(Object.keys(SACR)), z, ad: rast(z === 'er' ? ['Zack', 'Rumpel', 'Knurr', 'Bolle'] : ['Zilla', 'Mumpa', 'Flocke', 'Trixi']) }; };
function siparis(devam) {
  if (!devam) SP = { n: 1, d: 0 }; const h = SP.h = sipYeni(), m = SP.m = { r: 'lila', g: 0, a: '', k: 0, o: '', s: '', z: h.z, ad: h.ad }, C = anlat(h); if (h.r === 'lila') m.r = 'orange';
  $('#a').innerHTML = `<div class="ic">${ust(`Sipariş ${SP.n} / 3`)}<h1 class="bb">${h.ad} siparişi</h1><div class="mt" id="sp"><p>${C.map((c, i) => `<span data-c="${i}">${c}</span>`).join(' ')}</p>${sesD(C.join(' '))}</div><div id="sn" aria-live="polite"></div><div class="dz2"><div><div class="tup kc" style="--d:45%"><i></i><span id="cz">${canavar(m)}</span></div></div><div class="sec2">${secici(m, () => true)}<button class="b g" id="tes">Teslim et</button><p id="eks" role="alert"></p></div></div></div>`;
  $('.sec2').onclick = e => { const b = e.target.closest('[data-f]'); if (!b || b.disabled) return; const f = b.dataset.f, v = b.dataset.d; m[f] = f === 'g' || f === 'k' ? +v : v; $('.sec2').querySelectorAll(`[data-f=${f}]`).forEach(x => x.setAttribute('aria-pressed', x === b)); $('#cz').innerHTML = canavar(m); };
  $('#tes').onclick = () => { const bos = ALAN.find(([f]) => !m[f]); if (bos) { $('#eks').textContent = `${bos[1]} seçmedin.`; return; }
    const Y = ALAN.filter(([f]) => m[f] !== h[f]), ok = !Y.length, hangi = { r: 1, g: 2, k: 2, s: 3, a: 4, o: 5 }; if (ok) { SP.d++; S.sip++; yaz(); }
    Y.forEach(([f]) => $(`[data-c="${hangi[f]}"]`).classList.add('yn')); $('.sec2').querySelectorAll('button').forEach(b => { b.disabled = true; }); $('#tes').remove(); $('#eks').remove(); if (!ok) $('#cz').innerHTML = canavar(h);
    $('#sn').innerHTML = `<div class="sn ${ok ? '' : 'y'}"><h3>${ok ? 'Danke! Perfekt!' : 'Müşteri şaşırdı'}</h3><p>${ok ? 'Canavar tam istendiği gibi.' : `Karışan: ${Y.map(y => y[1].toLowerCase()).join(', ')}. İşaretli cümleleri yeniden oku; tüpte doğrusu duruyor.`}</p><button class="b g" id="dv">${SP.n < 3 ? 'Sıradaki sipariş' : `Bitir (${SP.d}/3 doğru)`}</button></div>`; $('#sp').classList.add('bt2');
    $('#dv').onclick = () => { if (SP.n < 3) { SP.n++; siparis(true); } else lab(); }; $('#dv').focus({ preventScroll: true }); scrollTo(0, 0); };
  scrollTo(0, 0);
}

const IS = { lab, ist, kart: (v, b) => kart(v, +(b.dataset.n || 0)), parca: v => parca(v), tur, ileri: () => soru(), deneme, yazma: () => yazma(), yaz1: v => yazma(v), duzen, siparis: () => siparis(), ses: (v, b) => soyle(b.dataset.t),
  harf: (v, b) => { const f = b.closest('form'), c = f.contains(document.activeElement) && document.activeElement.name === 'c' ? document.activeElement : f.sonKutu || f.querySelector('[name=c]'), s = c.selectionStart ?? c.value.length; c.setRangeText(v, s, c.selectionEnd ?? s, 'end'); c.focus(); } };
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; if (b.dataset.a === 'lab') { T = null; try { speechSynthesis.cancel(); } catch { } } IS[b.dataset.a]?.(b.dataset.v, b); });
/* harf düğmesi kutunun odağını almasın, telefonda klavye açık kalsın */
document.addEventListener('mousedown', e => { if (e.target.closest('[data-a=harf]')) e.preventDefault(); });
document.addEventListener('keydown', e => { const n = +e.key; if (n && T && !T.bitti && !e.target.matches('input,textarea')) document.querySelectorAll('.sk button')[n - 1]?.click(); });
lab();
/* çalışma programından açıldıysa doğrudan o bölüm gelir */
if (TU.gorev) { const b = ISTASYON.find(b => 'b-' + b.id === TU.gorev); if (b) ist(b.id); else if (TU.gorev === 'final') deneme(); else if (TU.gorev === 'yazili') yazma(); }
