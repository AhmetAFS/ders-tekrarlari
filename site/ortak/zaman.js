/* Mola düğmesi ve çalışma saati uyarısı. Ana ekran doğrudan, uygulamalar kopru.js üzerinden yükler.
   Görünüm gölge ağacında durur: uygulamanın stili buraya, buradaki stil uygulamaya karışmaz.
   Düğmenin önündeki titanyum kapı, rakam klavyesi ve anahtar konsol.js içindedir; buradan yüklenir. Mola yalnızca oradaki kırmızı düğmeyle başlar: bas().
   Kayıt tu:m içinde: mola { b: başlangıç, s: bitiş } · uyari { t: gösterildiği gün, i: kaç mesaj gösterildi, e: ertelendiyse yeniden çıkacağı an, k: kapatıldı }
   kur({ id, ad, kok, oku, yaz, ham, durdur, surdur, uyg, ilk }) profil değişince yeniden çağrılabilir; kur(null) düğmeyi gizler.
   ilk() sıradaki görevi verir: { ad, dk, url } ya da sayfası yoksa { ad, dk, ac: pencereyi açan işlev }.
   Sayfanın ayarları, html öğesinde CSS değişkeni olarak: --tu-mola: none küçük ve dokunmatik ekranda düğmeyi gizler (maç sırasında, TU.molaGizle), --tu-mola-alt düğmeyi yukarı taşır (alt menü varsa).
   --tu-mola-yer düğmenin sağda kapladığı genişliktir; alta yapışan düğmeler buna göre yer bırakır. */
window.TU_ZAMAN = (() => {
  const W = window, D = document, BURA = D.currentScript.src, MOLA = (15 * 60 + 59) * 1000, ERTELE = 10;
  let K = null, kok = null, $ = null, acik = false, bitti = false, yut = false, sonEl = Date.now(), gizli = 0, saat = 0, baslik = '', kaydir = 0, tamEkran = false, uyanik = null, uzak = false;
  const ham = () => K?.ham || W, kac = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const iki = n => String(n).padStart(2, '0'), gunYazi = d => `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`, saatYazi = d => `${iki(d.getHours())}.${iki(d.getMinutes())}`;
  const degis = f => { const m = K.oku(); f(m); K.yaz(m); };

  /* ---- mesajlar: her uyarıda sıradaki gelir. i/n/e/in: cihazın -i, yalın, -e ve -in hâli; büyük harfli olan cümle başı ---- */
  const CIHAZ = {
    baba: ['Babanın bilgisayarı', 'babanın bilgisayarını', 'babanın bilgisayarına', 'babanın bilgisayarının'], anne: ['Annenin bilgisayarı', 'annenin bilgisayarını', 'annenin bilgisayarına', 'annenin bilgisayarının'],
    pc: ['Bilgisayar', 'bilgisayarı', 'bilgisayara', 'bilgisayarın'], tablet: ['Tablet', 'tableti', 'tablete', 'tabletin'], telefon: ['Telefon', 'telefonu', 'telefona', 'telefonun'],
  };
  const MESAJ = [
    c => [`${c.ad}, çalışma zamanı geldi!`, `${c.I} aç ve çalış. Üs seni bekliyor.`],
    c => ['Bu bir tatbikat değildir!', `Tekrar ediyorum, bu bir tatbikat değildir. ${c.ad}, hemen ${c.i} aç ve görevine başla.`],
    c => ['Kontrol kulesinden pilota', `${c.ad}, kalkış izni verildi. ${c.I} aç, kemerini bağla. İlk görev pistte bekliyor.`],
    c => ['Kayıp kahraman aranıyor', `Adı ${c.ad}. En son koltukta görüldü. Gören olursa ${c.e} kadar eşlik etsin.`],
    c => ['Gizli görev dosyası açıldı', `Ajan ${c.ad}, hedefin ${c.n}. Ekipmanın aklın ve bir bardak su. Bu mesaj kendini yok etmeyecek, o yüzden kıpırda.`],
    c => ['Sorular toplantı yaptı', `“${c.ad} bugün gelmez” diye bahse girmişler. ${c.I} aç, bahsi kaybetsinler.`],
    c => ['Enter tuşu seni sordu', `Bütün gün kimse basmamış, canı sıkılmış. ${c.I} aç da bir selam ver ${c.ad}.`],
    c => ['Üç, iki, bir…', `Roket hazır, yakıt tamam, bir tek pilot eksik. ${c.ad}, ${c.i} aç!`],
    c => ['Erteleme Ejderhası uyandı', `“Beş dakika sonra başlarsın” diye fısıldıyor. Kanma ${c.ad}! ${c.I} aç, ilk soruda kaçacak.`],
    c => ['Son dakika haberi', `${c.ad} ders başına geçti, sorular panikte. Haberi doğrulamak için ${c.i} aç.`],
    c => ['Fırından yeni çıktı', `Bugünün görevleri sıcacık. ${c.ad}, soğumadan ${c.i} aç.`],
    c => ['Bip. Robot raporu', `${c.ad} bulundu. Pil dolu, atıştırmalık yenmiş. Sıradaki işlem: ${c.i} aç. Bip bip.`],
    c => ['Hazine haritası bulundu', `Çarpı işareti tam ${c.in} üstünde. Kazmana gerek yok ${c.ad}, açman yeter.`],
    c => ['Düdük çaldı, maç başladı', `${c.ad} ile Sorular karşı karşıya. Sahaya çıkmak için ${c.i} aç. Tribün ayakta!`],
    c => ['Fırtına yaklaşıyor', `Çember daralıyor ${c.ad}! Güvenli bölge ${c.n}. Koş!`],
    c => ['Laboratuvardan acil çağrı', `Canavar uyandı ve yalnızca doğru cevap yiyor. ${c.ad}, ${c.i} aç, karnı gurulduyor.`],
    c => ['Uzaydan mesaj var', `“Dünyalı ${c.ad}, galaksinin en zor sorularını getirdik.” ${c.I} aç, onlara gününü göster.`],
    c => ['Saat kaç biliyor musun?', `Tam kahraman olma saati. ${c.ad}, ${c.i} aç ve ilk görevi bitir.`],
  ];
  /* n: kaçıncı uyarı, dönen: [başlık, metin] */
  function mesaj(n, ad, ch) {
    const [Ad, i, e, in_] = CIHAZ[ch] || CIHAZ.baba;
    return MESAJ[n % MESAJ.length]({ ad, i, e, in: in_, n: Ad[0].toLocaleLowerCase('tr') + Ad.slice(1), I: i[0].toLocaleUpperCase('tr') + i.slice(1) });
  }

  /* ---- ses: dosya yok, hepsi burada üretilir ---- */
  let ac = null, alarm = null, alarmT = 0, alarmG = null, VERI = null;
  function ses() { const A = ham().AudioContext || W.AudioContext || W.webkitAudioContext; if (!A) return null; try { ac = ac && ac.state !== 'closed' ? ac : new A(); if (ac.state !== 'running') ac.resume().catch(() => { }); } catch { ac = null; } return ac; }
  /* fırlatma alarmı: saniyede bir öten iki sesli boru, arkada yükselip alçalan siren; 6,4 saniyelik kusursuz döngü */
  function alarmVeri(sr) {
    const N = Math.round(sr * 6.4), cev = h => { const t = new Float32Array(2048); let en = 0; for (let i = 0; i < 2048; i++) { h.forEach((g, k) => { t[i] += g * Math.sin(2 * Math.PI * i * (k + 1) / 2048); }); en = Math.max(en, Math.abs(t[i])); } return t.map(x => x / en); };
    const B = cev([.5, .9, 1, .85, .75, .6, .5, .4, .32, .25, .2, .15, .1, .08]), R = cev([1, .5, .35, .2, .12, .08]), v = new Float32Array(N), al = (t, f) => t[(f - Math.floor(f)) * 2048 | 0];
    let p1 = 0, p2 = 0, s1 = 0, s2 = 0; const vurus = N / 4;
    for (let i = 0; i < N; i++) {
      const x = (i % vurus) / sr, t = i / sr; if (i % vurus < 1) p1 = p2 = 0;
      const f = 262 - 70 * Math.exp(-x * 22), zarf = x < 1.05 ? Math.min(1, x / .012) : Math.max(0, 1 - (x - 1.05) / .05), dalga = -Math.cos(2 * Math.PI * t / 6.4);
      p1 += f / sr; p2 += f * 1.0595 / sr; s1 += (560 + 240 * dalga) / sr; s2 += (563.125 + 240 * dalga) / sr;
      v[i] = zarf * (.42 * al(B, p1) + .34 * al(B, p2)) + .15 * (al(R, s1) + al(R, s2));
    }
    /* yankı: iki tur işlenir, ikinci tur alınır; böylece döngünün başı sonuna oturur */
    const o = new Float32Array(N); for (const d of [1117, 1361, 1613].map(d => Math.round(d * sr / 22050))) { const k = new Float32Array(d); let j = 0; for (let n = 0; n < 2 * N; n++) { const y = k[j]; k[j] = v[n % N] * .5 + y * .58; j = (j + 1) % d; if (n >= N) o[n - N] += y; } }
    for (let i = 0; i < N; i++) v[i] = Math.tanh(1.5 * (v[i] + .22 * o[i])) * .86;
    return v;
  }
  function alarmKur(sn) { // sn saniye sonra başlar; ses saatine yazıldığı için sekme arkadayken de gecikmez
    if (!ses()) return; alarmSus(); try { VERI ||= alarmVeri(22050); const b = ac.createBuffer(1, VERI.length, 22050); b.copyToChannel(VERI, 0); alarm = ac.createBufferSource(); alarm.buffer = b; alarm.loop = true; alarmG = ac.createGain(); alarmT = ac.currentTime + Math.max(0, sn); alarmG.gain.setValueAtTime(.25, alarmT); alarmG.gain.linearRampToValueAtTime(1.15, alarmT + 1.5); alarm.connect(alarmG).connect(ac.destination); alarm.start(alarmT); } catch { alarm = null; }
  }
  const alarmSus = () => { if (!alarm) return; const a = alarm, g = alarmG; alarm = null; try { g.gain.cancelScheduledValues(ac.currentTime); g.gain.setTargetAtTime(0, ac.currentTime, .03); a.stop(ac.currentTime + .2); } catch { try { a.stop(); } catch { } } };
  const alarmDinle = () => { alarmKur(0); ham().setTimeout(() => { if (!acik) alarmSus(); }, 4800); };
  function nota(f, t, s, g = .16, tip = 'triangle') { const o = ac.createOscillator(), k = ac.createGain(); o.type = tip; o.frequency.setValueAtTime(f, t); k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(g, t + .015); k.gain.exponentialRampToValueAtTime(.001, t + s); o.connect(k).connect(ac.destination); o.start(t); o.stop(t + s + .05); return o; }
  const boru = () => { if (!ses()) return; const t = ac.currentTime + .05; for (const d of [0, 1.15]) [[523, 0, .16], [659, .15, .16], [784, .3, .16], [1047, .45, .55]].forEach(([f, x, s]) => { nota(f, t + d + x, s); nota(f / 2, t + d + x, s, .05, 'sawtooth'); }); };
  const tikla = () => { if (!ses()) return; const t = ac.currentTime; nota(95, t, .2, .5, 'sine').frequency.exponentialRampToValueAtTime(45, t + .16); nota(1900, t, .03, .12, 'square'); nota(310, t + .05, .05, .1, 'square'); };

  /* ---- görünüm ---- */
  const CUBUK = { a: '10,4 50,4 56,10 50,16 10,16 4,10', b: '56,12 62,18 62,48 56,54 50,48 50,18', c: '56,56 62,62 62,92 56,98 50,92 50,62', d: '10,94 50,94 56,100 50,106 10,106 4,100', e: '4,56 10,62 10,92 4,98 -2,92 -2,62', f: '4,12 10,18 10,48 4,54 -2,48 -2,18', g: '10,49 50,49 56,55 50,61 10,61 4,55' };
  const RAKAM = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'];
  const hane = x => `<g class="hn" transform="translate(${x} 0)">${Object.entries(CUBUK).map(([k, p]) => `<polygon data-c="${k}" points="${p}"/>`).join('')}</g>`;
  const STIL = `
  :host{all:initial}*{box-sizing:border-box}[hidden]{display:none!important}button{font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
  .mb{--b:94px;position:fixed;right:max(14px,env(safe-area-inset-right));bottom:calc(max(14px,env(safe-area-inset-bottom)) + var(--tu-mola-alt,0px));z-index:2147483000;width:var(--b);padding:0;border:0;background:none;touch-action:manipulation;filter:drop-shadow(0 5px 9px rgba(0,0,0,.45));transition:opacity .12s}.mb.giz{opacity:0;pointer-events:none}
  .mb svg{display:block;width:100%;height:auto}
  .mb .kpk{position:absolute;left:17%;right:17%;top:15%;height:calc(var(--b)*.66);border-radius:9%;background:linear-gradient(135deg,rgba(255,255,255,.62),rgba(255,255,255,.1) 34%,rgba(190,225,255,.2) 62%,rgba(255,255,255,.34));border:2px solid rgba(235,245,255,.78);box-shadow:inset 0 0 10px rgba(255,255,255,.35)}
  .mb .kpk::before{content:"";position:absolute;left:22%;right:22%;top:-7px;height:7px;border-radius:3px 3px 0 0;background:#aab3bf}
  .mb b{position:absolute;left:0;right:0;bottom:3px;margin:auto;width:fit-content;padding:1px 9px 2px;border-radius:4px;background:#14161b;color:#ffd21f;font:800 14px/1.25 system-ui,-apple-system,sans-serif;letter-spacing:.09em;white-space:nowrap}
  .mb:focus-visible{outline:3px solid #fff;outline-offset:3px;border-radius:14px;box-shadow:0 0 0 6px #10243a}
  @media(max-width:900px),(pointer:coarse){.mb{display:var(--tu-mola,block)}}
  @media(max-width:640px),(max-height:520px){.mb{--b:70px;right:max(8px,env(safe-area-inset-right));bottom:calc(max(8px,env(safe-area-inset-bottom)) + var(--tu-mola-alt,0px))}.mb b{font-size:12.5px;padding:0 7px 1px;bottom:1px}}
  dialog{border:0;padding:0;margin:0;max-width:none;max-height:none;color:#fff;font:600 18px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
  .say{position:fixed;inset:0;width:100vw;height:100vh;height:100dvh;background:radial-gradient(ellipse at 50% 45%,#3a0306 0,#170102 58%,#070001 100%);overflow:hidden;grid-template-rows:26px 1fr 26px}.say[open]{display:grid}.say::backdrop{background:#070001}
  .say>i{background:repeating-linear-gradient(-45deg,#ffc800 0 22px,#111 22px 44px)}
  .or{display:grid;align-content:center;justify-items:center;gap:clamp(14px,3.5vh,34px);padding:12px max(18px,env(safe-area-inset-right)) 12px max(18px,env(safe-area-inset-left));min-height:0;text-align:center}
  .or h2{margin:0;font-size:clamp(20px,3.4vh,34px);font-weight:800;letter-spacing:.02em;color:#ffb3a8;outline:0}.or p{margin:0;max-width:44ch;color:#ffd9d3;font-size:clamp(17px,2.5vh,24px);text-wrap:balance}
  .rk{display:block;width:min(92vw,150vh);max-height:58vh;overflow:visible;filter:drop-shadow(0 0 18px rgba(255,30,20,.75))}.rk polygon,.rk rect{fill:#ff1d12;opacity:.07}.rk .v{opacity:1}
  .yan{animation:yan 1s linear infinite}@keyframes yan{0%,52%{opacity:1}60%,92%{opacity:.22}100%{opacity:1}}
  .don{font:900 clamp(46px,min(16.5vw,23vh),210px)/1.2 Impact,"Arial Narrow","Roboto Condensed","Arial Black",system-ui,sans-serif;letter-spacing:.01em;color:#ff1d12;text-shadow:0 0 26px rgba(255,30,20,.7);text-transform:none}
  .er{min-height:48px;padding:10px 20px;border-radius:9px;border:2px solid #a33a31;background:transparent;color:#ffd9d3;font-size:17px;font-weight:700}
  .ent{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:4px 18px;padding:14px 24px;border:0;border-radius:12px;background:#f4f1ee;color:#1b0a08;box-shadow:0 7px 0 #a9a19b;text-align:left;font-size:clamp(17px,2.4vh,22px);line-height:1.3;font-weight:700}.ent kbd{font:900 clamp(24px,4vh,36px)/1 system-ui,sans-serif}.ent:active{transform:translateY(5px);box-shadow:0 2px 0 #a9a19b}
  .say :focus-visible{outline:3px solid #fff;outline-offset:4px}.say h2:focus-visible{outline:0}.say .sus{color:#fff;font-weight:800}
  .uy{position:fixed;inset:0;margin:auto;width:min(560px,calc(100vw - 28px));height:fit-content;max-height:calc(100dvh - 28px);overflow:auto;border-radius:18px;background:#10243a;border:4px solid #ffd23f;padding:26px}.uy::backdrop{background:rgba(6,14,28,.74)}
  .uy .ust{display:grid;grid-template-columns:auto 1fr;gap:18px;align-items:center}.uy svg{width:92px;height:92px;animation:sal .5s ease-in-out 6}@keyframes sal{25%{transform:rotate(-9deg)}75%{transform:rotate(9deg)}}
  .uy h2{margin:0;font-size:clamp(25px,6.4vw,35px);line-height:1.12;font-weight:800;letter-spacing:-.02em;text-wrap:balance;outline:0;overflow-wrap:anywhere}.uy p{margin:16px 0 0;font-size:19px;font-weight:500;overflow-wrap:anywhere}.uy .ilk{margin-top:14px;padding:11px 14px;border-radius:10px;background:rgba(255,255,255,.1);font-size:17px}
  .dg{display:flex;flex-wrap:wrap;gap:10px;margin-top:22px}.dg button,.dg a{display:inline-grid;place-items:center;min-height:52px;padding:11px 20px;border-radius:11px;border:2px solid #5b7493;background:transparent;color:#fff;font-size:17px;font-weight:700;text-decoration:none}.dg .s{background:#ffd23f;border-color:#ffd23f;color:#13233a;font-weight:800}.uy :focus-visible{outline:3px solid #fff;outline-offset:3px}
  .bnt{position:fixed;left:0;right:0;top:max(10px,env(safe-area-inset-top));margin:auto;width:fit-content;max-width:calc(100vw - 24px);z-index:2147483001;padding:12px 18px;border-radius:11px;background:#ffd23f;color:#13233a;font:700 16px/1.4 system-ui,-apple-system,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.35)}
  @media(max-width:480px){.uy{padding:20px}.uy .ust{gap:12px}.uy svg{width:64px;height:64px}.dg>*{flex:1 1 100%}}
  @media(max-height:430px){.say{grid-template-rows:12px 1fr 12px}.or{gap:8px}.rk{max-height:46vh}.or p:not(.sus){display:none}}
  @media(prefers-reduced-motion:reduce){.yan{animation-duration:2.6s;animation-timing-function:ease-in-out}.uy svg{animation:none}}
  @media print{.mb,.bnt{display:none}}`;
  const DUGME = `<svg viewBox="0 0 120 132" aria-hidden="true"><defs><pattern id="h" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0h10v20H0z" fill="#ffd21f"/><path d="M10 0h10v20H10z" fill="#15171b"/></pattern><linearGradient id="m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d8794"/><stop offset=".5" stop-color="#4b535e"/><stop offset="1" stop-color="#2f353d"/></linearGradient><linearGradient id="c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2f5f8"/><stop offset=".45" stop-color="#7f8a97"/><stop offset="1" stop-color="#e3e8ee"/></linearGradient><radialGradient id="k" cx=".38" cy=".28" r=".85"><stop offset="0" stop-color="#ff8d7d"/><stop offset=".34" stop-color="#f3231a"/><stop offset=".8" stop-color="#b30a08"/><stop offset="1" stop-color="#7c0404"/></radialGradient></defs>
    <rect x="2" y="2" width="116" height="128" rx="15" fill="#15171b"/><rect x="5" y="5" width="110" height="122" rx="12" fill="url(#h)"/><rect x="16" y="16" width="88" height="88" rx="9" fill="url(#m)" stroke="#15171b" stroke-width="3"/>
    ${[[24, 24], [96, 24], [24, 96], [96, 96]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#c9d0d8" stroke="#2a2f36"/><path d="M${x - 2.500} ${y - 2.500}l5 5" stroke="#4a515b" stroke-width="1.500"/>`).join('')}
    <circle cx="60" cy="61" r="35" fill="url(#c)" stroke="#20242a" stroke-width="2"/><circle cx="60" cy="61" r="29" fill="#1b0605"/><g class="kub"><circle cx="60" cy="63" r="26.500" fill="#6d0303"/><circle cx="60" cy="58" r="26.500" fill="url(#k)"/><ellipse cx="51" cy="46" rx="12" ry="7" fill="#fff" opacity=".5" transform="rotate(-24 51 46)"/></g></svg><span class="kpk"></span><b>MOLA</b>`;
  const MEGAFON = '<svg viewBox="0 0 96 96" aria-hidden="true"><path d="M14 40h16v20H14q-6 0-6-6v-8q0-6 6-6z" fill="#e8402f"/><path d="M30 40 70 16v68L30 60z" fill="#ffd23f"/><path d="M70 16q10 0 10 34T70 84z" fill="#fff"/><path d="M20 60h14l6 22q1 5-4 5h-6q-4 0-5-4z" fill="#b92a1d"/><path d="M86 30l7-6M88 50h8M86 70l7 6" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>';
  function kabuk() {
    if (kok) return; const e = D.createElement('div'); e.id = 'tu-zaman'; kok = e.attachShadow({ mode: 'open' }); $ = s => kok.querySelector(s);
    kok.innerHTML = `<style>${STIL}</style><button type="button" class="mb" aria-label="Mola düğmesi, şifreyle açılır">${DUGME}</button><div class="bnt" role="status" hidden></div>
    <dialog class="say" aria-label="Mola"><i></i><div class="or"></div><i></i></dialog><dialog class="uy" aria-label="Çalışma zamanı"></dialog>`;
    D.documentElement.append(e);
    const yer = W.matchMedia('(max-width:640px),(max-height:520px)'), yerYaz = () => D.documentElement.style.setProperty('--tu-mola-yer', yer.matches ? '88px' : '122px'); yerYaz(); yer.addEventListener?.('change', yerYaz);
    const b = $('.mb'); b.addEventListener('mousedown', o => o.preventDefault()); // odak yazı kutusunda kalır, mola bitince oraya dönülür
    b.addEventListener('pointerenter', () => konsol().catch(() => { })); // ilk yükleme başarısız olduysa yeniden dener
    b.addEventListener('click', o => konsol().then(k => k.tikla(o), () => banti('Mola düğmesi açılamadı. Bağlantını denetleyip yeniden dene.')));
    $('.say').addEventListener('cancel', o => o.preventDefault()); $('.say').addEventListener('close', () => { if (acik && !$('.say').open) $('.say').showModal(); });
    $('.say').addEventListener('click', o => { if (!acik) return; if (sesKapali()) sesAc(); if (o.target.closest('.er,.ent')) molaBitir(); });
    $('.uy').addEventListener('click', o => { const a = o.target.closest('[data-u]')?.dataset.u; if (!a) return; const f = ilkAc; uyariKapat(a === 'e'); if (a === 'b') f?.(); }); $('.uy').addEventListener('cancel', () => uyariKapat());
    for (const t of ['keydown', 'keyup', 'keypress']) W.addEventListener(t, tus, true);
    for (const t of ['pointerdown', 'keydown']) W.addEventListener(t, () => { sonEl = Date.now(); }, { capture: true, passive: true });
    /* tam ekrana geçiş geç biterse sayfa pencerenin üstünde kalır; pencere yeniden açılıp en üste alınır */
    D.addEventListener('fullscreenchange', () => { const d = $('.say'), o = kok.activeElement; if (!acik || !D.fullscreenElement || !d.open) return; d.close(); d.showModal(); o?.focus({ preventScroll: true }); });
    D.addEventListener('visibilitychange', () => { if (D.hidden) return; gizli = 0; if (acik) { tik(); uyanikTut(); } else bak(); });
    W.addEventListener('storage', o => { if (!K || o.key !== 'tu:m:' + K.id) return; const m = K.oku(); if (acik && !m.mola) molaBitir(true); else if (!acik && m.mola?.s > Date.now()) molaGoster(m.mola.s, 'uzak'); if ($('.uy').open && m.uyari?.k) uyariKapat(false, true); });
  }

  /* ---- titanyum kapı: konsol.js. Şifreyi kilit.js sınar, ayarları kasa.js içindedir; ana ekranda ve rehberlerde bu ikisi zaten yüklüdür ---- */
  const yukle = (u, son) => new Promise((ok, red) => { const s = D.createElement('script'); s.src = new URL(u, BURA).href; s.onload = ok; s.onerror = () => { s.remove(); if (son) red(); else ham().setTimeout(() => yukle(u, true).then(ok, red), 700); }; D.head.append(s); });
  let konSoz = null;
  const konsol = () => konSoz ||= Promise.all([['TU_KASA', 'kasa.js'], ['TU_KILIT', 'kilit.js'], ['TU_KONSOL', 'konsol.js']].map(([ad, u]) => W[ad] || yukle(u)))
    .then(() => { TU_KONSOL.kur({ mb: $('.mb'), cizim: DUGME, hane: TU_KASA.sayi, dogru: TU_KILIT.dogru, bas, ham, ses }); return TU_KONSOL; }).catch(e => { konSoz = null; throw e; });
  const kapiKapat = () => W.TU_KONSOL?.kapat(true);
  let basiyor = false;
  function bas() { if (acik || basiyor) return; basiyor = true; tikla(); tamEkranAc(); ham().setTimeout(() => { basiyor = false; molaBaslat(); }, 260); }

  /* ---- mola ---- */
  function tus(e) {
    const g = e.key === 'Enter';
    if (!acik) { // molayı bitiren Enter basılı kaldıysa uygulamadaki düğmeye geçmesin
      if (!yut || !g) return; if (e.type === 'keydown' && !e.repeat) { yut = false; return; }
      if (e.type === 'keyup') yut = false; e.preventDefault(); e.stopImmediatePropagation(); return;
    }
    if (e.type === 'keyup') { if (g) yut = false; return; } // bırakılan tuşlar uygulamaya ulaşır, basılı kalmış sanılmaz
    e.stopImmediatePropagation(); if (e.type !== 'keydown') return; if (sesKapali()) sesAc(); if (g) yut = true;
    if (e.key === 'Escape') e.preventDefault(); else if (bitti && g) { e.preventDefault(); if (!e.repeat) molaBitir(); }
  }
  function tamEkranAc() { const h = D.documentElement; tamEkran = false; if (D.fullscreenElement || !h.requestFullscreen) return; try { h.requestFullscreen({ navigationUI: 'hide' }).then(() => { tamEkran = true; if (!acik && !basiyor) D.exitFullscreen?.().catch(() => { }); }, () => { }); } catch { } }
  async function uyanikTut() { try { uyanik = await navigator.wakeLock?.request('screen'); } catch { } }
  function molaBaslat() { const b = Date.now(), s = b + MOLA; degis(m => { m.mola = { b, s }; }); molaGoster(s); }
  /* nasil: '' düğmeyle başladı, 'yenile' sayfa yenilendi, 'uzak' başka sekmede başladı (alarmı o sekme çalar) */
  function molaGoster(s, nasil = '') {
    if (acik) return; if ($('.uy').open) uyariKapat(); kapiKapat(); acik = true; bitti = false; uzak = nasil === 'uzak'; saat = s; baslik = D.title; kaydir = W.scrollY; try { W.speechSynthesis?.cancel(); } catch { } K.durdur?.();
    $('.or').innerHTML = `<h2 tabindex="-1" autofocus>Mola bitimine kalan süre</h2><svg class="rk yan" viewBox="-8 0 340 110" role="timer" aria-label="Geri sayım"><g transform="skewX(-5) translate(6 0)">${hane(0)}${hane(80)}<rect class="v" x="153" y="30" width="13" height="13"/><rect class="v" x="153" y="68" width="13" height="13"/>${hane(178)}${hane(258)}</g></svg><p>Kalk, gerin, su iç, gözlerini dinlendir. Alarm saat ${saatYazi(new Date(s))} olunca çalacak.</p><p class="sus" hidden>Alarmın sesi için ekrana bir kez dokun.</p><button type="button" class="er">Molayı erken bitir</button>`;
    $('.mb').hidden = true; const d = $('.say'); if (!d.open) d.showModal(); uyanikTut(); tik(); if (!uzak && !bitti && ses()) alarmKur((saat - Date.now()) / 1000); if (nasil) ham().setTimeout(sesNot, 400);
    clearInterval(molaGoster.z); molaGoster.z = ham().setInterval(tik, 200);
  }
  const sesKapali = () => !uzak && ac && ac.state !== 'running', sesNot = () => { const n = $('.sus'); if (n) n.hidden = !acik || !sesKapali(); };
  /* yenilenen sayfada tarayıcı sesi ilk dokunuşa kadar kapalı tutar */
  function sesAc() { ac.resume().then(() => { if (!acik) return; bitti ? alarmKur(0) : alarmKur((saat - Date.now()) / 1000); sesNot(); }).catch(() => { }); }
  let sonSn = -1;
  function tik() {
    if (!acik || bitti) return; const kl = saat - Date.now(); if (kl <= 0) return sureDoldu(); const sn = Math.ceil(kl / 1000); if (sn === sonSn) return; sonSn = sn;
    const y = iki(Math.floor(sn / 60)) + iki(sn % 60); kok.querySelectorAll('.hn').forEach((g, i) => { const v = RAKAM[+y[i]]; g.querySelectorAll('polygon').forEach(p => p.classList.toggle('v', v.includes(p.dataset.c))); });
    D.title = `${y.slice(0, 2)}:${y.slice(2)} Mola`;
  }
  function sureDoldu() {
    bitti = true; sonSn = -1; $('.or').innerHTML = `<h2 tabindex="-1" role="alert" style="position:absolute;clip-path:inset(50%)">Mola bitti. Çalışmaya geri dön. Enter tuşuna bas.</h2><div class="don yan" aria-hidden="true">ÇALIŞMAYA<br>GERİ DÖN</div><p class="sus" hidden>Alarmın sesi için ekrana bir kez dokun.</p><button type="button" class="ent"><kbd>Enter</kbd><span>Alarmı durdur,<br>kaldığın yerden devam et</span></button>`;
    /* bilgisayar uyuduysa ya da ses geç açıldıysa alarm şimdi başlar */
    if (!uzak && (!alarm || !ac || ac.currentTime < alarmT - .4)) alarmKur(0); ham().setTimeout(sesNot, 400);
    D.title = 'Çalışmaya geri dön!'; if (D.hidden) bildir('Mola bitti', 'Çalışmaya geri dön. Kaldığın yer seni bekliyor.');
  }
  function molaBitir(uzaktan) {
    if (!acik) return; acik = false; bitti = false; sonSn = -1; clearInterval(molaGoster.z); alarmSus(); if (!uzaktan) degis(m => { delete m.mola; });
    D.title = baslik; $('.say').close(); $('.mb').hidden = false; $('.mb').blur(); /* sonraki Enter yeni mola başlatmasın */ $('.or').innerHTML = ''; try { uyanik?.release(); } catch { } uyanik = null;
    if (tamEkran && D.fullscreenElement) D.exitFullscreen?.().catch(() => { }); tamEkran = false; K.surdur?.(); W.scrollTo(0, kaydir); ham().setTimeout(() => W.scrollTo(0, kaydir), 350);
  }

  /* ---- çalışma saati uyarısı ---- */
  async function bildir(b, m) {
    try { if (W.Notification?.permission !== 'granted') return; const o = { body: m, icon: new URL('ikon/ikon-192.png', K.kok).href, tag: 'tekrar-ussu', renotify: true, data: { url: K.kok } }, r = await navigator.serviceWorker?.getRegistration(K.kok);
      if (r?.showNotification) return r.showNotification(b, o); const n = new Notification(b, o); n.onclick = () => { W.focus(); n.close(); }; } catch { }
  }
  function bak() {
    if (!K || acik || $('.uy').open) return; const m = K.oku(), p = m.plan; if (!p || p.uy === 0) return;
    const b = new Date(), hs = [0, 6].includes(b.getDay()), s = hs ? p.bs : p.bi ?? '17:00', t = gunYazi(b), u = m.uyari || {}; if (!s || (p.gun?.[t] ?? (hs ? p.hs : p.hi)) === 0) return;
    const [sa, dk] = s.split(':').map(Number), gec = b.getHours() * 60 + b.getMinutes() - sa * 60 - dk; if (gec < 0 || gec > 240 || b.getHours() >= 22) return;
    if (u.t === t && !(u.e && Date.now() >= u.e)) return; const g = p.bugun; if (g?.t === t && g.n > 0 && g.b >= g.n) return;
    if (D.hidden) { gizli ||= Date.now(); if (Date.now() - gizli < 4000) return; } // önde açık bir sekme varsa uyarıyı o gösterir
    if (K.uyg && Date.now() - sonEl < 12e4 && !D.hidden) { degis(m => { m.uyari = { t, i: u.i || 0, k: 1 }; }); return banti(`Saat ${s.replace(':', '.')}, çalışma zamanı. Sen zaten başlamışsın, aynen devam!`); }
    degis(m => { m.uyari = { t, i: (u.i || 0) + 1 }; }); uyariGoster(mesaj(u.i || 0, K.ad, p.ch), u.t === t ? `Ertelediğin ${ERTELE} dakika doldu.` : gec > 9 ? `Başlama saatin ${s.replace(':', '.')} idi. Hâlâ yetişirsin.` : '');
  }
  let ilkAc = null; // ilk görevin sayfası yoksa (defter görevi) "Göreve başla" bunu çağırır
  function banti(t) { const e = $('.bnt'); e.textContent = t; e.hidden = false; ham().setTimeout(() => { e.hidden = true; }, 7000); }
  function uyariGoster([b, m], gec = '', deneme) {
    kapiKapat(); const i = K.ilk?.(), d = $('.uy'); ilkAc = i?.ac; if (!d.open) baslik = D.title; d.dataset.deneme = deneme ? 1 : '';
    d.innerHTML = `<div class="ust">${MEGAFON}<h2 tabindex="-1" autofocus>${kac(b)}</h2></div><p>${kac(m)}</p>${gec ? `<p>${kac(gec)}</p>` : ''}${i ? `<p class="ilk">İlk görev: <b>${kac(i.ad)}</b>, ${i.dk} dakika</p>` : ''}<div class="dg"><a class="s" data-u="b" href="${kac(i?.url || K.kok)}">${i ? 'Göreve başla' : 'Programı aç'}</a>${deneme ? '<button type="button" data-u="k">Kapat</button>' : `<button type="button" data-u="e">${ERTELE} dakika ertele</button>`}</div>`;
    if (ilkAc || !i && !K.uyg) d.querySelector('a').outerHTML = `<button type="button" class="s" data-u="b">${i ? 'Göreve başla' : 'Tamam, başlıyorum'}</button>`;
    if (!d.open) d.showModal(); boru(); D.title = '⏰ ' + b; if (D.hidden) bildir(b, m);
  }
  function uyariKapat(ertele, uzaktan) { const d = $('.uy'); if (!d.open) return; d.close(); D.title = baslik; if (!uzaktan && !d.dataset.deneme) degis(m => { m.uyari = { ...m.uyari, e: ertele ? Date.now() + ERTELE * 6e4 : 0, k: 1 }; }); }

  let saatci = 0;
  function kur(k) {
    K = k; kabuk(); $('.mb').hidden = !k || acik; if (!k) return kapiKapat(); konsol().catch(() => { }); clearInterval(saatci); saatci = ham().setInterval(bak, 15000);
    const m = K.oku().mola; if (m) { if (m.s > Date.now() || Date.now() - m.s < 6e5) molaGoster(m.s, 'yenile'); else degis(x => { delete x.mola; }); } // süren mola yenilenen sayfada da sürer
    ham().setTimeout(bak, 900);
  }
  return { kur, bak, mesaj, MESAJ, CIHAZ, alarmDinle, alarmVeri, uyariDene: n => uyariGoster(mesaj(n, K.ad, K.oku().plan?.ch), '', true), acikMi: () => acik };
})();
