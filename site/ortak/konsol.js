/* Mola düğmesinin titanyum kapısı. Fare köşedeki düğmenin üzerine gelince kapı iki yana açılır, arkasından rakam klavyesi çıkar.
   Doğru şifre, düğmenin altındaki anahtar deliğinin kapağını açar. Enter ile yukarıdan anahtar iner, tıklanınca döner,
   düğmenin şeffaf kapağı açılır ve kırmızı düğmeye basılabilir. Dokunmatik ekranda fare ve Enter yerine dokunulur.
   zaman.js yükler ve bir kez kurar: kur({ mb: köşedeki düğme, cizim: düğmenin çizimi, hane: şifrenin rakam sayısı, dogru: kod => Promise<boolean>,
   bas: kırmızı düğmeye basılınca çağrılır, ham: () => molada donmayan zamanlayıcılar, ses: () => AudioContext }). Çizim ilk açılışta kurulur. */
window.TU_KONSOL = (() => {
  const W = window, D = document, KAT = 9;
  let $ = null, kon = null, mb = null, A = null, hal = 'kapali', kod = '', tur = 0, acT = 0, izle = 0, disari = 0, ayril = false, dokun = false, klavyeyle = false, sonTur = '', yutTik = 0; const yutulan = new Set();

  /* ---- sesler: dosya yok, konsol ilk açılırken burada üretilir. Tuşların sesi aynıdır, dinleyen şifreyi çıkaramasın.
     Ses öğesiyle çalınır: Chrome'da ses sistemi kapalıyken yeni bir AudioContext sayfayı 2 saniye kilitleyebiliyor.
     Safari ses öğesi için her seferinde dokunuş istediğinden orada zaman.js'in AudioContext'i kullanılır. ---- */
  const ses = (() => {
    const SR = 44100, apple = /^Apple/.test(navigator.vendor), H = {}, OGE = {}; let c = null, g = null, hb = null;
    const ton = (t, f0, f1, s, v, tip = 'sine') => { const o = c.createOscillator(), k = c.createGain(); o.type = tip; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + s); k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(v, t + .008); k.gain.exponentialRampToValueAtTime(.001, t + s); o.connect(k).connect(g); o.start(t); o.stop(t + s + .03); };
    const his = (t, s, tip, f0, f1, v, q = .8) => { const b = c.createBufferSource(), y = c.createBiquadFilter(), k = c.createGain(); b.buffer = hb; b.loop = true; y.type = tip; y.Q.value = q; y.frequency.setValueAtTime(f0, t); y.frequency.exponentialRampToValueAtTime(f1, t + s); k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(v, t + s * .18); k.gain.setValueAtTime(v, t + s * .7); k.gain.exponentialRampToValueAtTime(.001, t + s); b.connect(y).connect(k).connect(g); b.start(t, Math.random() * .5); b.stop(t + s + .03); };
    const cin = (t, f, s, v) => [1, 1.47, 2.09, 2.76, 3.9].forEach((k, i) => ton(t, f * k, f * k * .995, s / (1 + i * .6), v / (1 + i), 'sine'));
    const tok = (t, v = .6) => { ton(t, 92, 38, .22, v); his(t, .06, 'bandpass', 1500, 700, v * .5); };
    /* ad: [süre, çalan işlev] */
    const T = {
      tok: [.3, t => tok(t)], cark: [.75, t => { for (let i = 0; i < 5; i++) his(t + i * .085, .035, 'bandpass', 2600, 2100, .22, 3); tok(t + .46, .4); }],
      kapi: [1.3, t => { his(t, 1, 'lowpass', 170, 420, .55); ton(t, 46, 64, 1, .22, 'sawtooth'); tok(t + .98, .6); }],
      bip: [.12, t => { ton(t, 880, 870, .07, .16, 'triangle'); his(t, .02, 'highpass', 3000, 3000, .08); }],
      hata: [.42, t => { for (const x of [0, .2]) ton(t + x, 150, 140, .15, .3, 'square'); }], dogru: [.38, t => { ton(t, 660, 660, .1, .2, 'triangle'); ton(t + .11, 990, 990, .2, .2, 'triangle'); }],
      ambar: [.85, t => { his(t, .55, 'bandpass', 500, 1100, .25, 1.5); tok(t + .55, .4); }], vin: [.9, t => { his(t, .75, 'bandpass', 2600, 500, .36, 1.2); cin(t + .1, 1500, .7, .09); }],
      sok: [.6, t => { cin(t, 1180, .5, .14); his(t, .05, 'highpass', 2500, 2500, .3); tok(t + .03, .3); }], cevir: [.85, t => { for (const x of [0, .12, .24]) his(t + x, .03, 'bandpass', 1900, 1500, .35, 4); tok(t + .42, .75); cin(t + .42, 620, .35, .08); }],
      cam: [.65, t => { his(t, .3, 'bandpass', 900, 2200, .22, 2); cin(t + .28, 2300, .3, .1); }],
    };
    function wav(v) {
      const n = v.length, b = new DataView(new ArrayBuffer(44 + n * 2)), y = (o, s) => [...s].forEach((h, i) => b.setUint8(o + i, h.charCodeAt(0)));
      y(0, 'RIFF'); b.setUint32(4, 36 + n * 2, true); y(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, SR, true); b.setUint32(28, SR * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); y(36, 'data'); b.setUint32(40, n * 2, true);
      for (let i = 0; i < n; i++) b.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v[i])) * 32767, true); return new Blob([b], { type: 'audio/wav' });
    }
    const uret = ad => H[ad] ||= (async () => {
      const [s, f] = T[ad]; c = new (W.OfflineAudioContext || W.webkitOfflineAudioContext)(1, Math.ceil(SR * s), SR); g = c.createGain(); g.gain.value = .8; g.connect(c.destination);
      if (!hb) { hb = c.createBuffer(1, SR, SR); const v = hb.getChannelData(0); for (let i = 0; i < SR; i++) v[i] = Math.random() * 2 - 1; }
      f(.005); const b = await c.startRendering(); return apple ? b : URL.createObjectURL(wav(b.getChannelData(0)));
    })();
    /* geç kalan ses çalınmaz */
    function cal(ad) {
      const t = performance.now(), gec = () => performance.now() - t > 220, cx = apple ? A.ses() : null; if (apple && !cx) return;
      uret(ad).then(async v => {
        if (apple) { if (cx.state !== 'running') await cx.resume(); if (gec()) return; const k = cx.createBufferSource(); k.buffer = v; k.connect(cx.destination); return k.start(); }
        if (gec()) return; const L = OGE[ad] ||= []; let a = L.find(x => x.paused || x.ended); if (a) a.currentTime = 0; else if (L.length > 2) return; else L.push(a = new Audio(v)); await (A.ham().oynat ? A.ham().oynat(a) : a.play()); if (gec()) a.pause();
      }).catch(() => { });
    }
    return { cal, hazirla: () => { for (const ad in T) uret(ad).catch(() => { }); } };
  })();

  /* ---- çizimler ---- */
  const DIKIS = '196px 0,196px 66px,216px 86px,216px 126px,176px 174px,176px 214px,196px 234px,196px 298px', dk = DIKIS.replace(/px/g, '');
  const STIL = `
  :host{all:initial}*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}button{font:inherit;color:inherit;border:0;padding:0;background:none;cursor:pointer;touch-action:manipulation}svg,canvas{display:block}
  /* çerçeve, yazı ekranı, bölme */
  .kon{--yz:#ffb52e;position:fixed;right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));width:420px;height:372px;z-index:2147483001;transform-origin:100% 100%;transform:translate(var(--x,0px),var(--y,0px)) scale(calc(var(--s,1)*.22));opacity:0;visibility:hidden;transition:transform .36s cubic-bezier(.2,.85,.25,1.07),opacity .16s,visibility 0s .36s;user-select:none;-webkit-user-select:none;font:700 15px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#fff}
  .kon.gor{transform:translate(0px,0px) scale(var(--s,1));opacity:1;visibility:visible;transition-delay:0s}.kon[data-r=iyi]{--yz:#4dff9a}.kon[data-r=kotu]{--yz:#ff4436}
  .kon:not(.gor) *{transition:none!important}
  @media(max-width:640px),(max-height:520px){.kon{right:max(8px,env(safe-area-inset-right));bottom:max(8px,env(safe-area-inset-bottom))}}
  .cer{position:absolute;inset:0;border-radius:24px;background:linear-gradient(155deg,#5a616b,#343a42 22%,#20242a 60%,#3a4049);box-shadow:0 0 0 2px #0b0d10,inset 0 1.5px 0 rgba(255,255,255,.4),inset 0 -2px 4px rgba(0,0,0,.6),0 18px 44px rgba(8,14,24,.5)}
  .led{position:absolute;left:16px;right:16px;top:13px;height:38px;display:flex;align-items:center;gap:12px;padding:0 14px;border-radius:9px;background:#0a0708;box-shadow:inset 0 2px 7px #000,0 1px 0 rgba(255,255,255,.18);color:var(--yz);font:800 16px/1 ui-monospace,"SF Mono",Menlo,Consolas,monospace;letter-spacing:.05em;white-space:nowrap;text-shadow:0 0 9px var(--yz)}
  .led i{flex:none;width:11px;height:11px;border-radius:50%;background:var(--yz);box-shadow:0 0 9px var(--yz)}.kon[data-h=denetim] .led i,.kon[data-h=aciliyor] .led i{animation:sn .28s steps(2,jump-none) infinite}@keyframes sn{from{opacity:1}to{opacity:.15}}
  .bol{position:absolute;left:14px;top:60px;width:392px;height:298px;border-radius:12px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.035) 0 1px,transparent 1px 28px),radial-gradient(120% 90% at 55% 0,#3a424c,#1a1e23 62%,#101316);box-shadow:inset 0 0 0 1.5px #07090b,inset 0 10px 22px rgba(0,0,0,.75),inset 0 -4px 14px rgba(0,0,0,.5)}
  .isi{position:absolute;inset:0;border-radius:12px;background:radial-gradient(60% 75% at 50% 50%,rgba(255,176,60,.85),rgba(255,90,20,.35) 55%,transparent);opacity:0;transition:opacity 1.1s .25s;pointer-events:none}.cark .isi{opacity:1;transition:opacity .2s}.cark.kapi .isi{opacity:0;transition:opacity 1.1s .25s}

  /* titanyum kapı */
  .kpl{position:absolute;inset:0;z-index:6;border-radius:12px;overflow:hidden;pointer-events:none}.knt{position:absolute;inset:0;transition:transform 1.05s cubic-bezier(.74,.02,.2,1);will-change:transform}.knt>*{position:absolute;inset:0;width:100%;height:100%}
  .knt.sl{clip-path:polygon(0 0,${DIKIS},0 298px)}.knt.sg{clip-path:polygon(392px 0,${DIKIS},392px 298px)}.kapi .knt.sl{transform:translateX(-206px)}.kapi .knt.sg{transform:translateX(206px)}.kapat .knt{transition-duration:.55s}
  .crk{transform-origin:196px 150px;transition:transform .5s cubic-bezier(.5,0,.2,1)}.cark .crk{transform:rotate(-120deg)}

  /* rakam klavyesi */
  .klv{position:absolute;left:12px;top:11px;width:202px;height:276px;padding:12px 13px;border-radius:13px;background:linear-gradient(165deg,#aeb2b7,#878c92 35%,#6c7177 75%,#8d9197);box-shadow:0 0 0 1.5px #0d0f12,inset 0 1.5px 0 rgba(255,255,255,.65),inset 0 -2px 3px rgba(0,0,0,.35),0 9px 16px rgba(0,0,0,.6);transform:translateY(30px) scale(.74);opacity:0;filter:brightness(.25);transition:transform .2s,opacity .2s,filter .2s}
  .klvac .klv{transform:none;opacity:1;filter:none;transition:transform .5s cubic-bezier(.2,.9,.25,1.2),opacity .2s,filter .45s}
  .nok{--c:min(13px,calc(93px/var(--n)));display:flex;align-items:center;justify-content:center;gap:min(13px,calc((150px - var(--n)*var(--c))/(var(--n) - 1)));height:38px;border-radius:8px;background:#0d0505;box-shadow:inset 0 2px 7px #000,0 1px 0 rgba(255,255,255,.45)}.nok i{width:var(--c);height:var(--c);border-radius:50%;background:#4a1512;transition:background .08s}.nok i.v{background:#ff2a1c;box-shadow:0 0 10px #ff2a1c}.tamam .nok i{background:#4dff9a;box-shadow:0 0 10px #4dff9a}
  .kon[data-h=denetim] .nok i{animation:tar .6s linear infinite;animation-delay:calc(var(--i)*.1s - .6s)}@keyframes tar{0%,100%{opacity:1}50%{opacity:.25}}.yanlis .nok i{animation:sn .22s steps(2,jump-none) infinite}
  .yanlis .klv{animation:tit .42s linear}@keyframes tit{15%{transform:translateX(-7px)}35%{transform:translateX(6px)}55%{transform:translateX(-5px)}75%{transform:translateX(3px)}}
  .tus{display:grid;grid-template-columns:repeat(3,54px);gap:7px;justify-content:center;margin-top:10px}.tus button{height:46px;border-radius:9px;background:linear-gradient(#434952,#23272d);box-shadow:0 4px 0 #0e1013,0 5px 6px rgba(0,0,0,.45),inset 0 1.5px 0 rgba(255,255,255,.28);color:#ffe7bd;font:800 23px/1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-shadow:0 0 9px rgba(255,170,50,.75);transition:transform .05s,box-shadow .05s}
  .tus button.bsl,.tus button:active{transform:translateY(4px);box-shadow:0 0 0 #0e1013,inset 0 2px 5px rgba(0,0,0,.6);color:#fff}.tus button:focus-visible{outline:3px solid #fff;outline-offset:1px}@media(hover:hover){.tus button:hover{background:linear-gradient(#565d67,#2f343b)}}
  .lmb{place-self:center;width:15px;height:15px;border-radius:50%;background:#3b1210;box-shadow:inset 0 1px 3px #000,0 0 0 3px #2a2e33,0 1px 0 3.5px rgba(255,255,255,.35)}.lmb.y{background:#123a22}.yanlis .lmb.k{background:#ff3b2c;box-shadow:0 0 12px #ff3b2c,0 0 0 3px #2a2e33}.tamam .lmb.y{background:#4dff9a;box-shadow:0 0 12px #4dff9a,0 0 0 3px #2a2e33}

  /* mola düğmesinin büyüğü (çizimi zaman.js'ten gelir) ve altındaki anahtar masası */
  .dg svg{width:100%;height:auto}.dg .kpk{position:absolute;left:17%;right:17%;top:15%;height:calc(var(--b)*.66);border-radius:9%;transform-origin:50% 0;transition:transform .45s cubic-bezier(.3,.9,.4,1);background:linear-gradient(135deg,rgba(255,255,255,.62),rgba(255,255,255,.1) 34%,rgba(190,225,255,.2) 62%,rgba(255,255,255,.34));border:2px solid rgba(235,245,255,.78);box-shadow:inset 0 0 10px rgba(255,255,255,.35)}
  .dg .kpk::before{content:"";position:absolute;left:22%;right:22%;top:-7px;height:7px;border-radius:3px 3px 0 0;background:#aab3bf}.dg b{position:absolute;left:0;right:0;bottom:4px;margin:auto;width:fit-content;padding:1px 9px 2px;border-radius:4px;background:#14161b;color:#ffd21f;font:800 17px/1.25 system-ui,-apple-system,sans-serif;letter-spacing:.09em;white-space:nowrap}
  .dg::before{content:"";position:absolute;left:50%;top:46.2%;width:98px;height:98px;margin:-49px 0 0 -49px;border-radius:50%;background:radial-gradient(closest-side,transparent 76%,rgba(255,58,34,.6) 77%,rgba(255,58,34,0));opacity:0}
  .dg{--b:124px;position:absolute;left:240px;top:7px;width:var(--b);perspective:450px;cursor:default}.dg .kub{transition:transform .09s}.cam .dg .kpk{transform:rotateX(112deg)}.bs .dg .kub{transform:translateY(5px) scale(.965)}.kon[data-h=hazir] .dg{cursor:pointer}.kon[data-h=hazir] .dg::before{animation:nab 1s ease-in-out infinite}@keyframes nab{0%,100%{opacity:.15}50%{opacity:1}}
  .dg.sal{animation:tit .3s linear}.dg:focus-visible{outline:3px solid #fff;outline-offset:2px;border-radius:16px}
  .masa{position:absolute;left:220px;top:150px;width:164px;height:148px;perspective:760px;perspective-origin:20% -40%;z-index:3;pointer-events:none}
  .on{position:absolute;left:-1px;top:97px;width:166px;height:42px;border-radius:3px 3px 11px 11px;background:linear-gradient(#757a81,#4d5258 30%,#34393f);box-shadow:0 0 0 1.5px #0d0f12,inset 0 1.5px 0 rgba(255,255,255,.55),0 7px 12px rgba(0,0,0,.55);display:grid;place-items:center;color:#15181c;text-shadow:0 1px 0 rgba(255,255,255,.28);font-size:13px;font-weight:800;letter-spacing:.24em;text-indent:.24em}
  .duz{position:absolute;left:4px;top:8px;width:156px;height:112px;transform:rotateX(55deg);transform-style:preserve-3d}.duz>svg{position:absolute;inset:0;width:156px;height:112px}
  .kpg{position:absolute;top:6px;width:50px;height:100px;transform-style:preserve-3d;transition:transform .7s cubic-bezier(.5,.05,.25,1.12);transform:translateZ(1.5px)}.kpg.sl{left:28px;transform-origin:0 50%}.kpg.sg{left:78px;transform-origin:100% 50%}.ambar .kpg.sl{transform:translateZ(1.5px) rotateY(-126deg)}.ambar .kpg.sg{transform:translateZ(1.5px) rotateY(126deg)}
  .kpg i{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border:1.5px solid #14171b;background:linear-gradient(100deg,#c9ccd0,#8d9197 45%,#b4b8bc 70%,#7d8187)}.kpg.sl i{border-radius:7px 0 0 7px}.kpg.sg i{border-radius:0 7px 7px 0}.kpg i::after{content:"";position:absolute;top:0;bottom:0;width:13px;background:repeating-linear-gradient(-45deg,#ffd21f 0 7px,#15171b 7px 14px)}.kpg.sl i::after{right:0}.kpg.sg i::after{left:0}
  .kpg i+i{transform:rotateY(180deg);background:linear-gradient(90deg,#3c4249,#23272c)}.kpg i+i::after{display:none}
  .rot{position:absolute;left:78px;top:56px;width:0;height:0;transform-style:preserve-3d;transform:translateZ(.6px);transition:transform .58s cubic-bezier(.5,-.2,.3,1.16)}.don .rot{transform:translateZ(.6px) rotateZ(90deg)}.gob{position:absolute;left:-27px;top:-27px;width:54px;height:54px}
  .anh{position:absolute;left:-30px;top:-150px;width:60px;height:150px;transform-origin:50% 100%;transform-style:preserve-3d;transform:rotateZ(-72deg) rotateX(-90deg);visibility:hidden}.iner .anh{visibility:visible;animation:don 1.15s cubic-bezier(.2,.6,.3,1) both}
  .kat{position:absolute;inset:0;transform:translateZ(calc((var(--i) - 4)*1.15px));clip-path:inset(-2600px -90px 0 -90px)}.kat svg{width:60px;height:150px;transform:translateY(-1200px)}.iner .kat svg{animation:in 1.15s both}
  @keyframes don{0%{transform:rotateZ(-522deg) rotateX(-90deg)}66%,100%{transform:rotateZ(-72deg) rotateX(-90deg)}}
  @keyframes in{0%{transform:translateY(-1200px);animation-timing-function:cubic-bezier(.12,.55,.3,1)}62%{transform:translateY(-26px);animation-timing-function:ease-in-out}76%{transform:translateY(-21px);animation-timing-function:cubic-bezier(.65,0,.85,.5)}93%{transform:translateY(79px)}100%{transform:translateY(77px)}}
  .hle{opacity:0}.kon[data-h=delik] .hle,.kon[data-h=anahtar] .hle{animation:nab .9s ease-in-out infinite}
  .tik{position:absolute;left:220px;top:146px;width:164px;height:106px;z-index:4;border-radius:12px;cursor:default;display:none}.kon[data-h=delik] .tik,.kon[data-h=anahtar] .tik{display:block}.kon[data-h=anahtar] .tik{cursor:pointer}.tik:focus-visible{outline:3px solid #fff;outline-offset:-2px}
  @media(prefers-reduced-motion:reduce){.kon,.kon *{transition-duration:.01s!important;transition-delay:0s!important;animation-duration:.01s!important;animation-iteration-count:1!important}}
  @media print{.kon{display:none}}`;

  /* iki kanat da bu çizimin tamamını taşır, kendi yarısı dışını kırpar; çark ve yazı kapı kapalıyken tam oturur */
  const perc = L => L.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.600" fill="#4a4e54"/><circle cx="${x}" cy="${y - .6}" r="3.900" fill="url(#pr)"/>`).join('');
  const oyma = d => `<g fill="none" stroke-width="12.500" stroke-linejoin="round"><g stroke="#fff" opacity=".55" transform="translate(1 1.800)">${d}</g><g stroke="#3d4147">${d}</g></g>`;
  const KAPI = `<svg viewBox="0 0 392 298" aria-hidden="true"><defs><pattern id="kh" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0h11v22H0z" fill="#f6c81c"/><path d="M11 0h11v22H11z" fill="#191b1f"/></pattern><radialGradient id="pr" cx=".35" cy=".28" r=".85"><stop offset="0" stop-color="#fbfbfc"/><stop offset=".5" stop-color="#a9adb2"/><stop offset="1" stop-color="#5a5e64"/></radialGradient><linearGradient id="br" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a6e74"/><stop offset=".28" stop-color="#eceded"/><stop offset=".55" stop-color="#9a9ea3"/><stop offset="1" stop-color="#4b4f55"/></linearGradient><linearGradient id="gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".3" stop-color="#8fa3c8" stop-opacity=".16"/><stop offset=".52" stop-color="#fff" stop-opacity=".36"/><stop offset=".74" stop-color="#b98f5a" stop-opacity=".16"/><stop offset="1" stop-color="#1a1d22" stop-opacity=".42"/></linearGradient></defs>
    <rect width="392" height="298" fill="url(#gl)"/>
    <g fill="none"><path d="M13 285V13H379" stroke="#fff" stroke-opacity=".75" stroke-width="2"/><path d="M379 13V285H13" stroke="#33373d" stroke-opacity=".8" stroke-width="2"/><path d="M40 112H352M40 206H352" stroke="#3f4349" stroke-opacity=".75" stroke-width="2"/><path d="M40 114H352M40 208H352" stroke="#fff" stroke-opacity=".6" stroke-width="1.500"/></g>
    ${[[30, 150], [242, 362]].map(([a, b]) => `<rect x="${a}" y="140" width="${b - a}" height="20" rx="4" fill="url(#br)" stroke="#3a3e44" stroke-width="1.500"/>`).join('')}${[[56, 1], [318, 1]].map(([x]) => `<rect x="${x}" y="133" width="18" height="34" rx="4" fill="url(#br)" stroke="#2f3338" stroke-width="1.500"/>`).join('')}
    <polyline points="${dk}" fill="none" stroke="#2a2d32" stroke-width="35" stroke-linejoin="bevel"/><polyline points="${dk}" fill="none" stroke="url(#kh)" stroke-width="31" stroke-linejoin="bevel"/>
    ${oyma('<path d="M58 80V33L77 60L96 33V80"/><rect x="118" y="33" width="35" height="41" rx="11"/><path d="M241 27V74H272"/><path d="M287 81L310 33L333 81M297 65H323"/>')}
    <g font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" fill="#3d4147"><rect x="33" y="221" width="58" height="58" rx="5" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2" transform="translate(1 1.400)"/><rect x="33" y="221" width="58" height="58" rx="5" fill="none" stroke="#3d4147" stroke-width="2"/><text x="39" y="234" font-size="11" font-weight="700">22</text><text x="62" y="259" font-size="29" font-weight="800" text-anchor="middle">Ti</text><text x="62" y="273" font-size="10.500" font-weight="700" text-anchor="middle">Titanyum</text></g>
    ${[0, 1, 2, 3, 4].map(i => `<path d="M${288 + i * 15} 272L${300 + i * 15} 228H${307 + i * 15}L${295 + i * 15} 272Z" fill="#26292e"/><path d="M${295 + i * 15} 272L${307 + i * 15} 228" stroke="#fff" stroke-opacity=".7" stroke-width="1.500"/>`).join('')}
    ${perc([[26, 26], [26, 99], [26, 199], [26, 272], [366, 26], [366, 99], [366, 199], [366, 272], [170, 26], [222, 26], [170, 272], [222, 272]])}
    <g class="crk"><circle cx="196" cy="150" r="48" fill="#23262b"/><circle cx="196" cy="150" r="45" fill="url(#pr)" stroke="#40444a"/><circle cx="196" cy="150" r="32" fill="#1b1e22" stroke="#6b6f75" stroke-width="2"/>${[0, 120, 240].map(a => `<g transform="rotate(${a} 196 150)"><rect x="188.500" y="110" width="15" height="42" rx="6" fill="url(#pr)" stroke="#33373c"/><circle cx="196" cy="111" r="9.500" fill="url(#pr)" stroke="#33373c" stroke-width="1.500"/></g>`).join('')}<circle cx="196" cy="150" r="14" fill="url(#pr)" stroke="#33373c" stroke-width="1.500"/><path d="M196 142.500l6.500 3.750v7.500l-6.500 3.750l-6.500-3.750v-7.500z" fill="#3b3f45"/></g>
    <polyline points="${dk}" fill="none" stroke="#08090b" stroke-width="3.500"/></svg>`;
  /* fırçalanmış titanyum dokusu bir kez üretilir, iki kanada da çizilir */
  function firca(L) {
    const c = D.createElement('canvas'), g = c.getContext('2d'); c.width = 784; c.height = 596; g.fillStyle = '#a5a8ac'; g.fillRect(0, 0, 784, 596);
    for (let y = 0; y < 596; y++) for (let n = 0; n < 4; n++) { g.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '22,26,34'},${Math.random() * .12})`; g.fillRect(Math.random() * 1000 - 260, y, 90 + Math.random() * 620, 1); }
    for (const e of L) { e.width = 784; e.height = 596; e.getContext('2d').drawImage(c, 0, 0); }
  }

  const MASA = `<svg viewBox="0 0 156 112" aria-hidden="true"><defs><linearGradient id="ms" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d6269"/><stop offset=".6" stop-color="#8e9298"/><stop offset="1" stop-color="#b9bdc1"/></linearGradient><linearGradient id="cb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fdfdfd"/><stop offset=".35" stop-color="#868b92"/><stop offset=".65" stop-color="#e9ebed"/><stop offset="1" stop-color="#5b6067"/></linearGradient><radialGradient id="hd" cx=".5" cy=".5" r=".5"><stop offset=".7" stop-color="#ffc23a" stop-opacity="1"/><stop offset="1" stop-color="#ffc23a" stop-opacity="0"/></radialGradient></defs>
    <rect x=".75" y=".75" width="154.500" height="110.500" rx="5" fill="url(#ms)" stroke="#0d0f12" stroke-width="1.500"/><rect x="28" y="6" width="100" height="100" rx="8" fill="#0c0e11"/><rect x="31" y="9" width="94" height="94" rx="6" fill="#1b1f24"/>
    <circle class="hle" cx="78" cy="56" r="49" fill="url(#hd)"/><circle cx="78" cy="56" r="37" fill="url(#cb)" stroke="#0a0b0d" stroke-width="2"/><circle cx="78" cy="56" r="29" fill="#0c0e11"/>${[[11, 12], [145, 12], [11, 100], [145, 100]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.500" fill="#d3d6d9" stroke="#2a2e33"/>`).join('')}</svg>`;
  const GOBEK = `<svg class="gob" viewBox="0 0 54 54" aria-hidden="true"><defs><linearGradient id="gb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8c878"/><stop offset=".5" stop-color="#a87a25"/><stop offset="1" stop-color="#e3bf68"/></linearGradient></defs><circle cx="27" cy="27" r="26" fill="url(#gb)" stroke="#3a2a0a" stroke-width="1.500"/><circle cx="27" cy="27" r="20.500" fill="none" stroke="#5b4110" stroke-opacity=".6" stroke-width="1.200"/><path d="M27 10a7.500 7.500 0 0 1 4 13.800L33.500 43h-13L23 23.800A7.500 7.500 0 0 1 27 10z" fill="#080604"/></svg>`;
  /* anahtar: aynı biçimin 9 ince katı üst üste, böylece dönerken kalınlığı görünür */
  const YOL = 'M30 2C46 2 58 14 58 30C58 43 50 53 41 57V64H45V73H39V83L34 88L39 93V101L32 107L39 113V120L35 125L39 130V139L30 149L21 139V73H15V64H19V57C10 53 2 43 2 30C2 14 14 2 30 2ZM30 9A5.500 5.500 0 1 0 30 20A5.500 5.500 0 1 0 30 9Z';
  const yonca = [0, 120, 240].map(a => `<path d="M30 38L${30 + 13 * Math.cos((a + 60) * Math.PI / 180)} ${38 + 13 * Math.sin((a + 60) * Math.PI / 180)}A13 13 0 0 1 ${30 + 13 * Math.cos((a + 120) * Math.PI / 180)} ${38 + 13 * Math.sin((a + 120) * Math.PI / 180)}Z"/>`).join('');
  const ANAHTAR = Array.from({ length: KAT }, (_, i) => `<span class="kat" style="--i:${i}"><svg viewBox="0 0 60 150" aria-hidden="true">${i === 0 || i === KAT - 1 ? `<defs><linearGradient id="an" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0bd"/><stop offset=".3" stop-color="#e5b84c"/><stop offset=".55" stop-color="#b98522"/><stop offset=".8" stop-color="#f0cd72"/><stop offset="1" stop-color="#8f6414"/></linearGradient></defs><path d="${YOL}" fill="url(#an)" fill-rule="evenodd" stroke="#6d4a0c" stroke-width="1.200"/><path d="M26 77V138" stroke="#7a540f" stroke-width="3"/><g fill="#6b4a0e">${yonca}</g><circle cx="30" cy="38" r="4.800" fill="#e5b84c"/><circle cx="30" cy="38" r="2.800" fill="#6b4a0e"/>` : `<path d="${YOL}" fill="${i === 1 || i === KAT - 2 ? '#c3943a' : '#8a6214'}" fill-rule="evenodd"/>`}</svg></span>`).join('');

  function kabuk() {
    const e = D.createElement('div'); e.id = 'tu-konsol'; const k = e.attachShadow({ mode: 'open' }); $ = s => k.querySelector(s); const tus = n => `<button type="button" data-n="${n}">${n}</button>`;
    k.innerHTML = `<style>${STIL}</style><section class="kon" role="group" aria-label="Mola konsolu" data-h="kapali"><div class="cer"></div><div class="led"><i></i><span role="status"></span></div>
      <div class="bol"><div class="isi"></div>
        <div class="klv"><div class="nok" style="--n:${A.hane}" aria-hidden="true">${Array.from({ length: A.hane }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div><div class="tus">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(tus).join('')}<i class="lmb k"></i>${tus(0)}<i class="lmb y"></i></div></div>
        <button type="button" class="dg" aria-label="Molayı başlat: 15 dakika 59 saniye">${A.cizim}</button>
        <div class="masa"><div class="on">ANAHTAR</div><div class="duz">${MASA}<div class="rot">${GOBEK}<div class="anh">${ANAHTAR}</div></div><div class="kpg sl"><i></i><i></i></div><div class="kpg sg"><i></i><i></i></div></div></div>
        <button type="button" class="tik" aria-label="Anahtar deliği"></button>
        <div class="kpl"><div class="knt sl"><canvas></canvas>${KAPI}</div><div class="knt sg"><canvas></canvas>${KAPI}</div></div></div></section>`;
    D.documentElement.append(e); kon = $('.kon'); firca(k.querySelectorAll('.knt canvas')); W.addEventListener('resize', () => { if (hal !== 'kapali') olcek(); });
    k.addEventListener('mousedown', o => { o.preventDefault(); if (!D.hasFocus()) W.focus(); }); // odak yazı kutusunda kalsın, ama tuşlar bu sayfaya gelsin
    kon.addEventListener('pointerleave', o => { if (o.pointerType === 'mouse') disari ||= Date.now(); });
    kon.addEventListener('click', o => { const b = o.target.closest('button'); if (!b) return; if (b.dataset.n) return rakam(b.dataset.n, b); if (b.matches('.dg')) return basildi(); if (hal === 'anahtar') return cevir(); if (hal === 'delik') dokun || sonTur === 'touch' ? anahtar() : uyar(); });
  }
  /* konsol sağ alt köşeye yapışır, küçük ekranda sığacak kadar küçülür; kapalıyken köşedeki düğmenin üstünde küçük durur, oradan büyür */
  function olcek() {
    const s = getComputedStyle(kon), sag = parseFloat(s.right) || 0, alt = parseFloat(s.bottom) || 0, { clientWidth: en, clientHeight: boy } = D.documentElement, o = Math.min(1, (en - sag - 8) / 420, (boy - alt - 8) / 372), r = mb.getBoundingClientRect();
    for (const [k, v] of [['--s', o.toFixed(3)], ['--x', Math.round(r.left + r.width / 2 + 46 * o - en + sag) + 'px'], ['--y', Math.round(r.top + r.height / 2 + 41 * o - boy + alt) + 'px']]) kon.style.setProperty(k, v);
  }

  function kur(a) {
    A = a; mb = a.mb; const pasif = { capture: true, passive: true };
    /* fare yalnızca üstünden geçerken açılmasın diye kısa bir süre beklenir; maçta (TU.molaGizle) oyun düğmeleri hemen yanda olduğundan daha uzun */
    const macta = () => getComputedStyle(D.documentElement).getPropertyValue('--tu-mola').trim() === 'none';
    const uzeri = () => { if (ayril) return; A.ham().clearTimeout(acT); acT = A.ham().setTimeout(() => { dokun = klavyeyle = false; ac(); }, macta() ? 700 : 130); };
    mb.addEventListener('pointerenter', o => { if (o.pointerType === 'mouse' && !o.buttons) uzeri(); }); mb.addEventListener('pointerleave', () => A.ham().clearTimeout(acT));
    /* disari: farenin konsoldan çıktığı an. ayril: konsol fare üstündeyken kapandı, fare düğmeden ayrılmadan yeniden açılmaz */
    W.addEventListener('pointermove', o => { if (o.pointerType !== 'mouse') return; const y = o.composedPath(), ic = !!kon && y.includes(kon); disari = ic ? 0 : disari || Date.now(); if (!ic && !y.includes(mb)) ayril = false; }, pasif);
    D.documentElement.addEventListener('mouseleave', () => { disari ||= Date.now(); ayril = false; });
    /* sonTur: Safari'nin click olayı dokunuşu bildirmez, tür buradan alınır. Dışarı dokunmak konsolu kapatır, altındaki düğmeye basmaz */
    W.addEventListener('pointerdown', o => { sonTur = o.pointerType; if (hal !== 'kapali' && sonTur !== 'mouse' && !o.composedPath().includes(kon)) { yutTik = Date.now(); kapat(); } }, pasif);
    W.addEventListener('click', o => { if (!yutTik) return; const y = Date.now() - yutTik < 700; yutTik = 0; if (y && !o.composedPath().includes(kon)) { o.preventDefault(); o.stopImmediatePropagation(); } }, true);
    /* konsol açıkken rakamlar, Enter, Esc ve geri silme yalnızca konsola gider. Boşluk, konsol klavyeyle açıldıysa konsolundur; yoksa oyunda kalır (tankta ateş) */
    W.addEventListener('keydown', o => {
      if (hal === 'kapali' || o.metaKey || o.ctrlKey || o.altKey) return; const g = o.key === 'Enter', bosluk = klavyeyle && o.key === ' ';
      if (/^\d$/.test(o.key)) o.repeat || rakam(o.key); else if (o.key === 'Backspace') { if (hal === 'kod') { kod = kod.slice(0, -1); nokta(); } } else if (o.key === 'Escape') kapat();
      else if (g && o.repeat) { } else if (g && hal === 'delik') anahtar(); else if ((g && klavyeyle || bosluk) && hal === 'anahtar') cevir(); else if ((g && klavyeyle || bosluk) && hal === 'hazir') basildi(); else if (g && /anahtar|hazir/.test(hal)) uyar(); else if (!g && !bosluk) return;
      if (disari) disari = Date.now(); yutulan.add(o.code); o.preventDefault(); o.stopImmediatePropagation();
    }, true);
    W.addEventListener('keyup', o => { if (yutulan.delete(o.code)) { o.preventDefault(); o.stopImmediatePropagation(); } }, true);
    if (W.matchMedia('(hover:hover)').matches && mb.matches(':hover')) uzeri(); // betik, fare düğmenin üstündeyken yüklendi
  }
  /* köşedeki düğmeye tıklandı, dokunuldu ya da klavyeyle basıldı */
  function tikla(o) { A.ham().clearTimeout(acT); const t = o.pointerType || sonTur; klavyeyle = o.detail === 0; dokun = !klavyeyle && (t === 'touch' || t === 'pen'); ac(); }
  /* fare konsoldan çıkınca kapı kapanır; şifre yazılmaya başlandıysa ya da girildiyse biraz daha bekler */
  function bak() { if (!disari || dokun) return; const s = { kod: kod ? 5000 : 1500, delik: 8000, anahtar: 8000, hazir: 8000 }[hal]; if (s && Date.now() - disari > s) kapat(); }

  /* ---- akış. Konsol kapanırsa tur değişir, bekleyen adımlar sürmez ---- */
  const bekle = ms => { const t = tur; return new Promise(o => A.ham().setTimeout(() => { if (t === tur) o(); }, ms)); };
  const yaz = (m, r = '') => { $('.led span').textContent = m; kon.dataset.r = r; }, git = h => { hal = h; kon.dataset.h = h; }, sinif = (...s) => kon.classList.add(...s);
  const nokta = () => kon.querySelectorAll('.nok i').forEach((e, i) => e.classList.toggle('v', i < kod.length));
  const uyar = () => { const e = $('.led'); e.animate([{ transform: 'none' }, { transform: 'scale(1.04)', filter: 'brightness(1.9)' }, { transform: 'none' }], { duration: 320 }); };
  async function ac() {
    if (hal !== 'kapali' || mb.hidden) return; if (!kon) kabuk(); olcek(); void kon.offsetWidth; tur++; ses.hazirla(); git('aciliyor'); kod = ''; disari = 0; izle = A.ham().setInterval(bak, 250); nokta(); mb.classList.add('giz'); kon.classList.remove('kapat'); sinif('gor'); yaz('KAPI AÇILIYOR'); ses.cal('tok');
    await bekle(460); sinif('cark'); ses.cal('cark'); await bekle(560); sinif('kapi'); ses.cal('kapi'); await bekle(640); sinif('klvac'); yaz('ŞİFREYİ GİR');
    await bekle(360); git('kod'); // tuşlar yerine oturmadan basılırsa yandaki rakama denk geliyordu
  }
  /* b: ekranda basılan tuş. Klavyeden yazılan rakam ekrandaki tuşta gösterilmez, yandan bakan şifreyi okuyamasın */
  function rakam(n, b) { if (hal !== 'kod') return; if (b) { b.classList.add('bsl'); A.ham().setTimeout(() => b.classList.remove('bsl'), 90); } ses.cal('bip'); kod += n; nokta(); if (kod.length === A.hane) denetle(); }
  async function denetle() {
    git('denetim'); yaz('DENETLENİYOR'); const t = tur, k = kod; kod = ''; const [ok] = await Promise.all([A.dogru(k).catch(() => null), new Promise(o => A.ham().setTimeout(o, 700))]); if (t !== tur) return;
    if (!ok) { yaz(ok === null ? 'DENETLENEMEDİ' : 'ŞİFRE YANLIŞ', 'kotu'); git('yanlis'); sinif('yanlis'); ses.cal('hata'); await bekle(1150); kon.classList.remove('yanlis'); nokta(); git('kod'); return yaz('ŞİFREYİ GİR'); }
    sinif('tamam'); yaz('ŞİFRE DOĞRU', 'iyi'); ses.cal('dogru'); await bekle(600); sinif('ambar'); ses.cal('ambar'); await bekle(780); git('delik'); yaz(dokun ? 'DELİĞE DOKUN' : 'ENTER’A BAS');
  }
  async function anahtar() { git('iniyor'); yaz('ANAHTAR GELİYOR'); sinif('iner'); ses.cal('vin'); await bekle(1040); ses.cal('sok'); await bekle(260); git('anahtar'); yaz(dokun ? 'ANAHTARA DOKUN' : 'ANAHTARA TIKLA'); }
  async function cevir() { git('donuyor'); sinif('don'); ses.cal('cevir'); await bekle(620); yaz('KİLİT AÇILDI', 'iyi'); await bekle(260); sinif('cam'); ses.cal('cam'); await bekle(460); git('hazir'); yaz('KIRMIZI DÜĞMEYE BAS', 'iyi'); }
  async function basildi() {
    if (hal !== 'hazir') { const d = $('.dg'); d.classList.remove('sal'); void d.offsetWidth; d.classList.add('sal'); return uyar(); }
    git('basildi'); sinif('bs'); yaz('MOLA BAŞLIYOR', 'iyi'); A.bas(); await bekle(1000); kapat(true);
  }
  const SINIF = ['klvac', 'tamam', 'yanlis', 'ambar', 'iner', 'don', 'cam', 'bs'];
  async function kapat(hemen) {
    if (hal === 'kapali' || hal === 'kapaniyor') return; tur++; git('kapaniyor'); kod = ''; ayril = !disari && !dokun; disari = 0;
    if (!hemen) { yaz('KAPI KAPANIYOR'); sinif('kapat'); kon.classList.remove('kapi', 'klvac'); ses.cal('tok'); await bekle(640); }
    kon.classList.remove('gor'); mb.classList.remove('giz'); await bekle(380); kon.classList.remove('kapi', 'cark', 'kapat', ...SINIF); nokta(); git('kapali'); klavyeyle = false; A.ham().clearTimeout(izle);
  }
  return { kur, tikla, ac, kapat, hal: () => hal };
})();
