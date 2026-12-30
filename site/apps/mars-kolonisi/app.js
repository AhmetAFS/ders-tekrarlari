/* Görev: Mars Kolonisi — uygulama mantığı */
{
const $ = s => document.querySelector(s);
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const { STRUCTS, CHOICES, MATS, STEPS, PHASES, FORM, RANKS, BADGES, FACTS, BOARD } = MK;
const SBY = Object.fromEntries(STRUCTS.map(s => [s.id, s]));
const KEY = 'marsKoloni.v1';

/* ---------- Durum ---------- */
const fresh = () => ({ v: 1, done: {}, ans: {}, dims: {}, mats: {}, extra: [], form: {}, rep: {}, scale: 100, build: false, labels: true, astro: true, tab: 'gorev', open: 's1', badges: {}, updatedAt: 0 });
let S = fresh();
function loadLocal() { try { const t = localStorage.getItem(KEY); if (t) return Object.assign(fresh(), JSON.parse(t)); } catch (e) { } return null; }
function save() {
  S.updatedAt = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { }
}

/* ---------- Hesaplar ---------- */
const nameOf = id => {
  if (id === 'gizem') return (S.ans.gizemAd || '').trim();
  if (id === 'kutu') return (S.ans.kutuAd || '').trim() || 'Daireli kutu';
  if (id === 'santral') { const c = CHOICES.enerji.find(x => x.v === S.ans.enerji); return 'Enerji Santrali' + (c && c.v !== 'baska' ? ' (' + c.t.split(' ')[0].toLowerCase() + ')' : ''); }
  return SBY[id].name;
};
const chosen = x => { const s = typeof x === 'string' ? SBY[x] : x; if (!s.add) return true; return (S.ans[s.add] || []).includes(s.id); };
const dimsOf = s => { const d = {}; (s.dims || []).forEach(x => d[x.k] = +((S.dims[s.id] || {})[x.k]) || x.v); return d; };
function fp(s) {
  if (!s.fp) return null; const d = dimsOf(s), [x, z] = s.pos;
  if (s.fp === 'c') return { c: 1, x, z, r: d.cap / 2 };
  return { x0: x - d.w / 2, x1: x + d.w / 2, z0: z - d.d / 2, z1: z + d.d / 2 };
}
function fitCheck() {
  const out = [], list = STRUCTS.filter(chosen).map(s => [s, fp(s)]).filter(a => a[1]);
  const hw = BOARD.w / 2, hd = BOARD.d / 2;
  for (const [s, f] of list) {
    const ok = f.c ? (f.x - f.r >= -hw && f.x + f.r <= hw && f.z - f.r >= -hd && f.z + f.r <= hd) : (f.x0 >= -hw && f.x1 <= hw && f.z0 >= -hd && f.z1 <= hd);
    if (!ok) out.push((nameOf(s.id) || 'Sağdaki yapı') + ' tabanın dışına taşıyor.');
  }
  const link = { 'boru|santral': 1, 'boru|gizem': 1, 'gizem|boru': 1, 'santral|boru': 1 };
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const [a, fa] = list[i], [b, fb] = list[j];
    if (link[a.id + '|' + b.id]) continue;
    if (overlap(fa, fb)) out.push((nameOf(a.id) || 'Sağdaki yapı') + ' ile ' + (nameOf(b.id) || 'sağdaki yapı') + ' üst üste biniyor.');
  }
  return out;
}
function overlap(a, b) {
  const m = 0.3;
  if (a.c && b.c) return Math.hypot(a.x - b.x, a.z - b.z) < a.r + b.r + m;
  if (!a.c && !b.c) return a.x0 < b.x1 + m && b.x0 < a.x1 + m && a.z0 < b.z1 + m && b.z0 < a.z1 + m;
  const c = a.c ? a : b, r = a.c ? b : a;
  const px = Math.max(r.x0, Math.min(c.x, r.x1)), pz = Math.max(r.z0, Math.min(c.z, r.z1));
  return Math.hypot(c.x - px, c.z - pz) < c.r + m;
}
const matRows = () => MATS.map(m => Object.assign({}, m, S.mats[m.id] || {})).concat(S.extra);
const budget = () => matRows().reduce((t, m) => t + (+m.u || 0) * (+m.q || 0), 0);
const fmt = n => (Math.round(n * 100) / 100).toLocaleString('tr-TR') + ' TL';
function xp() {
  let x = Object.keys(S.done).filter(k => S.done[k]).length * 10;
  STEPS.forEach(st => (st.asks || []).forEach(a => { const v = S.ans[a.k]; if (v && (Array.isArray(v) ? v.length : String(v).trim())) x += 5; }));
  return x;
}
const rankOf = x => RANKS.filter(r => x >= r[0]).pop()[1];
const nextRank = x => (RANKS.find(r => r[0] > x) || [x, ''])[0];

function formAuto() {
  const surd = (S.ans.surd || []).length, ilet = (S.ans.iletisim || []).length, fit = fitCheck();
  const geri = matRows().filter(m => m.geri).length, tot = matRows().length;
  return {
    f1: [true, 'Radyasyon kalkanıyla kaplı kubbeler.'],
    f2: [STRUCTS.filter(s => s.drawn && s.fp && chosen(s)).length >= 3, 'Yaşam kubbesi, enerji santrali, sağdaki yapı ve daha fazlası.'],
    f3: [surd > 0, surd ? 'Seçtiğin: ' + S.ans.surd.map(nameOf).join(', ') + '.' : 'Henüz seçmedin (4. adım).'],
    f4: [budget() > 0 && !!S.done.s7, 'Toplam: ' + fmt(budget()) + (S.done.s7 ? '.' : '. Malzeme adımını bitirince hazır olur.')],
    f5: [true, 'Güneş paneli yenilenebilir enerji üretir.' + (S.ans.enerji === 'ruzgar' ? ' Santralin rüzgârla çalışıyor.' : '')],
    f6: [!!S.done.s3, 'Kapalı kubbeler (basınç ve oksijen), kalkan (radyasyon), soğutma borusu. Toz için panel temizliğini de düşün.'],
    f7: [ilet > 0, ilet ? 'Seçtiğin: ' + S.ans.iletisim.map(nameOf).join(', ') + '.' : 'Henüz seçmedin (5. adım).'],
    f8: [geri >= tot / 2, geri + ' / ' + tot + ' malzeme geri dönüştürülebilir ya da evden.'],
    f9: [fit.length === 0, fit.length ? fit[0] : 'Bütün yapılar 45 × 30 cm tabana sığıyor.']
  };
}

/* ---------- 3B ---------- */
let K = null;
function show3d() {
  const cur = STEPS.find(s => s.id === S.open);
  const show = {};
  STRUCTS.forEach(s => { show[s.id] = chosen(s) && (!S.build || S.done[s.build] || (cur && (cur.focus === s.id || (cur.id === s.build)))); });
  const names = {}; STRUCTS.forEach(s => names[s.id] = nameOf(s.id));
  const focus = picked && show[picked] ? picked : (S.tab === 'gorev' && cur && cur.focus && show[cur.focus] ? cur.focus : null);
  if (K) K.apply({ show, dims: S.dims, names, focus, astro: S.astro, labels: S.labels });
}
let picked = null;
function pick(id) {
  picked = id; show3d(); infoCard(id);
}
function infoCard(id) {
  let el = $('#info'); if (el) el.remove();
  if (!id) return;
  const s = SBY[id], d = dimsOf(s);
  el = document.createElement('div'); el.className = 'info'; el.id = 'info';
  const nm = nameOf(id) || 'Bu yapının adını sen koyacaksın';
  const size = (s.dims || []).map(x => `${x.l}: ${String(d[x.k]).replace('.', ',')} cm`).join(' · ');
  el.innerHTML = `<button class="x" aria-label="Kapat">×</button><h3>${esc(nm)}</h3>
    ${s.drawn ? '' : '<p class="muted">Senin seçtiğin ekleme</p>'}
    <p>${esc(s.what)}</p><p><b>Neden önemli?</b> ${esc(s.why)}</p>${size ? `<p class="muted">${esc(size)}</p>` : ''}`;
  el.querySelector('.x').onclick = () => { picked = null; el.remove(); show3d(); };
  $('#view').appendChild(el);
}
function tools() {
  const t = $('#tools');
  t.innerHTML = `<button type="button" id="tBuild" aria-pressed="${S.build}">${S.build ? 'Yapım modu' : 'Tüm koloni'}</button>
    <button type="button" id="tLbl" aria-pressed="${S.labels}">Etiketler</button>
    <button type="button" id="tAst" aria-pressed="${S.astro}">Astronot</button>
    <button type="button" id="tHome">Başa dön</button>`;
  $('#tBuild').onclick = () => { S.build = !S.build; save(); tools(); show3d(); toast(S.build ? 'Yapım modu: yalnızca yaptığın parçalar görünür.' : 'Kolonin tamamı görünüyor.'); };
  $('#tLbl').onclick = () => { S.labels = !S.labels; save(); tools(); show3d(); };
  $('#tAst').onclick = () => { S.astro = !S.astro; save(); tools(); show3d(); if (S.astro) toast('Astronot 1,8 cm: ölçek 1:100’de 1,8 metre.'); };
  $('#tHome').onclick = () => { picked = null; const i = $('#info'); if (i) i.remove(); K && K.home(); show3d(); };
}
function load(src) { return new Promise((ok, no) => { const e = document.createElement('script'); e.src = src; e.onload = ok; e.onerror = no; document.head.appendChild(e); }); }
async function boot3d() {
  try {
    if (!window.THREE) await load('https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js');
    if (!THREE.OrbitControls) await load('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js');
    await load('model.js');
    K = window.Koloni3D($('#view'), pick);
    $('#loading').remove();
    show3d();
  } catch (e) {
    try { console.error(e); } catch (x) { }
    let l = $('#loading'); if (!l) { l = document.createElement('div'); l.className = 'loading'; l.id = 'loading'; $('#view').appendChild(l); }
    l.textContent = '3B model yüklenemedi. İnternet bağlantını kontrol edip sayfayı yenile. Adımlar aşağıda çalışmaya devam ediyor.';
  }
}

/* ---------- Görünümler ---------- */
const TABS = [['gorev', 'Görevler'], ['olcu', 'Ölçüler'], ['malzeme', 'Malzeme'], ['kontrol', 'Kontrol']];
function tabs() {
  $('#tabs').innerHTML = TABS.map(([k, t]) => `<button role="tab" type="button" data-t="${k}" aria-selected="${S.tab === k}">${t}</button>`).join('');
  $('#tabs').querySelectorAll('button').forEach(b => b.onclick = () => go(b.dataset.t));
}
function go(t, opts) { S.tab = t; save(); tabs(); render(); show3d(); if (!(opts && opts.stay)) $('#tabs').scrollIntoView({ block: 'start', behavior: 'smooth' }); }
function head() {
  const x = xp(), nr = nextRank(x), cr = RANKS.filter(r => x >= r[0]).pop()[0];
  $('#rank').querySelector('b').textContent = rankOf(x);
  $('#xpt').textContent = x + ' XP' + (nr > x ? ' · sonraki rütbe ' + nr : '');
  $('#xpb').style.width = (nr > x ? ((x - cr) / (nr - cr)) * 100 : 100) + '%';
  const got = [];
  BADGES.forEach(b => { if (b.test(S) && !S.badges[b.id]) { S.badges[b.id] = 1; got.push(b.t); } });
  if (got.length) { save(); toast('Yeni rozet: ' + got.join(', ')); }
}
const MASCOT = `<svg width="54" height="54" viewBox="0 0 54 54" aria-hidden="true"><circle cx="27" cy="27" r="25" fill="#fffaf4" stroke="#2b140c" stroke-width="3"/><rect x="12" y="16" width="30" height="20" rx="10" fill="#1fb5c9" stroke="#2b140c" stroke-width="3"/><circle cx="21" cy="25" r="3" fill="#fff"/><path d="M33 31q-4 3-8 0" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/><rect x="23" y="2" width="8" height="6" rx="2" fill="#c2441d" stroke="#2b140c" stroke-width="2"/></svg>`;
const BADGE_SVG = got => `<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="12" fill="${got ? '#c2441d' : '#b9a393'}"/><path d="M13 5l2.4 5 5.4.6-4 3.7 1.1 5.3L13 17l-4.9 2.6 1.1-5.3-4-3.7 5.4-.6z" fill="#fff"/></svg>`;

function nextStep() { return STEPS.find(s => !S.done[s.id]); }
function renderGorev() {
  const nx = nextStep();
  let h = `<div class="card mascot">${MASCOT}<div class="say"><b>Görev Kontrol’den ${TU.ek('e')}:</b> ${nx ? `Sıradaki görevin <b>${esc(nx.t)}</b>. Bitirince "Tamamladım" düğmesine bas.` : 'Bütün görevler tamam. Harika bir koloni kurdun!'}
    <div class="badges">${BADGES.map(b => `<span class="bdg ${S.badges[b.id] ? 'got' : ''}" title="${esc(b.d)}">${BADGE_SVG(S.badges[b.id])}${esc(b.t)}</span>`).join('')}</div></div></div>`;
  for (const ph of ['d', 'b', 'r']) {
    const list = STEPS.filter(s => s.ph === ph), dn = list.filter(s => S.done[s.id]).length;
    h += `<div class="phase"><h2>${PHASES[ph]}</h2><div class="bar"><i style="width:${dn / list.length * 100}%"></i></div><small>${dn}/${list.length}</small></div>`;
    if (ph === 'b') h += `<p class="muted">Yapıma öğretmenin tasarımı onayladıktan sonra başla.</p>`;
    list.forEach(st => {
      const i = STEPS.indexOf(st) + 1, open = S.open === st.id;
      h += `<div class="step ${S.done[st.id] ? 'ok' : ''} ${nx && nx.id === st.id ? 'cur' : ''}" id="st-${st.id}">
        <button type="button" data-open="${st.id}" aria-expanded="${open}"><span class="num">${S.done[st.id] ? '✓' : i}</span><span class="tt">${esc(st.t)}</span><span class="tm">~${st.min} dk</span></button>
        ${open ? stepBody(st) : ''}</div>`;
    });
  }
  return h;
}
function stepBody(st) {
  let h = `<div class="body">`;
  if (st.adult) h += `<div class="note adult"><b>Yetişkin desteği</b>${esc(st.adult)}</div>`;
  h += `<ol>${st.do.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`;
  if (st.mats && st.mats.length) h += `<p class="muted"><b>Malzemeler:</b> ${st.mats.map(id => esc((MATS.find(m => m.id === id) || {}).n || id)).join(', ')}</p>`;
  h += `<div class="note"><b>İpucu</b>${esc(st.tip)}</div>`;
  if (st.mars) h += `<div class="note"><b>Mars bilgisi</b>${esc(st.mars)}</div>`;
  (st.asks || []).forEach(a => h += askHtml(a));
  h += `<div class="row">`;
  if (st.link) h += `<button class="btn" type="button" data-go="${st.link}">${{ olcu: 'Ölçüler', malzeme: 'Malzeme', kontrol: 'Kontrol' }[st.link]} sekmesini aç</button>`;
  if (st.focus) h += `<button class="btn" type="button" data-focus="${st.focus}">3B’de göster</button>`;
  h += `<button class="btn ${S.done[st.id] ? 'done' : 'main'}" type="button" data-done="${st.id}">${S.done[st.id] ? 'Tamamlandı ✓' : 'Tamamladım'}</button></div></div>`;
  return h;
}
function askHtml(a) {
  const v = S.ans[a.k];
  if (a.type === 'choice') return `<div class="ask"><label>${esc(a.q)}</label><div class="opts">${CHOICES.enerji.map(c => `<label class="opt"><input type="radio" name="${a.k}" value="${c.v}" data-ans="${a.k}" ${v === c.v ? 'checked' : ''}><span>${esc(c.t)}<small>${esc(c.info)}</small></span></label>`).join('')}</div></div>`;
  if (a.type === 'multi') { const sel = v || []; return `<div class="ask"><label>${esc(a.q)}</label><div class="opts">${CHOICES[a.from].map(id => `<label class="opt"><input type="checkbox" value="${id}" data-multi="${a.k}" ${sel.includes(id) ? 'checked' : ''}><span>${esc(SBY[id].name)}<small>${esc(SBY[id].why)}</small></span></label>`).join('')}</div></div>`; }
  return `<div class="ask"><label for="a-${a.k}">${esc(a.q)}</label><input type="text" id="a-${a.k}" data-txt="${a.k}" value="${esc(v || '')}" placeholder="${esc(a.ph || '')}" maxlength="160"></div>`;
}

function renderOlcu() {
  const sc = S.scale, issues = fitCheck();
  let h = `<div class="card"><h2>Ölçü yardımcısı</h2><p>Taban <b>45 cm × 30 cm</b>. Bir ölçek seç, sonra her yapının maket ölçüsünü değiştirebilirsin. 3B model hemen güncellenir.</p>
    <label for="sc"><b>Ölçek</b></label><select id="sc">${[50, 100, 200].map(n => `<option value="${n}" ${sc === n ? 'selected' : ''}>1:${n} (maketteki 1 cm = gerçekte ${String(n / 100).replace('.', ',')} m)</option>`).join('')}</select>
    <p class="muted">Bu ölçekle kolonin gerçekte ${String(45 * sc / 100).replace('.', ',')} m × ${String(30 * sc / 100).replace('.', ',')} m olur.</p></div>`;
  h += `<div class="card ${issues.length ? '' : ''}"><b class="${issues.length ? 'bad' : 'good'}">${issues.length ? 'Dikkat:' : 'Her şey sığıyor.'}</b>${issues.length ? '<ul>' + issues.map(x => `<li>${esc(x)}</li>`).join('') + '</ul>' : ' Bütün yapılar tabanın içinde ve birbirine binmiyor.'}</div>`;
  h += `<div class="card"><h3>Yapıların ölçüleri ve yerleri</h3><p class="muted">"Yeri" sütunu tabana çizerken işine yarar: tabanın sol kenarından ve arka kenarından yapının ortasına kadar olan uzaklık.</p>`;
  STRUCTS.filter(chosen).forEach(s => {
    const d = dimsOf(s), nm = nameOf(s.id) || 'Sağdaki yapı (adını 1. adımda yaz)';
    h += `<div class="hist"><b>${esc(nm)}</b>${s.fp ? `<small>Yeri: soldan ${String(s.pos[0] + 22.5).replace('.', ',')} cm, arkadan ${String(s.pos[1] + 15).replace('.', ',')} cm</small>` : '<small>Yüksekte duran bir ekleme</small>'}
      <div class="row">${(s.dims || []).map(x => `<label style="flex:1 1 130px">${esc(x.l)} (cm)<input type="number" inputmode="decimal" min="1" max="45" step="0.5" data-dim="${s.id}|${x.k}" value="${d[x.k]}"></label>`).join('')}</div>
      ${(s.dims || []).length ? `<small>Gerçekte: ${(s.dims || []).map(x => esc(x.l.toLowerCase()) + ' ' + String(Math.round(d[x.k] * sc) / 100).replace('.', ',') + ' m').join(', ')}</small>` : ''}</div>`;
  });
  h += `<div class="row"><button class="btn" type="button" id="dimReset">Ölçüleri başa al</button></div></div>`;
  h += `<div class="card"><h3>Çizimine yaz</h3><ol><li>Çiziminin altına: <b>Koloni: 45 cm × 30 cm, ölçek 1:${sc}</b></li><li>Her yapının yanına adını ve ölçüsünü yaz.</li><li>Okların yanına ne taşıdıklarını yaz.</li></ol></div>`;
  return h;
}

function renderMalzeme() {
  const rows = matRows(), surd = S.ans.surd || [];
  let h = `<div class="card"><h2>Malzeme ve fiyat listesi</h2><p>Fiyatlar <b>tahmini</b> (Aralık 2026). Kırtasiyede gerçek fiyatı görünce değiştir. Evden çıkan geri dönüşüm malzemeleri 0 TL.</p>
    <div class="scroll"><table class="stack"><thead><tr><th>Malzemenin adı</th><th>Birim fiyat (TL)</th><th>Miktar</th><th>Toplam</th></tr></thead><tbody>`;
  rows.forEach((m, i) => {
    const x = i >= MATS.length ? 'x' + (i - MATS.length) : m.id;
    const dim = m.id === 'yesil' && !surd.includes('sera');
    h += `<tr${dim ? ' style="opacity:.55"' : ''}><td data-l="Malzeme">${esc(m.n)}${m.ev ? '<span class="tag">evden</span>' : ''}${m.geri ? '<span class="tag">geri dönüşür</span>' : ''}${dim ? ' <small class="muted">(sera seçmediysen miktarı 0 yap)</small>' : ''}</td>
      <td data-l="Birim fiyat"><input type="number" inputmode="decimal" min="0" step="1" data-mu="${x}" value="${m.u}" aria-label="${esc(m.n)} birim fiyat"></td>
      <td data-l="Miktar"><input type="number" inputmode="numeric" min="0" step="1" data-mq="${x}" value="${m.q}" aria-label="${esc(m.n)} miktar"></td>
      <td class="n" data-l="Toplam" data-tot="${x}">${fmt((+m.u || 0) * (+m.q || 0))}</td></tr>`;
  });
  h += `</tbody></table></div><div class="total"><span>Toplam bütçe</span><span id="sum">${fmt(budget())}</span></div>
    <div class="row"><input type="text" id="newMat" placeholder="Yeni malzeme adı" style="flex:1 1 200px" maxlength="60"><button class="btn" type="button" id="addMat">Ekle</button></div>
    <div class="row"><button class="btn main" type="button" id="copyMat">Listeyi kopyala</button><button class="btn" type="button" id="resetMat">Tahmini fiyatlara dön</button></div><p class="muted" id="copyMsg"></p></div>`;
  return h;
}

function renderKontrol() {
  const A = formAuto();
  let h = `<div class="card"><h2>Proje onay formu</h2><p>Uygulama her maddeye bakıp ipucu veriyor. Hazır olanları kendi formunda <b>Öğrenci</b> kutusuna X ile işaretle. Öğretmen kutusunu öğretmenin işaretler.</p>`;
  FORM.forEach((f, i) => { const [ok, why] = A[f.k]; h += `<label class="chk"><input type="checkbox" data-form="${f.k}" ${S.form[f.k] ? 'checked' : ''}><span>${i + 1}. ${esc(f.t)}<small class="${ok ? 'good' : 'bad'}">${ok ? 'Hazır görünüyor: ' : 'Eksik: '}${esc(why)}</small></span></label>`; });
  h += `</div><div class="card"><h2>Rapor sayfaları</h2>`;
  const R = [['kapak', 'Kapak: adın ve sınıfın yazılı'], ['fikir', 'Fikir geliştirme: 5 soru cevaplandı'], ['tablo', 'Ürün geliştirme tablosu: alan, güvenlik ve sürdürülebilirlik dolu'], ['cizim', 'Prototip çizimi: isimler, ölçüler ve okların açıklaması yazılı'], ['malz', 'Malzeme ve fiyat listesi dolu, toplam yazılı'], ['onay', 'Onay formu işaretli, öğretmen onayı alındı'], ['foto', 'Ürün tasarımı: maketin fotoğrafı yapıştırıldı'], ['gelis', 'Geliştirme sorusu cevaplandı'], ['kayn', 'Kaynakça yazıldı']];
  R.forEach(([k, t]) => h += `<label class="chk"><input type="checkbox" data-rep="${k}" ${S.rep[k] ? 'checked' : ''}><span>${esc(t)}</span></label>`);
  h += `</div><div class="card"><h2>Mars bilgi kartları</h2><div class="facts">${FACTS.map(([a, b]) => `<div><b>${esc(a)}</b>${esc(b)}</div>`).join('')}</div>
    <p class="muted">Bu bilgiler NASA’nın Mars sayfalarından (science.nasa.gov/mars ve nssdc.gsfc.nasa.gov) alındı. Kaynakçaya yazmadan önce o sayfaları kendin aç ve oku.</p></div>`;
  return h;
}

function render() {
  head();
  const m = $('#main');
  m.innerHTML = { gorev: renderGorev, olcu: renderOlcu, malzeme: renderMalzeme, kontrol: renderKontrol }[S.tab]();
  bind(m);
}

/* ---------- Olaylar ---------- */
function bind(m) {
  m.querySelectorAll('[data-open]').forEach(b => b.onclick = () => { S.open = S.open === b.dataset.open ? '' : b.dataset.open; picked = null; const i = $('#info'); if (i) i.remove(); save(); render(); show3d(); const el = $('#st-' + b.dataset.open); el && el.scrollIntoView({ block: 'nearest' }); });
  m.querySelectorAll('[data-done]').forEach(b => b.onclick = () => {
    const id = b.dataset.done; S.done[id] = !S.done[id];
    if (S.done[id]) { const nx = nextStep(); S.open = nx ? nx.id : ''; toast('+10 XP, harika iş!'); }
    save(); render(); show3d(); const nx = S.open && $('#st-' + S.open); nx && nx.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  });
  m.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
  m.querySelectorAll('[data-focus]').forEach(b => b.onclick = () => { picked = b.dataset.focus; show3d(); infoCard(picked); $('#view').scrollIntoView({ behavior: 'smooth' }); });
  m.querySelectorAll('[data-txt]').forEach(i => i.oninput = () => { S.ans[i.dataset.txt] = i.value; save(); show3d(); head(); });
  m.querySelectorAll('[data-ans]').forEach(i => i.onchange = () => { S.ans[i.dataset.ans] = i.value; save(); show3d(); head(); });
  m.querySelectorAll('[data-multi]').forEach(i => i.onchange = () => {
    const k = i.dataset.multi, set = new Set(S.ans[k] || []); i.checked ? set.add(i.value) : set.delete(i.value);
    S.ans[k] = [...set]; save(); show3d(); head();
    if (i.checked) { picked = i.value; show3d(); infoCard(i.value); }
  });
  m.querySelectorAll('[data-dim]').forEach(i => i.onchange = () => {
    const [id, k] = i.dataset.dim.split('|'), v = Math.max(1, Math.min(45, parseFloat(String(i.value).replace(',', '.')) || 0));
    S.dims[id] = Object.assign({}, S.dims[id], { [k]: v }); save(); render(); show3d();
  });
  const sc = $('#sc'); if (sc) sc.onchange = () => { S.scale = +sc.value; save(); render(); };
  const dr = $('#dimReset'); if (dr) dr.onclick = () => { S.dims = {}; save(); render(); show3d(); };
  const upd = (key, prop) => i => i.oninput = () => {
    const x = i.dataset[key], v = Math.max(0, parseFloat(String(i.value).replace(',', '.')) || 0);
    if (x[0] === 'x') S.extra[+x.slice(1)][prop] = v; else S.mats[x] = Object.assign({}, S.mats[x], { [prop]: v });
    save(); const r = matRows()[x[0] === 'x' ? MATS.length + +x.slice(1) : MATS.findIndex(mm => mm.id === x)];
    const td = m.querySelector(`[data-tot="${x}"]`); if (td) td.textContent = fmt((+r.u || 0) * (+r.q || 0));
    $('#sum').textContent = fmt(budget());
  };
  m.querySelectorAll('[data-mu]').forEach(upd('mu', 'u'));
  m.querySelectorAll('[data-mq]').forEach(upd('mq', 'q'));
  const am = $('#addMat'); if (am) am.onclick = () => { const n = $('#newMat').value.trim(); if (!n) return; S.extra.push({ id: 'x' + S.extra.length, n, u: 0, q: 1, ev: 0, geri: 0 }); save(); render(); };
  const rm = $('#resetMat'); if (rm) rm.onclick = () => { S.mats = {}; save(); render(); };
  const cm = $('#copyMat'); if (cm) cm.onclick = async () => {
    const txt = 'Malzemenin adı\tBirim fiyat\tMiktar\tToplam fiyat\n' + matRows().filter(r => +r.q > 0).map(r => `${r.n}\t${fmt(+r.u)}\t${r.q}\t${fmt(r.u * r.q)}`).join('\n') + `\nToplam bütçe\t\t\t${fmt(budget())}`;
    try { await navigator.clipboard.writeText(txt); $('#copyMsg').textContent = 'Kopyalandı. Raporuna kendi el yazınla geçirebilirsin.'; } catch (e) { $('#copyMsg').textContent = 'Kopyalanamadı. Listeyi buradan bakarak yazabilirsin.'; }
  };
  m.querySelectorAll('[data-form]').forEach(i => i.onchange = () => { S.form[i.dataset.form] = i.checked; save(); });
  m.querySelectorAll('[data-rep]').forEach(i => i.onchange = () => { S.rep[i.dataset.rep] = i.checked; save(); });
}

let tT = 0;
function toast(t) { let e = $('#toast'); if (!e) { e = document.createElement('div'); e.className = 'toast'; e.id = 'toast'; e.setAttribute('role', 'status'); document.body.appendChild(e); } e.textContent = t; e.hidden = false; clearTimeout(tT); tT = setTimeout(() => e.hidden = true, 2600); }

/* ---------- Başlat ---------- */
function start() {
  S = loadLocal() || fresh();
  if (S.tab === 'foto') S.tab = 'gorev';
  tabs(); tools(); render();
  boot3d();
}
start();
}
