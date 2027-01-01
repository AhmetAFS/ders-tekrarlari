/* Çalışma programı ekranları: ana ekrandaki bugün kartı, bütün program sayfası, ayarlar, telefon takvimi dosyası.
   Hesap plan.js içinde. Bu dosya app.js'den önce yüklenir ve onun yardımcılarını (meta, oku, pen, tost, IS…) kullanır. */
let PLN = null; // son kurulan program
function plan() { const m = meta(), b = gunAd(new Date()), P = planKur(m, oku(A), A.sinif, b); if (planSabitle(m, P, oku(A), A.sinif, b)) metaYaz(m); return PLN = P; }
const gorevUrl = x => x.k === 'defter' ? '' : x.k === 'yanlis' ? `gunluk/?p=${A.id}#g=u-${x.us.join('.')}` : `apps/${x.u.id}/?p=${A.id}#g=${x.k}`;
const gorevBul = id => PLN?.S.flatMap(s => s.L).find(x => x.id === id);
const gunTam = t => { const n = gunSay(t), s = tarih(t, { day: 'numeric', month: 'long', weekday: 'long' }); return n === 0 ? 'Bugün, ' + s : n === 1 ? 'Yarın, ' + s : s; };
const saatYaz = d => `${String(d.getHours()).padStart(2, '0')}.${String(d.getMinutes()).padStart(2, '0')}`;
const MOLA_DK = 16, MOLA_ARA = 30, SURE_ENCOK = 240;
/* kaçıncı görevden sonra mola gelir: yaklaşık her 30 dakikada bir, son görevden sonra yok */
const molalar = L => { const M = new Set(); let n = 0; L.forEach((x, i) => { n += x.dk; if (n >= MOLA_ARA && i < L.length - 1) { M.add(i); n = 0; } }); return M; };
const sureDugme = (v, n, ad) => `<span class="sure" role="group" aria-label="${ad}"><button type="button" data-a="sure" data-v="${v}|-10" aria-label="${ad}, 10 dakika azalt"${n <= 0 ? ' disabled' : ''}>−</button><b>${n ? n + ' dk' : 'Yok'}</b><button type="button" data-a="sure" data-v="${v}|10" aria-label="${ad}, 10 dakika artır"${n >= SURE_ENCOK ? ' disabled' : ''}>+</button></span>`;
/* görev satırı; tip 'b' ana ekranda doğrudan başlatır, 'p' program sayfasında seçenekleri açar */
function gorevSatir(x, tip) {
  const ic = `<i aria-hidden="true">${x.ok ? '✓' : ''}</i><span><b>${kac(x.ad)}</b><small>${kac(x.d)}${x.u ? ', ' + kac(x.u.ad) : x.k === 'yanlis' ? ', karışık sorular' : ', defter ve kitap'}${x.z && !x.ok ? '. Bir daha dene' : ''}</small></span><em>${x.ok ? '<span class="gz">Bitti, </span>' : ''}${x.dk} dk</em>`, u = gorevUrl(x);
  return `<li class="${x.ok ? 'ok' : ''}">${tip === 'b' && u ? `<a href="${u}">${ic}</a>` : `<button type="button" data-a="gorev" data-v="${kac(x.id)}">${ic}</button>`}</li>`;
}
/* süre yetmiyorsa hangi dersten kaç görev açıkta kaldığını ve ne kadar eklemek gerektiğini söyler */
function sigMetin(P) {
  if (!P.sig.length) return ''; const D = {}; P.sig.forEach(x => { D[x.d] = (D[x.d] || 0) + 1; }); const L = Object.entries(D);
  return `${L.length > 1 ? `Bu süreyle ${P.sig.length} görev sığmıyor: ${L.map(([d, n]) => `${d} ${n}`).join(', ')}.` : `${L[0][0]} için ${L[0][1]} görev sığmıyor.`} ${P.ek ? `Günde ${P.ek} dakika eklersen hepsi yetişir.` : 'Program önce en gerekli görevleri aldı.'}`;
}
const sigNot = P => P.sig.length ? `<div class="sgm" role="note"><p>${kac(sigMetin(P))}</p>${P.ek ? `<button type="button" class="btn" data-a="sureEk" data-v="${P.ek}">Günde ${P.ek} dakika ekle</button>` : ''}</div>` : '';

/* ana ekran: bugünün kartı */
function programKart(P) {
  const t = gunAd(new Date()), L = P.G[0]?.L || [], kl = L.filter(x => !x.ok), dk = gunDk(P.A, t), bs = (meta().sinav || []).filter(s => s.t === t).map(s => s.d), M = molalar(L), cikti = new Date().getHours() >= 15; // okuldan sonra sınav bitmiştir
  if (!P.S.length) return bs.length ? `<section class="prg"><h2>${cikti ? `${kac(bs.join(' ve '))} sınavın bitti` : `Bugün ${kac(bs.join(' ve '))} sınavın var`}</h2><p>${cikti ? `Geçmiş olsun ${kac(A.ad)}. Takvimindeki bütün sınavlar tamam.` : `Başarılar ${kac(A.ad)}!`}</p></section>` : '';
  const sure = kl.reduce((a, x) => a + x.dk, 0), mn = molalar(kl).size, bas = haftaSonu(t) ? P.A.bs : P.A.bi, simdi = new Date(), b = new Date(); if (bas) b.setHours(...bas.split(':').map(Number), 0, 0); const sonra = bas && b > simdi, bt = new Date((sonra ? b : simdi).getTime() + (sure + mn * MOLA_DK) * 6e4);
  return `<section class="prg" aria-labelledby="prgb"><div class="pbs"><div><h2 id="prgb">Bugünün programı</h2><p>${bs.length ? `${kac(bs.join(' ve '))} sınavın ${cikti ? 'bitti, geçmiş olsun' : 'bugün, başarılar'}! ` : ''}${L.length ? L.length === kl.length ? `${L.length} görev seni bekliyor` : kl.length ? `${L.length} görevin ${L.length - kl.length} tanesi bitti` : `${L.length} görevin hepsi bitti` : dk ? 'Bugüne görev düşmedi' : 'Bugün çalışma yok'}</p></div>${sureDugme(t, dk, 'Bugünün süresi')}</div>
  ${L.length ? `<ol class="gl">${L.map((x, i) => gorevSatir(x, 'b') + (M.has(i) ? `<li class="ml"><span>Mola, ${MOLA_DK} dakika</span></li>` : '')).join('')}</ol>` : ''}
  ${kl.length ? `<p class="bts">${sonra ? `Başlangıç ${saatYaz(b)}, tahmini bitiş ${saatYaz(bt)}` : `Şimdi başlarsan tahmini bitiş ${saatYaz(bt)}`}${mn ? `, ${mn} mola dahil` : ''}.</p>` : L.length ? '<p class="bts">Bugünün görevleri bitti. Devam etmek istersen süreyi artır, yarının görevlerinden gelir.</p>' : ''}
  ${sigNot(P)}<a class="btn" href="#program">Bütün programı aç</a></section>`;
}
/* ana ekranın büyük kartı: sıradaki görev; bugünün görevi yoksa '' döner ve eski kart kalır */
function gorevKart(P) {
  const L = P.G[0]?.L || [], x = L.find(x => !x.ok); if (!L.length) return '';
  if (!x) { const y = P.G[1]; return `<a class="devam bitti" style="--r:#1f6b3b" href="#program">${SIMGE.kupa}<h1>Bugünlük tamam</h1><p>${L.length} görev, ${P.G[0].dk} dakika. ${y?.L.length ? `Yarın ${y.L.length} görev var.` : 'Dinlenmeyi hak ettin.'}</p><span class="git">Programı gör</span></a>`; }
  const n = gunSay(x.t), alt = `${kac(x.d)} sınavın ${kalan(n)}. ${kac(x.ack)}, yaklaşık ${x.dk} dakika.`, u = gorevUrl(x), r = x.u?.resim;
  return `<${u ? `a href="${u}"` : `button type="button" data-a="gorev" data-v="${kac(x.id)}"`} class="devam${r ? ' rs' : ''}" style="--r:${x.u?.renk || '#1d4f7a'}">${r ? `<img src="${r}" alt="">` : x.u ? simge(x.u) : SIMGE.defter}<h1>${x.u ? kac(x.ad) : `${kac(x.d)}: ${kac(x.ad.toLocaleLowerCase('tr'))}`}</h1><p>${alt}</p><span class="git">Başla</span></${u ? 'a' : 'button'}>`;
}

/* ---- bütün program ---- */
function program() {
  const P = plan(), A0 = P.A, m = meta(), SN = Object.groupBy ? Object.groupBy(m.sinav || [], s => s.t) : (m.sinav || []).reduce((a, s) => { (a[s.t] ||= []).push(s); return a; }, {}), hep = P.S.flatMap(s => s.L), bit = hep.filter(x => x.ok).length, sn = P.S[P.S.length - 1], izin = 'Notification' in window ? Notification.permission : '';
  const ozet = !P.S.length ? 'Takvimde sınav yok. Sınavlarını ekle, hangi gün ne çalışacağını program hazırlasın.' : `${P.S.length} sınav, ${hep.length} görev. ${bit ? `${bit} tanesi bitti` : ''}${P.sig.length ? (bit ? '.' : '') : bit === hep.length ? ', hazırsın!' : `${bit ? ', kalanların hepsi' : 'Hepsi'} sınavlardan önce yetişiyor.`}`;
  $('#ana').innerHTML = `<div class="veli prs"><a class="geri" href="#">Ana ekrana dön</a><h1>Çalışma programı</h1><p class="acik">${ozet}</p>${P.S.length ? '' : '<p><button class="btn s" data-a="sinav">Sınav takvimini aç</button></p>'}${sigNot(P)}
  <section><h2>Günlük süre</h2><div class="ayr"><div><span>Hafta içi</span>${sureDugme('hi', A0.hi, 'Hafta içi süresi')}</div><div><span>Hafta sonu</span>${sureDugme('hs', A0.hs, 'Hafta sonu süresi')}</div></div><p class="acik">Süre değişince program yeniden kurulur, biten görevler yerinde kalır. Tek bir günü aşağıdan ayrıca değiştirebilirsin.</p></section>
  ${P.S.length ? `<section><h2>Günler</h2><p class="acik">Bir göreve dokun: başlat ya da başka güne al.</p><div class="gnr">${P.G.map(g => { const s = SN[g.t]; return `<article class="gun${gunSay(g.t) === 0 ? ' bu' : ''}"><div class="pbs"><div><h3>${gunTam(g.t)}</h3><p>${g.L.length ? `${g.L.length} görev, ${g.dk} dakika` : g.cap ? 'Görev yok, serbestsin' : 'Çalışma yok'}</p></div>${sureDugme(g.t, g.cap, gunTam(g.t) + ' süresi')}</div>${s ? `<p class="sng">${kac(s.map(x => x.d).join(' ve '))} sınavı</p>` : ''}${g.L.length ? `<ol class="gl">${g.L.map(x => gorevSatir(x, 'p')).join('')}</ol>` : ''}</article>`; }).join('')}<article class="gun sonu"><h3>${gunTam(sn.t)}</h3><p class="sng">${kac(P.S.filter(s => s.t === sn.t).map(s => s.d).join(' ve '))} sınavı</p><p>Program burada bitiyor.</p></article></div></section>
  ${P.sig.length ? `<section><details class="sgd"><summary>Sığmayan görevler (${P.sig.length})</summary><ol class="gl">${P.sig.map(x => gorevSatir(x, 'p')).join('')}</ol></details></section>` : ''}
  <section><h2>Sınavlara hazırlık</h2><ul class="dl">${P.S.map(s => { const n = s.L.length, b = s.L.filter(x => x.ok).length, U = [...new Set(s.L.map(x => x.u?.ad).filter(Boolean))]; return `<li><span><b>${kac(s.d)}</b><small>${tarih(s.t, { day: 'numeric', month: 'long', weekday: 'long' })}, ${kalan(gunSay(s.t))}. ${U.length ? kac(U.join(', ')) : 'Defterden çalışma'}</small></span><button type="button" class="btn" data-a="sinavAyar" data-v="${kac(s.d)}|${s.t}" aria-label="${kac(s.d)} sınavının çalışmalarını değiştir">Değiştir</button><small>${!n ? 'Görev seçilmedi' : b === n ? 'Bütün görevler bitti' : b ? `${n} görevin ${b} tanesi bitti` : `${n} görev, henüz başlanmadı`}</small><b class="cb" aria-hidden="true"><i style="width:${n ? b / n * 100 : 0}%"></i></b></li>`; }).join('')}</ul><button class="btn" data-a="sinav">Sınav takvimini aç</button></section>` : ''}
  <section><h2>Çalışma saati ve uyarı</h2><form class="sat" id="pa"><label>Hafta içi başlama<input type="time" name="bi" value="${kac(A0.bi)}"></label><label>Hafta sonu başlama<input type="time" name="bs" value="${kac(A0.bs)}"></label><label>Çalışılacak cihaz<select name="ch">${Object.entries(TU_ZAMAN.CIHAZ).map(([k, v]) => `<option value="${k}"${k === A0.ch ? ' selected' : ''}>${v[0]}</option>`).join('')}</select></label>
  <label class="sec"><input type="checkbox" name="uy"${A0.uy ? ' checked' : ''}><span>Saat gelince uyar</span></label></form>
  <p class="acik">Uyarı, Tekrar Üssü ya da bir çalışma açıkken çıkar. Hafta sonu saati boşsa hafta sonu uyarı gelmez. Sayfa kapalıyken de haber almak için saatleri telefon takvimine ekle.</p>
  <div class="sr"><button class="btn s" data-a="takvim">Telefon takvimine ekle</button><button class="btn" data-a="uyariDene">Uyarıyı dene</button><button class="btn" data-a="alarmDene">Mola alarmını dinle</button>${izin === 'default' ? '<button class="btn" data-a="bildirim">Bildirimlere izin ver</button>' : ''}</div>${izin === 'denied' ? '<p class="acik">Bu tarayıcıda bildirimler kapalı. Sayfa arka plandayken uyarı yalnızca sesle gelir.</p>' : ''}</section></div>`;
}
/* ayarı değiştirir, ekranı aynı yerde yeniler; geçmiş günlerin ayarları temizlenir */
function planDegis(f, odak) {
  const m = meta(), P = planAyar(m), b = gunAd(new Date()), yeni = o => Object.fromEntries(Object.entries(o).filter(([k, v]) => (/^\d{4}-/.test(k) ? k : v) >= b)); P.gun = yeni(P.gun); P.sab = yeni(P.sab); f(P); m.plan = P; if (!metaYaz(m)) return;
  const y = scrollY; ciz(); scrollTo(0, y); if (odak) { const e = $(odak); (e?.disabled ? e.parentElement.querySelector('button:not(:disabled)') : e)?.focus({ preventScroll: true }); }
}
const sureSinir = n => Math.max(0, Math.min(SURE_ENCOK, n));

/* ---- telefon takvimi: dört haftalık çalışma saati, her güne ayrı mesaj ---- */
function takvimMetni(ad, P, ilk, simdi = new Date(), adres = new URL('./', location.href).href) {
  const kod = new TextEncoder(), yaz = s => s.replace(/[\\;,]/g, c => '\\' + c).replace(/\n/g, '\\n'), iki = n => String(n).padStart(2, '0');
  /* satır 75 baytı geçemez; devamı boşlukla başlar */
  const katla = s => { let o = '', n = 0; for (const c of s) { const b = kod.encode(c).length; if (n + b > 74) { o += '\r\n '; n = 1; } o += c; n += b; } return o; };
  const an = d => `${d.getFullYear()}${iki(d.getMonth() + 1)}${iki(d.getDate())}T${iki(d.getHours())}${iki(d.getMinutes())}00`, damga = simdi.toISOString().replace(/[-:]|\.\d+/g, ''), S = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Tekrar Ussu//Calisma Programi//TR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Çalışma saati'];
  let n = 0;
  for (let i = 0; i < 28; i++) {
    const g = new Date(simdi.getFullYear(), simdi.getMonth(), simdi.getDate() + i), t = gunAd(g), s = haftaSonu(t) ? P.bs : P.bi, dk = gunDk(P, t); if (!s || !dk) continue;
    const [sa, d] = s.split(':').map(Number), b = new Date(g.getFullYear(), g.getMonth(), g.getDate(), sa, d), son = new Date(b.getTime() + Math.max(30, dk) * 6e4); if (b <= simdi) continue;
    const [bs, mt] = TU_ZAMAN.mesaj(ilk + n++, ad, P.ch);
    S.push('BEGIN:VEVENT', `UID:${A.id}-${t}@tekrar-ussu`, `DTSTAMP:${damga}`, `DTSTART:${an(b)}`, `DTEND:${an(son)}`, `SUMMARY:${yaz(bs)}`, `DESCRIPTION:${yaz(mt + '\n' + adres)}`, `URL:${adres}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${yaz(bs)}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT');
  }
  S.push('END:VCALENDAR'); return { n, metin: S.map(katla).join('\r\n') + '\r\n' };
}

/* ---- veli özeti: planlanan ve biten görevler, geride kalan ders ---- */
function programVeli(P) {
  const G = [...P.A.gec, P.A.bugun].filter(x => x?.n).slice(-7).reverse(), ID = new Map(P.S.flatMap(s => s.L).map(x => [x.id, x])), D = {};
  P.A.gec.slice(-14).forEach(g => (g.e || []).forEach(id => { const x = ID.get(id); if (x && !x.ok) (D[x.d] ||= new Set()).add(id); })); const ger = Object.entries(D).sort((a, b) => b[1].size - a[1].size)[0];
  return `<section><h2>Çalışma programı</h2>${G.length ? `<ul class="dl">${G.map(x => `<li><span><b>${gunSay(x.t) === 0 ? 'Bugün' : tarih(x.t, { day: 'numeric', month: 'long', weekday: 'long' })}</b><small>${x.n} görev planlandı</small></span><em>${x.b} / ${x.n}</em><b class="cb" aria-hidden="true"><i style="width:${x.b / x.n * 100}%"></i></b></li>`).join('')}</ul>` : '<p>Henüz programlı bir çalışma günü yok.</p>'}
  ${ger ? `<p class="grd"><b>Geride kalan ders: ${kac(ger[0])}.</b> Günü geçen ${ger[1].size} görev yapılmadı, sonraki günlere dağıtıldı.</p>` : ''}${P.sig.length ? `<p class="grd">${kac(sigMetin(P))}</p>` : ''}<a class="btn" href="#program">Programı aç</a></section>`;
}

let denenen = 0;
const PROGRAM_IS = {
  sure: v => { const [k, d] = v.split('|'); planDegis(P => { if (k.length === 2) return P[k] = sureSinir(P[k] + +d); const n = sureSinir(gunDk(P, k) + +d), g = { ...P.gun, [k]: n }; if (n === (haftaSonu(k) ? P.hs : P.hi)) delete g[k]; P.gun = g; }, `[data-a=sure][data-v="${v}"]`); },
  sureEk: v => { planDegis(P => { const e = n => n ? sureSinir(n + +v) : 0; P.hi = e(P.hi); P.hs = e(P.hs); P.gun = Object.fromEntries(Object.entries(P.gun).map(([t, n]) => [t, e(n)])); }); tost(`Hafta içi ve hafta sonu süresine ${v} dakika eklendi.`); },
  gorev: id => {
    const x = gorevBul(id); if (!x) return; const u = gorevUrl(x), aks = gunEkle(x.t, -1), b = gunAd(new Date()), yer = PLN.G.find(g => g.L.some(y => y.id === id))?.t, sab = PLN.A.sab[id];
    pen(`<h2 tabindex="-1" autofocus>${kac(x.d)}: ${kac(x.ad)}</h2><p>${x.ok ? 'Bu görev bitti.' : `${kac(x.ack)}, yaklaşık ${x.dk} dakika.`} ${x.k === 'defter' && !x.ok ? 'Notlarını oku, birkaç örnek soru çöz, takıldıklarının yanına yıldız koy. Bitince buraya dönüp “Bitirdim”e bas.' : x.u ? kac(x.u.ad) + ' içinde açılır.' : x.k === 'yanlis' && !x.ok && b < gunEkle(x.t, -3) ? 'Yeni yanlışların da gelsin diye sınavdan önceki üç günde yapılınca sayılır. Şimdi alıştırma olarak çözebilirsin.' : ''}</p>
    <div class="lst">${u ? `<a class="btn s" href="${u}">${x.ok ? 'Yeniden aç' : 'Başla'}</a>` : `<button class="btn s" data-a="defter" data-v="${kac(id)}">${x.ok ? 'Bitmedi olarak işaretle' : 'Bitirdim'}</button>`}</div>
    ${x.ok ? '' : `<label class="tas">Hangi gün yapılsın?<select id="tasi" data-id="${kac(id)}"><option value="">Program seçsin${yer && !sab ? ` (${tarih(yer, { day: 'numeric', month: 'long' })})` : ''}</option>${PLN.G.filter(g => g.t >= b && g.t <= aks).map(g => `<option value="${g.t}"${sab === g.t ? ' selected' : ''}>${gunTam(g.t)}, ${g.dk}/${g.cap} dk</option>`).join('')}</select></label>`}<button class="btn" data-a="kapat">Kapat</button>`);
  },
  defter: id => { const x = gorevBul(id); $('#pen').close(); planDegis(P => { const y = { ...P.yap }; if (y[id]) delete y[id]; else y[id] = gunAd(new Date()); P.yap = y; }); if (x && !x.ok) tost('Görev tamamlandı.'); },
  sinavAyar: e => {
    const [d, t] = e.split('|'), P = PLN.A, { U, S } = planUyg({ d, t }, P, A.sinif), n = P.df[e] ?? (S.length ? 0 : 3);
    pen(`<h2 tabindex="-1" autofocus>${kac(d)} sınavı</h2><p>${tarih(t, { day: 'numeric', month: 'long', weekday: 'long' })}. Programda hangileri olsun?</p><form id="ef" data-e="${kac(e)}">${U.map(u => `<label class="sec"><input type="checkbox" name="u" value="${u.id}"${S.includes(u) ? ' checked' : ''}><span><b>${kac(u.ad)}</b><small>${u.sinif}. sınıf. ${kac(u.konu)}</small></span></label>`).join('')}<label class="tas">Defterden çalışma<select name="n">${[0, 1, 2, 3, 4, 5, 6, 8].map(i => `<option value="${i}"${i === n ? ' selected' : ''}>${i ? `${i} kez, yirmişer dakika` : 'Yok'}</option>`).join('')}</select></label><div class="yap"><button class="btn s">Kaydet</button> <button type="button" class="btn" data-a="kapat">Vazgeç</button></div></form>`);
  },
  takvim: () => {
    const m = meta(), T = takvimMetni(A.ad, planAyar(m), m.uyari?.i || 0); if (!T.n) return tost('Önce bir başlama saati seç ve günlük süreyi sıfırdan büyük yap.');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([T.metin], { type: 'text/calendar;charset=utf-8' })); a.download = 'calisma-saati.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2e4);
    pen(`<h2 tabindex="-1" autofocus>Takvim dosyası hazır</h2><p>Dört haftalık ${T.n} çalışma saati var, her günün mesajı farklı. İnen <b>calisma-saati.ics</b> dosyasını aç ve takvime ekle.</p><p>Uyarının telefonda çıkması için bu sayfayı telefonda açıp dosyayı orada indir. Bazı takvimler kendi hatırlatma süresini kullanır; olayın bildirimini “başlangıçta” yap.</p><button class="btn" data-a="kapat">Kapat</button>`);
  },
  uyariDene: () => TU_ZAMAN.uyariDene(denenen++), alarmDene: () => { TU_ZAMAN.alarmDinle(); tost('Alarm beş saniye çalacak.'); },
  bildirim: async () => { try { const r = await Notification.requestPermission(); ciz(); tost(r === 'granted' ? 'Bildirimler açıldı. Sayfa arka plandayken de haber veririz.' : 'Bildirim izni verilmedi.'); } catch { tost('Bu tarayıcı bildirimleri desteklemiyor.'); } },
};
document.addEventListener('change', e => {
  const x = e.target; if (x.id === 'tasi') { const id = x.dataset.id, t = x.value; $('#pen').close(); planDegis(P => { const s = { ...P.sab }; t ? s[id] = t : delete s[id]; P.sab = s; }); return tost(t ? `Görev taşındı: ${gunTam(t)}.` : 'Günü yine program seçecek.'); }
  if (x.form?.id !== 'pa') return; planDegis(P => { if (x.name === 'uy') P.uy = x.checked ? 1 : 0; else P[x.name] = x.value; }, `#pa [name=${x.name}]`); TU_ZAMAN.bak();
});
document.addEventListener('submit', e => {
  if (e.target.id === 'pa') return e.preventDefault(); if (e.target.id !== 'ef') return; e.preventDefault(); const f = new FormData(e.target), k = e.target.dataset.e; $('#pen').close();
  planDegis(P => { P.uyg = { ...P.uyg, [k]: f.getAll('u') }; P.df = { ...P.df, [k]: +f.get('n') }; }); tost('Program yeniden kuruldu.');
});
