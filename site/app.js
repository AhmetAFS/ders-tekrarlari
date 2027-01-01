/* Tekrar Üssü ana ekranı: profiller, katalog, ilerleme, sınav takvimi, veli özeti, yedek. Çalışma programının ekranları program.js içinde. */
/* yayından sonraki ilk dakikalarda önbellekteki eski index.html bu betikle açılabilir; eksik betik varsa sayfa bir kez yenilenir */
if (!window.TU_KILIT) try { if (Date.now() - (sessionStorage.tuYenile || 0) > 6e4) { sessionStorage.tuYenile = Date.now(); location.reload(); } } catch { }
const $ = s => document.querySelector(s), kac = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const al = (k, y = null) => { try { return JSON.parse(localStorage.getItem(k)) ?? y; } catch { return y; } };
const koy = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { tost('Kaydedilemedi: tarayıcıda yer kalmamış ya da gizli sekme açık.'); return false; } };
const AV = [['🦊', '#ffb066'], ['🐯', '#ffd23f'], ['🦉', '#c9b3ff'], ['🐙', '#ff9eb5'], ['🦖', '#8fe0a2'], ['🐼', '#cfdbe8'], ['🦈', '#8cc8ff'], ['🚀', '#ffc2a1'], ['🤖', '#a5e4e0'], ['🐢', '#c4e58a'], ['🦄', '#f7bdf0'], ['⚽', '#e4e8ee']];
const av = i => { const a = AV[i] || AV[0]; return `<span class="av" style="--a:${a[1]}" aria-hidden="true">${a[0]}</span>`; };
const sv = d => `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const SIMGE = {
  tank: sv('<path d="M8 38h42l6 7-6 9H14l-8-8Z" fill="currentColor" fill-opacity=".25"/><circle cx="18" cy="46" r="3"/><circle cx="31" cy="46" r="3"/><circle cx="44" cy="46" r="3"/><path d="M16 38V25h22v13M38 30h21M21 25v-5h5v5M28 25v-5h5v5"/>'),
  gezegen: sv('<circle cx="32" cy="32" r="15" fill="currentColor" fill-opacity=".25"/><path d="M20 41C10 48 4 51 3 48c-2-4 12-17 29-27s30-13 32-9c1 3-4 8-13 15"/><path d="M49 9v6M46 12h6M10 14v4M8 16h4"/>'),
  tugla: sv('<path d="M7 26h50v28H7Z" fill="currentColor" fill-opacity=".25"/><path d="M13 26v-9h12v9M39 26v-9h12v9M7 40h50"/>'),
  jet: sv('<path d="M32 4c3 5 4 11 4 18l22 17v6l-22-7-1 11 7 6v4l-10-3-10 3v-4l7-6-1-11-22 7v-6l22-17c0-7 1-13 4-18Z" fill="currentColor" fill-opacity=".25"/>'),
  konusma: sv('<path d="M6 10h40v26H24L13 46V36H6Z" fill="currentColor" fill-opacity=".25"/><path d="M52 22h6v26h-6v9l-10-9H29M15 19h22M15 27h13"/>'),
  sushi: sv('<path d="M8 36h48v7c0 6-4 9-9 9H17c-5 0-9-3-9-9Z"/><path d="M5 36c0-13 10-21 27-21s27 8 27 21Z" fill="currentColor" fill-opacity=".25"/><path d="M26 16v36h12V16M14 25l5-5M47 20l5 6"/>'),
  kubbe: sv('<path d="M10 50a20 20 0 0 1 40 0Z" fill="currentColor" fill-opacity=".25"/><path d="M4 50h56M30 30v20M17 35c4 4 6 9 6 15M43 35c-4 4-6 9-6 15"/><circle cx="51" cy="14" r="6"/>'),
  defter: sv('<path d="M14 8h36v48H14Z" fill="currentColor" fill-opacity=".25"/><path d="M22 8v48M8 16h10M8 27h10M8 38h10M8 49h10M29 20h14M29 29h14M29 38h9"/>'),
  kupa: sv('<path d="M19 9h26v16c0 9-5 15-13 15s-13-6-13-15Z" fill="currentColor" fill-opacity=".25"/><path d="M19 14H9c0 9 4 14 11 15M45 14h10c0 9-4 14-11 15M32 40v9M21 56h22M25 49h14v7H25Z"/>'),
  dunya: sv('<circle cx="32" cy="32" r="24" fill="currentColor" fill-opacity=".25"/><path d="M8 32h48M32 8c9 7 13 15 13 24s-4 17-13 24c-9-7-13-15-13-24S23 15 32 8ZM12 20h40M12 44h40"/>'),
};
const simge = u => SIMGE[u.simge] || kac(u.ad[0]);

let L = al('tu:profiller', []), A = al2(), SUZ = 'Hepsi';
function al2() { const id = localStorage.getItem('tu:aktif'); return L.find(p => p.id === id) || null; }
const oku = p => k => al(`tu:p:${p.id}:${k}`);
const oran = u => { try { return Math.max(0, Math.min(1, u.ilerleme?.(oku(A)) || 0)); } catch { return 0; } };
const adTemiz = v => v.normalize('NFC').replace(/[^\p{L}\p{M}0-9 .'’-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 18).trim();
const yeniMi = u => u.eklendi && Date.now() - Date.parse(u.eklendi) < 21 * 864e5;
const gunAd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
let tz; function tost(t) { $('#tost').textContent = t; clearTimeout(tz); tz = setTimeout(() => $('#tost').textContent = '', 4500); }

function ust() {
  $('#ust').innerHTML = `<div class="ic"><div class="marka"><img src="ikon/ikon-192.png" alt="">Tekrar Üssü</div>${A ? `<button class="kim" data-a="profil" aria-label="${kac(A.ad)}, profil menüsü">${av(A.av)}<span>${kac(A.ad)}</span></button>` : ''}</div>`;
}
const kart = u => { const o = Math.round(oran(u) * 100); return `<a class="krt" href="apps/${u.id}/?p=${A.id}"><span class="pst" style="--r:${u.renk}">${u.resim ? `<img src="${u.resim}" alt="" loading="lazy">` : simge(u)}${u.eklendi ? `<time datetime="${u.eklendi}"><span class="gz">Eklendi: </span>${tarih(u.eklendi, { day: 'numeric', month: 'short', year: 'numeric' })}</time>` : ''}</span><span class="kic"><h3>${kac(u.ad)}${yeniMi(u) ? '<span class="yeni">Yeni</span>' : ''}</h3><small>${u.ders}, ${u.sinif}. sınıf</small><small>${kac(u.konu)}</small><span class="ilr">${o ? `<b role="img" aria-label="Yüzde ${o} tamamlandı"><i style="width:${o}%"></i></b>${o === 100 ? 'Bitti' : '%' + o}` : 'Başlanmadı'}</span></span></a>`; };

const meta = () => al('tu:m:' + A.id, {}), metaYaz = m => koy('tu:m:' + A.id, m);
const gunSay = t => { const [y, a, g] = t.split('-').map(Number), b = new Date(); return Math.round((Date.UTC(y, a - 1, g) - Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())) / 864e5); };
const tarih = (t, o = { day: 'numeric', month: 'long' }) => new Date(t.length > 10 ? t : t + 'T12:00').toLocaleDateString('tr-TR', o);
const kalan = n => n === 0 ? 'bugün' : n === 1 ? 'yarın' : `${n} gün sonra`;
const sinavlar = m => (m.sinav || []).map(s => ({ ...s, n: gunSay(s.t) })).filter(s => s.n >= 0).sort((a, b) => a.n - b.n);
const gunluk = () => { const g = oku(A)('gunluk-v1')?.g || [], x = g[g.length - 1]; return x?.t === gunAd(new Date()) ? x : null; };
/* son yedekten beri kaç ayrı günde çalışıldı; hatırlatma 4 günde bir başlar, "Sonra" 7 gün susturur */
const yedekGun = m => (m.gun || []).filter(g => !m.yedek || g > gunAd(new Date(m.yedek))).length;
const yedekLazim = m => yedekGun(m) >= 4 && Date.now() - (m.yedekErt || 0) > 7 * 864e5;
const yedeklendi = () => { const m = meta(); m.yedek = Date.now(); delete m.yedekErt; metaYaz(m); };

/* sınav haftasından takvimde olmayan dersler; "benim değil" denen ders ya da hafta sorulmaz */
const haftaEksik = m => { const H = SINAV_HAFTASI, r = m.sinavRed || []; return r.includes(H.id) ? [] : H.L.filter(s => s.s.includes(A.sinif) && gunSay(s.t) >= 0 && !(m.sinav || []).some(x => x.d === s.d && gunSay(x.t) >= 0) && !KATALOG.some(u => r.includes(u.id) && u.ders === s.d && u.sinav === s.t)); };

/* proje rehberleri şifreyle açılır (ortak/kilit.js); kilitliyken adları hiçbir ekranda görünmez */
const gorunur = u => u.tur !== 'proje' || TU_KILIT.acik(A.id);

function us() {
  const PA = TU_KILIT.acik(A.id), m = meta(), son = Object.entries(m.son || {}).sort((a, b) => b[1] - a[1]).map(([k]) => KATALOG.find(u => u.id === k)).find(u => u && gorunur(u));
  const T = KATALOG.filter(x => x.tur === 'tekrar'), D = ['Hepsi', ...new Set(T.map(x => x.ders))], X = sinavlar(m), s0 = X[0];
  /* 10 gün içinde sınav varsa o dersin bitmemiş uygulaması öne geçer; bu sınıfa uygun çalışması olmayan ders atlanır */
  const aday = s => T.filter(x => x.ders === s.d && x.sinif === A.sinif && oran(x) < 1).sort((a, b) => (b.sinav === s.t) - (a.sinav === s.t) || oran(b) - oran(a))[0];
  const sA = X.find(s => s.n <= 10 && aday(s)), acil = sA && aday(sA);
  /* okulun sınav haftası, yoksa çalışmanın kendi sınav tarihi takvimde değilse bir kez sorulur */
  const hafta = haftaEksik(m), oneri = !hafta.length && T.find(x => x.sinav && x.sinif === A.sinif && gunSay(x.sinav) >= 0 && !(m.sinavRed || []).includes(x.id) && !(m.sinav || []).some(s => s.d === x.ders && gunSay(s.t) >= 0));
  const u = acil || son || KATALOG.find(x => x.sinif === A.sinif && x.tur === 'tekrar') || KATALOG[0], o = Math.round(oran(u) * 100), g = new Set(m.gun || []), G = gunluk();
  const bg = new Date(), pzt = new Date(bg.getFullYear(), bg.getMonth(), bg.getDate() - (bg.getDay() + 6) % 7);
  const hf = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'].map((t, i) => [t, g.has(gunAd(new Date(pzt.getFullYear(), pzt.getMonth(), pzt.getDate() + i)))]), hs = hf.filter(x => x[1]).length;
  if (!D.includes(SUZ)) SUZ = 'Hepsi';
  const P = plan(), gk = gorevKart(P), sinavNot = hafta.length ? `<div class="ytk" role="note"><p><b>Sınav tarihlerin belli.</b> Takvime ekleyelim, hangi gün ne çalışacağını program hazırlasın.</p><ul class="hft">${hafta.map(s => `<li><b>${tarih(s.t, { day: 'numeric', month: 'short' })}</b>${kac(s.d)}</li>`).join('')}</ul><div class="sr"><button class="btn s" data-a="haftaEkle">Hepsini takvime ekle</button><button class="btn" data-a="haftaYok">Benim sınavlarım değil</button></div></div>` : '';
  $('#ana').innerHTML = `${gk || `<a class="devam${u.resim ? ' rs' : ''}" style="--r:${u.renk}" href="apps/${u.id}/?p=${A.id}">${u.resim ? `<img src="${u.resim}" alt="">` : simge(u)}<h1>${kac(u.ad)}</h1><p>${acil ? `${kac(sA.d)} sınavın ${kalan(sA.n)}. ${o ? `Yüzde ${o} tamamlandı.` : 'Hazırlanmaya buradan başla.'}` : son ? (o ? `Yüzde ${o} tamamlandı.` : 'Son açtığın uygulama.') : kac(u.konu)}</p><span class="git">${o === 100 ? 'Yeniden aç' : o || u === son ? 'Devam et' : 'Başla'}</span></a>`}
  ${sinavNot}${programKart(P)}
  <div class="bugun"><a class="gnl${G ? ' ok' : ''}" href="gunluk/?p=${A.id}"><span><b>${G ? 'Bugünün tekrarı tamam' : 'Bugünün tekrarı'}</b><small>${G ? `${G.n} soruda ${G.d} doğru. İstersen bir tur daha yap.` : '10 karışık soru: zorlandıkların ve unutmaya başladıkların.'}</small></span><i aria-hidden="true">${G ? '✓' : '10'}</i></a>
  <button class="snv" data-a="sinav"><span><b>${s0 ? `${kac(s0.d)} sınavı ${kalan(s0.n)}` : 'Sınav takvimi'}</b><small>${s0 ? tarih(s0.t, { day: 'numeric', month: 'long', weekday: 'long' }) + (X.length > 1 ? `, ${X.length - 1} sınav daha var` : '') : 'Sınav tarihini ekle, çalışma programın hazırlansın.'}</small></span></button></div>
  ${oneri ? `<div class="ytk" role="note"><p><b>${kac(oneri.ders)} sınavın ${tarih(oneri.sinav, { day: 'numeric', month: 'long', weekday: 'long' })} günü mü?</b> Takvime ekleyelim, ${kac(oneri.ad)} programına girsin.</p><div class="sr"><button class="btn s" data-a="oneriEkle" data-v="${oneri.id}">Takvime ekle</button><button class="btn" data-a="oneriYok" data-v="${oneri.id}">Benim sınavım değil</button></div></div>` : ''}
  ${yedekLazim(m) ? `<div class="ytk" role="note"><p><b>İlerlemeni yedekle.</b> ${m.yedek ? `Son yedek: ${tarih(gunAd(new Date(m.yedek)))}.` : 'Henüz hiç yedek almadın.'} Tarayıcı verisi silinirse kayıtların geri gelmez.</p><div class="sr"><button class="btn s" data-a="yedek">Yedek al</button><button class="btn" data-a="yedekSonra">Sonra</button></div></div>` : ''}
  <div class="hafta" role="img" aria-label="Bu hafta ${hs} gün çalıştın">${hf.map(([t, v]) => `<i class="${v ? 'v' : ''}">${t}</i>`).join('')}<span>${hs ? `Bu hafta ${hs} gün çalıştın` : 'Bu hafta ilk günün seni bekliyor'}</span></div>
  <div class="bas"><h2>Ders tekrarları</h2><div class="suz" role="group" aria-label="Derse göre süz">${D.map(d => `<button data-a="suz" data-v="${d}" aria-pressed="${d === SUZ}">${d}</button>`).join('')}</div></div>
  <div class="izg">${T.filter(x => SUZ === 'Hepsi' || x.ders === SUZ).map(kart).join('')}</div>
  <div class="bas yan"><h2 id="prj" tabindex="-1">Proje rehberleri</h2>${PA ? '<button class="btn" data-a="kilitle">Kilitle</button>' : ''}</div>${PA ? `<div class="izg">${KATALOG.filter(x => x.tur === 'proje').map(kart).join('')}</div>` : '<div id="klt"></div>'}
  <p class="alt"><a class="btn" href="#veli">Veli özetini aç</a></p>`;
  if (!PA) TU_KILIT.kutu($('#klt'), A.id, prjCiz);
}
/* kilit açılınca ya da kapanınca sayfa yerinde kalır, odak bölüm başlığına geçer */
const prjCiz = () => { const y = scrollY; ciz(); scrollTo(0, y); $('#prj')?.focus({ preventScroll: true }); };

/* ---- veli özeti ---- */
let bankaSoz; const bankaAl = () => bankaSoz ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'gunluk/banka.js'; s.onload = ok; s.onerror = () => { bankaSoz = null; no(); }; document.head.append(s); });
/* konu başına zorlanılan soru sayısı: uygulamanın kendi yanlışları + günlük tekrarda en son yanlış yapılanlar */
function zorlar() {
  const k = oku(A)('gunluk-v1')?.k || {}, Z = [];
  for (const u of KATALOG) { if (!BANKA[u.id]) continue; let d; try { d = u.durum?.(oku(A)); } catch { } const K = {}; for (const q of BANKA[u.id]) { const x = k[u.id + '|' + q.i]; if (x ? x[0] === 0 : d?.(q.i) === 'z') K[q.k] = (K[q.k] || 0) + 1; } for (const [t, n] of Object.entries(K)) Z.push({ u, t, n }); }
  return Z.sort((a, b) => b.n - a.n).slice(0, 8);
}
function veli() {
  const m = meta(), G = new Set(m.gun || []), b = new Date(), X = sinavlar(m), g = (oku(A)('gunluk-v1')?.g || []).slice(-7).reverse();
  const pzt = new Date(b.getFullYear(), b.getMonth(), b.getDate() - (b.getDay() + 6) % 7 - 21), gn = [...Array(28)].map((_, i) => new Date(pzt.getFullYear(), pzt.getMonth(), pzt.getDate() + i)), cal = gn.filter(d => G.has(gunAd(d))).length;
  const K = KATALOG.filter(gorunur), dersler = [...new Set(K.map(u => u.ders))].map(d => [d, K.filter(u => u.ders === d)]);
  $('#ana').innerHTML = `<div class="veli"><a class="geri" href="#">Ana ekrana dön</a><h1>Veli özeti: ${kac(A.ad)}</h1><p class="acik">Bu sayfa yalnızca bu cihazdaki kayıtlardan hazırlanır.</p>
  <section><h2>Son dört hafta</h2><div class="dort" role="img" aria-label="Son dört haftada ${cal} gün çalışıldı">${gn.map(d => `<i class="${G.has(gunAd(d)) ? 'v' : ''}${d > b ? ' ilr3' : ''}">${d.getDate()}</i>`).join('')}</div><p>${cal ? `${cal} ayrı günde çalışıldı.` : 'Bu dönemde kayıtlı çalışma yok.'}</p></section>
  ${programVeli(plan())}
  <section><h2>Zorlandığı konular</h2><div id="zor"><p>Hazırlanıyor…</p></div></section>
  <section><h2>Derslere göre durum</h2>${dersler.map(([d, L]) => `<h3>${d}</h3><ul class="dl">${L.map(u => { const o = Math.round(oran(u) * 100), t = m.son?.[u.id]; let s = ''; try { s = u.sonuc?.(oku(A)) || ''; } catch { } return `<li><span><b>${kac(u.ad)}</b><small>${[t ? 'Son çalışma: ' + tarih(gunAd(new Date(t))) : 'Henüz çalışılmadı', kac(s)].filter(Boolean).join('. ')}</small></span><em>%${o}</em><b class="cb" aria-hidden="true"><i style="width:${o}%"></i></b></li>`; }).join('')}</ul>`).join('')}</section>
  <section><h2>Günlük tekrar</h2>${g.length ? `<ul class="dl">${g.map(x => `<li><span><b>${tarih(x.t)}</b></span><em>${x.d} / ${x.n}</em><b class="cb" aria-hidden="true"><i style="width:${x.d / x.n * 100}%"></i></b></li>`).join('')}</ul>` : '<p>Henüz günlük tekrar yapılmadı.</p>'}</section>
  <section><h2>Yaklaşan sınavlar</h2>${X.length ? `<ul class="dl">${X.map(s => `<li><span><b>${kac(s.d)}</b><small>${tarih(s.t)}</small></span><em>${kalan(s.n)}</em></li>`).join('')}</ul>` : '<p>Kayıtlı sınav yok.</p>'}<button class="btn" data-a="sinav">Sınav takvimini düzenle</button></section>
  <section><h2>Yedek</h2><p>${m.yedek ? `Son yedek ${tarih(gunAd(new Date(m.yedek)), { day: 'numeric', month: 'long', year: 'numeric' })} tarihinde alındı.` : 'Henüz yedek alınmadı.'} İlerleme yalnızca bu cihazda durur.</p><button class="btn s" data-a="yedek">Yedek al</button></section></div>`;
  bankaAl().then(() => { const e = $('#zor'); if (!e) return; const Z = zorlar(); e.innerHTML = Z.length ? `<ul class="dl">${Z.map(z => `<li><a href="apps/${z.u.id}/?p=${A.id}"><b>${kac(z.t)}</b><small>${kac(z.u.ders)}, ${kac(z.u.ad)}</small></a><em>${z.n} soru</em></li>`).join('')}</ul>` : '<p>Şu an yanlış kalmış soru yok.</p>'; }, () => { const e = $('#zor'); if (e) e.innerHTML = '<p>Konu listesi yüklenemedi. İnternet bağlantısını kontrol edip sayfayı yenile.</p>'; });
}
function kapi() {
  $('#ana').innerHTML = `<div class="kapi"><h1>Kim çalışıyor?</h1><p>Herkesin ilerlemesi kendi profilinde ayrı tutulur.</p><div class="kisi">${L.map(p => `<button data-a="sec" data-v="${p.id}">${av(p.av)}${kac(p.ad)}</button>`).join('')}<button class="ekle" data-a="yeni"><span class="av" aria-hidden="true">+</span>Yeni profil</button></div><button class="btn" data-a="yukleAc">Yedekten geri yükle</button>${GIZ}</div>`;
}
const GIZ = '<p class="not">Kayıtlar yalnızca bu cihazdaki tarayıcıda durur, hiçbir yere gönderilmez. Bu cihazı kullanan herkes bütün profilleri açabilir.</p>';
function form(p) {
  const i = p?.av ?? L.length % AV.length;
  $('#ana').innerHTML = `<div class="kapi"><h1>${p ? 'Profilini düzenle' : 'Üsse hoş geldin'}</h1><p>${p ? 'Adını değiştirince uygulamalar da yeni adınla seslenir.' : 'Adını yaz, karakterini seç. Bütün uygulamalar sana bu adla seslenecek.'}</p><form class="p" id="pf" data-id="${p?.id || ''}" autocomplete="off"><label>Adın ya da takma adın<input type="text" name="ad" maxlength="18" value="${kac(p?.ad || '')}" autocapitalize="words" spellcheck="false" enterkeyhint="done"></label><p class="uy" id="uy" role="alert" hidden></p>
  <fieldset><legend>Karakterin</legend><div class="avs">${AV.map((a, n) => `<label><input type="radio" name="av" value="${n}" aria-label="Karakter ${a[0]}" ${n === i ? 'checked' : ''}>${av(n)}</label>`).join('')}</div></fieldset>
  <label>Sınıfın<select name="sinif">${[4, 5, 6, 7, 8].map(n => `<option value="${n}" ${n === (p?.sinif || 6) ? 'selected' : ''}>${n}. sınıf</option>`).join('')}</select></label>
  <div class="sr"><button class="btn s">${p ? 'Kaydet' : 'Başla'}</button>${L.length ? '<button type="button" class="btn" data-a="vazgec">Vazgeç</button>' : '<button type="button" class="btn" data-a="yukleAc">Yedekten geri yükle</button>'}</div></form>${p ? '' : GIZ}</div>`;
}
/* yeni sürümden sonraki ilk girişte, bu profilin görmediği notlar bir kez açılır; notu olmayan eski profiller 1. sürümde sayılır */
const surumNotu = S => S.map(s => `<section class="srm"><h3>${s.no}. sürüm <small>${tarih(s.t, { day: 'numeric', month: 'long', year: 'numeric' })}</small></h3><ul>${s.m.map(([b, a]) => `<li><b>${kac(b)}</b>${kac(a)}</li>`).join('')}</ul></section>`).join('');
function yenilik() {
  const m = meta(), g = m.surum || 1, S = SURUMLER.filter(s => s.no > g); if (!S.length || $('#pen').open) return;
  pen(`<h2 tabindex="-1" autofocus>Tekrar Üssü yenilendi</h2><p>Sen yokken neler değişti:</p>${surumNotu(S)}<div class="yap"><button class="btn s" data-a="kapat">Tamam, devam et</button></div>`);
  m.surum = SURUMLER[0].no; metaYaz(m);
}
/* mola düğmesi ve çalışma saati uyarısı seçili profile göre kurulur */
let zamanK = null; function zaman() {
  const k = A ? A.id + A.ad : ''; if (k === zamanK) return; zamanK = k;
  TU_ZAMAN.kur(A && { id: A.id, ad: A.ad, kok: new URL('./', location.href).href, oku: meta, yaz: metaYaz, uyg: '', ilk: () => { const x = PLN?.G[0]?.L.find(x => !x.ok); return x && { ad: `${x.d}, ${x.u ? x.ad : x.ad.toLocaleLowerCase('tr')}`, dk: x.dk, url: gorevUrl(x), ac: gorevUrl(x) ? null : () => IS.gorev(x.id) }; } });
}
let cizilen = '', kirli = false;
function ciz() { ust(); zaman(); cizilen = gunAd(new Date()); kirli = false; if (!A) return L.length ? kapi() : form(); if (location.hash === '#veli') return veli(); if (location.hash === '#program') return program(); us(); yenilik(); }
addEventListener('hashchange', () => { if (A) { ciz(); scrollTo(0, 0); } });
function sec(id) { if (A?.id !== id) TU_KILIT.kilitle(); if (location.hash) history.replaceState(null, '', location.pathname); A = L.find(p => p.id === id) || null; A ? localStorage.setItem('tu:aktif', id) : localStorage.removeItem('tu:aktif'); ciz(); scrollTo(0, 0); }

/* ---- yedek ---- */
const veri = p => { const on = `tu:p:${p.id}:`, v = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(on)) v[k.slice(on.length)] = localStorage.getItem(k); } return { tekrarUssu: 1, tarih: new Date().toISOString(), profil: p, meta: al('tu:m:' + p.id, {}), veri: v }; };
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
const akis = async (u, S, t) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new S(t))).arrayBuffer());
async function kodYap(p) { const u = new TextEncoder().encode(JSON.stringify(veri(p))); return window.CompressionStream ? 'TU2.' + b64(await akis(u, CompressionStream, 'gzip')) : 'TU1.' + b64(u); }
async function kodCoz(t) { t = t.trim(); if (t.startsWith('{')) return JSON.parse(t); const m = /^TU([12])\.([\s\S]+)$/.exec(t); if (!m) throw 0; let u = Uint8Array.from(atob(m[2].replace(/\s/g, '')), c => c.charCodeAt(0)); if (m[1] === '2') u = await akis(u, DecompressionStream, 'gzip'); return JSON.parse(new TextDecoder().decode(u)); }
async function yukle(t) {
  let d; try { d = await kodCoz(t); } catch { d = null; }
  const p = d?.profil, ad = adTemiz(String(p?.ad || ''));
  if (d?.tekrarUssu !== 1 || !/^[a-z0-9]{6,20}$/.test(p?.id || '') || !ad || typeof d.veri !== 'object') return tost('Bu bir Tekrar Üssü yedeği değil ya da eksik kopyalanmış.');
  const var_ = L.find(x => x.id === p.id);
  if (var_ && !confirm(`${var_.ad} bu cihazda zaten var. Buradaki ilerlemesi ${new Date(d.tarih).toLocaleDateString('tr-TR')} tarihli yedekle değiştirilsin mi?`)) return;
  const y = { id: p.id, ad, av: AV[p.av] ? +p.av : 0, sinif: +p.sinif || 6 }, eski = var_ ? veri(var_) : null;
  const bas = d => { veriSil(p.id); for (const [k, v] of Object.entries(d.veri)) localStorage.setItem(`tu:p:${p.id}:${k}`, String(v)); localStorage.setItem('tu:m:' + p.id, JSON.stringify(d.meta || {})); };
  try { bas(d); } catch { if (eski) bas(eski); else veriSil(p.id); return tost('Yedek bu cihaza sığmadı. Hiçbir şey değişmedi.'); }
  L = var_ ? L.map(x => x.id === p.id ? y : x) : [...L, y]; koy('tu:profiller', L); $('#pen').close(); sec(p.id); tost(`${ad} geri yüklendi.`);
}
function veriSil(id) { Object.keys(localStorage).filter(k => k.startsWith(`tu:p:${id}:`) || k === 'tu:m:' + id).forEach(k => localStorage.removeItem(k)); }

/* ---- pencereler ---- */
let KUR = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); KUR = e; });
const kurulu = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const pen = h => { const d = $('#pen'); d.innerHTML = h; if (!d.open) d.showModal(); };
const IS = {
  sec: v => sec(v), yeni: () => { form(); scrollTo(0, 0); }, vazgec: ciz, suz: v => { SUZ = v; const y = scrollY; const s = $('.suz').scrollLeft; us(); $('.suz').scrollLeft = s; scrollTo(0, y); $(`.suz [data-v="${v}"]`).focus({ preventScroll: true }); },
  profil: () => pen(`<h2>${kac(A.ad)}</h2><div class="lst"><button class="btn" data-a="degis">Başka profile geç</button><button class="btn" data-a="duzenle">Adı, karakteri, sınıfı düzenle</button><button class="btn" data-a="veli">Veli özeti</button><button class="btn" data-a="programAc">Çalışma programı</button><button class="btn" data-a="sinav">Sınav takvimi</button><button class="btn" data-a="surum">Neler yeni?</button><button class="btn" data-a="yedek">Yedek al ya da başka cihaza taşı</button>${kurulu ? '' : '<button class="btn" data-a="kur">Telefona uygulama gibi ekle</button>'}<button class="btn t" data-a="silSor">Profili sil</button></div><button class="btn" data-a="kapat">Kapat</button>`),
  kapat: () => $('#pen').close(), degis: () => { $('#pen').close(); sec(null); }, duzenle: () => { $('#pen').close(); form(A); scrollTo(0, 0); },
  yedek: () => pen(`<h2>Yedek al</h2><p>Yedeği güvenli bir yere kaydet. Başka cihazda devam etmek için orada Tekrar Üssü’nü açıp “Yedekten geri yükle”yi seç. İki cihaz kendiliğinden eşitlenmez.</p><div class="lst"><button class="btn s" data-a="dosya">Yedek dosyasını kaydet</button><button class="btn" data-a="kod">Yedek kodunu kopyala</button></div><button class="btn" data-a="kapat">Kapat</button>`),
  surum: () => pen(`<h2 tabindex="-1" autofocus>Neler yeni?</h2>${surumNotu(SURUMLER)}<div class="yap"><button class="btn" data-a="kapat">Kapat</button></div>`),
  veli: () => { $('#pen').close(); location.hash = 'veli'; }, programAc: () => { $('#pen').close(); location.hash = 'program'; },
  yedekSonra: () => { const m = meta(); m.yedekErt = Date.now(); metaYaz(m); ciz(); },
  sinav: () => { const X = sinavlar(meta()); pen(`<h2>Sınav takvimi</h2>${X.length ? `<ul class="dl">${X.map(s => `<li><span><b>${kac(s.d)}</b><small>${tarih(s.t, { day: 'numeric', month: 'long', weekday: 'long' })}, ${kalan(s.n)}</small></span><button class="btn t" data-a="sinavSil" data-v="${kac(s.d)}|${s.t}" aria-label="${kac(s.d)} sınavını sil">Sil</button></li>`).join('')}</ul>` : '<p>Sınavı ekleyince çalışma programın o güne göre kurulur, günlük tekrar da o derse ağırlık verir.</p>'}
    <form id="sf" class="sf"><label>Ders<select name="d">${[...new Set([...KATALOG.map(u => u.ders), ...SINAV_HAFTASI.L.map(s => s.d)])].map(d => `<option>${d}</option>`).join('')}</select></label><label>Tarih<input type="date" name="t" required min="${gunAd(new Date())}"></label><button class="btn s">Sınavı ekle</button></form><button class="btn" data-a="kapat">Kapat</button>`); },
  oneriEkle: v => { const u = KATALOG.find(x => x.id === v), m = meta(); m.sinav = [...(m.sinav || []), { d: u.ders, t: u.sinav }]; metaYaz(m); ciz(); scrollTo(0, 0); tost('Sınav takvime eklendi.'); },
  haftaEkle: () => { const m = meta(), E = haftaEksik(m); m.sinav = [...(m.sinav || []), ...E.map(({ d, t }) => ({ d, t }))]; metaYaz(m); ciz(); scrollTo(0, 0); tost(`${E.length} sınav takvime eklendi.`); },
  haftaYok: () => { const m = meta(), H = SINAV_HAFTASI; m.sinavRed = [...(m.sinavRed || []), H.id, ...KATALOG.filter(u => u.sinav && H.L.some(s => s.d === u.ders && s.t === u.sinav)).map(u => u.id)]; metaYaz(m); ciz(); },
  oneriYok: v => { const m = meta(); m.sinavRed = [...(m.sinavRed || []), v]; metaYaz(m); ciz(); },
  sinavSil: v => { const m = meta(); m.sinav = (m.sinav || []).filter(s => s.d + '|' + s.t !== v); metaYaz(m); ciz(); IS.sinav(); },
  dosya: async () => {
    const f = new File([JSON.stringify(veri(A))], `tekrar-ussu-${gunAd(new Date())}.json`, { type: 'application/json' });
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); yedeklendi(); $('#pen').close(); return ciz(); } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); yedeklendi(); $('#pen').close(); ciz(); tost('Yedek dosyası indirildi.');
  },
  kod: async () => { const k = await kodYap(A); try { await navigator.clipboard.writeText(k); yedeklendi(); $('#pen').close(); ciz(); tost('Yedek kodu kopyalandı. Bir nota ya da mesaja yapıştırıp sakla.'); } catch { pen(`<h2>Yedek kodun</h2><p>Hepsini seçip kopyala.</p><textarea rows="6" readonly>${k}</textarea><div class="lst"><button class="btn" data-a="kapat">Kapat</button></div>`); $('#pen textarea').select(); } },
  yukleAc: () => pen(`<h2>Yedekten geri yükle</h2><p>Yedek dosyasını seç ya da kodu yapıştır.</p><div class="lst"><label class="btn s">Dosya seç<input type="file" id="dsy" accept=".json,application/json" style="position:absolute;opacity:0;width:1px;height:1px"></label><textarea id="kd" rows="4" placeholder="TU2.…" aria-label="Yedek kodu"></textarea><button class="btn" data-a="kodYukle">Kodu yükle</button></div><button class="btn" data-a="kapat">Kapat</button>`),
  kodYukle: () => yukle($('#kd').value),
  kur: async () => { if (KUR) { $('#pen').close(); KUR.prompt(); KUR = null; return; } pen(`<h2>Telefona ekle</h2><p><b>iPhone, iPad:</b> Safari’de Paylaş düğmesine bas, “Ana Ekrana Ekle”yi seç.</p><p><b>Android:</b> Chrome’da ⋮ menüsünden “Ana ekrana ekle” ya da “Uygulamayı yükle”yi seç.</p><p>iPhone’da ana ekrandaki uygulama ayrı kayıt tutar. Önce ekle, sonra çalışmaya oradan başla; ilerlemen varsa yedekle taşı.</p><button class="btn" data-a="kapat">Kapat</button>`); },
  kilitle: () => { TU_KILIT.kilitle(); prjCiz(); tost('Proje rehberleri kilitlendi.'); },
  silSor: () => pen(`<h2>${kac(A.ad)} silinsin mi?</h2><p>Bu profilin bütün ilerlemesi bu cihazdan silinir ve geri alınamaz. Önce yedek almak isteyebilirsin.</p><div class="sr"><button class="btn t" data-a="sil">Profili sil</button><button class="btn" data-a="yedek">Yedek al</button><button class="btn" data-a="kapat">Vazgeç</button></div>`),
  sil: () => { veriSil(A.id); L = L.filter(p => p.id !== A.id); koy('tu:profiller', L); $('#pen').close(); sec(null); tost('Profil silindi.'); },
};
Object.assign(IS, PROGRAM_IS);
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) IS[b.dataset.a]?.(b.dataset.v); });
document.addEventListener('change', e => { if (e.target.id === 'dsy' && e.target.files[0]) e.target.files[0].text().then(yukle); });
document.addEventListener('submit', e => {
  if (e.target.id === 'sf') { e.preventDefault(); const f = new FormData(e.target), d = f.get('d'), t = f.get('t'); if (!/^\d{4}-\d\d-\d\d$/.test(t) || gunSay(t) < 0) return tost('Bugün ya da sonrası için bir tarih seç.'); const m = meta(); m.sinav = [...(m.sinav || []).filter(s => gunSay(s.t) > -60 && !(s.d === d && s.t === t)), { d, t }]; metaYaz(m); ciz(); return IS.sinav(); }
  if (e.target.id !== 'pf') return; e.preventDefault(); const f = new FormData(e.target), ad = adTemiz(f.get('ad')), id = e.target.dataset.id, uy = t => { $('#uy').textContent = t; $('#uy').hidden = false; e.target.elements.ad.focus(); };
  if ((ad.match(/\p{L}/gu) || []).length < 2) return uy('Adını en az iki harfle yaz.');
  if (L.some(p => p.id !== id && p.ad.toLocaleLowerCase('tr') === ad.toLocaleLowerCase('tr'))) return uy('Bu adla bir profil var. Başka bir ad ya da takma ad yaz.');
  const p = { id: id || Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ad, av: +f.get('av'), sinif: +f.get('sinif') };
  const y = id ? L.map(x => x.id === id ? p : x) : [...L, p]; if (!koy('tu:profiller', y)) return; L = y; if (!id) koy('tu:m:' + p.id, { surum: SURUMLER[0].no }); navigator.storage?.persist?.(); sec(p.id);
});
addEventListener('pageshow', e => { if (e.persisted) { L = al('tu:profiller', []); A = al2(); ciz(); } });
/* gün değişince ya da başka sekmede görev bitince program yenilenir; açık pencere ve yazılan ad bozulmaz */
addEventListener('storage', e => { if (A && e.key?.includes(A.id)) kirli = true; });
const tazele = () => { if (A && !document.hidden && (kirli || cizilen !== gunAd(new Date())) && !$('#pen').open && !$('#pf') && !$('#klts')?.value && !TU_ZAMAN.acikMi()) { const y = scrollY; ciz(); scrollTo(0, y); } };
document.addEventListener('visibilitychange', tazele); setInterval(tazele, 60000);
ciz();
/* ana ekrana eklenen uygulama günlerce açık kalabilir: öne gelince yeni sürüm aranır, varsa sayfa yenilenir */
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  const acilis = Date.now(), vardi = !!navigator.serviceWorker.controller;
  /* updateViaCache: sürüm numarası (surumler.js) da ağdan okunsun, eski sürümün önbelleği hemen silinsin */
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => { }); }));
  const mesgul = () => $('#pen').open || $('#pf') || TU_ZAMAN.acikMi() || window.TU_KONSOL && TU_KONSOL.hal() !== 'kapali';
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (vardi && Date.now() - acilis > 6e4 && !mesgul()) location.reload(); });
}
