/* Müzik çalar + ses efektleri. Müzikler bu uygulama için bestelendi (muzik/*.mp3); efektler anlık üretilir. */
const AYAR_K = 'haritasiz-gun-ayar-v1';
const AYAR = Object.assign({ muz: 1, vol: .55, efe: 1, par: 0 }, (() => { try { return JSON.parse(localStorage.getItem(AYAR_K)) || {}; } catch { return {}; } })());
const ayarYaz = () => { try { localStorage.setItem(AYAR_K, JSON.stringify(AYAR)); } catch { } };

const Ses = (() => {
  const PARCA = [
    { f: 'bozkir', ad: 'Bozkır Gecesi', not: 'Ateş başında sakin ritim' },
    { f: 'ege', ad: 'Ege Akşamı', not: 'Dalga sesi, telli çalgı' },
    { f: 'karadeniz', ad: 'Karadeniz Yağmuru', not: 'Yağmur altında piyano' },
    { f: 'yagmur', ad: 'Sadece Yağmur', not: 'Ezgi yok, en sakin seçenek', tek: 1 },
  ];
  const SESSIZ = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
  let ac = null, efk = null, au = null, mg = null, blob = {}, durum = 'dur', kis = 1, kisT = 0, dinle = () => { }, sira = 0;
  const bildir = () => dinle(durum);
  function ctx() {
    if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); efk = ac.createGain(); efk.gain.value = .55; const k = ac.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 5; efk.connect(k).connect(ac.destination); }
    if (ac.state === 'suspended') ac.resume().catch(() => { });
    return ac;
  }
  /* ---- müzik ---- */
  function oge() {
    if (au) return au; au = new Audio(); au.preload = 'auto';
    au.volume = .5; const ayarli = Math.abs(au.volume - .5) < .01; // iOS'ta volume değişmez: WebAudio kazancına bağla
    if (!ayarli && ctx()) { try { mg = ac.createGain(); ac.createMediaElementSource(au).connect(mg).connect(ac.destination); } catch { mg = null; } }
    au.addEventListener('ended', () => { if (au.dataset.p == null) return; /* sessiz izin sesi */ if (PARCA[AYAR.par].tek) { au.currentTime = 0; au.play().catch(() => { }); } else sec((AYAR.par + 1) % 3); });
    au.addEventListener('playing', () => { if (au.src !== SESSIZ && AYAR.muz) { durum = 'cal'; bildir(); } });
    return au;
  }
  const duzey = () => { const v = Math.max(0, Math.min(1, AYAR.vol)) ** 1.6 * kis; if (mg) mg.gain.setTargetAtTime(v, ac.currentTime, .08); else if (au) au.volume = v; };
  async function yukle(i) { const f = PARCA[i].f; if (blob[f]) return blob[f]; const r = await fetch('muzik/' + f + '.mp3'); if (!r.ok) throw 0; return blob[f] = URL.createObjectURL(await r.blob()); }
  async function cal() {
    if (!AYAR.muz) return; const a = oge(), ben = ++sira, i = AYAR.par; ctx();
    if (durum === 'dur' && !a.src) { a.src = SESSIZ; a.play().catch(() => { }); } // ilk dokunuşta oynatma izni al
    durum = 'yukle'; bildir(); let u; try { u = await yukle(i); } catch { u = 'muzik/' + PARCA[i].f + '.mp3'; }
    if (ben !== sira || !AYAR.muz) return; if (a.dataset.p !== String(i)) { a.src = u; a.dataset.p = i; }
    duzey(); try { await a.play(); durum = 'cal'; } catch { durum = 'bekle'; } bildir(); baslik();
    if (!PARCA[i].tek) setTimeout(() => yukle((i + 1) % 3).catch(() => { }), 60000);
  }
  function baslik() { try { navigator.mediaSession.metadata = new MediaMetadata({ title: PARCA[AYAR.par].ad, artist: 'Pusula Timi Radyosu', album: 'Haritasız Gün' }); } catch { } }
  function sec(i) { AYAR.par = i; AYAR.muz = 1; ayarYaz(); cal(); }
  function dur() { sira++; AYAR.muz = 0; ayarYaz(); au?.pause(); durum = 'dur'; bildir(); }
  function kisik(ms = 900, o = .35) { kis = o; duzey(); clearTimeout(kisT); if (ms) kisT = setTimeout(() => { let k = 0; const f = () => { kis = Math.min(1, o + (1 - o) * (++k / 14)); duzey(); if (k < 14) kisT = setTimeout(f, 45); }; f(); }, ms); }

  /* ---- efektler ---- */
  const nota = (f, t, d, v = .2, tip = 'triangle', o = {}) => { const s = ac.createOscillator(), g = ac.createGain(), T = ac.currentTime + t; s.type = tip; s.frequency.setValueAtTime(f, T); if (o.f2) s.frequency.exponentialRampToValueAtTime(o.f2, T + d); g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(v, T + (o.a || .008)); g.gain.exponentialRampToValueAtTime(.0008, T + d); s.connect(g); let u = g; if (o.lp) { const l = ac.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = o.lp; g.connect(l); u = l; } u.connect(efk); s.start(T); s.stop(T + d + .05); };
  let gb = null; const gur = (t, d, v, f1, f2, q = 1, tip = 'bandpass') => { if (!gb) { gb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const x = gb.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), T = ac.currentTime + t; s.buffer = gb; s.loop = true; b.type = tip; b.Q.value = q; b.frequency.setValueAtTime(f1, T); b.frequency.exponentialRampToValueAtTime(f2, T + d); g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(v, T + .008); g.gain.exponentialRampToValueAtTime(.0008, T + d); s.connect(b).connect(g).connect(efk); s.start(T, Math.random() * .8); s.stop(T + d + .05); };
  // sinema tarzı kalın bakır nefes: akortsuz testere dişleri, açılıp kapanan süzgeç, altta sinüs
  const bakir = (t, d, v, kok = 55, ust = 900) => { const T = ac.currentTime + t, l = ac.createBiquadFilter(), g = ac.createGain(); l.type = 'lowpass'; l.Q.value = 1.2; l.frequency.setValueAtTime(130, T); l.frequency.exponentialRampToValueAtTime(ust, T + d * .22); l.frequency.exponentialRampToValueAtTime(110, T + d); g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(v, T + d * .07); g.gain.setValueAtTime(v, T + d * .35); g.gain.exponentialRampToValueAtTime(.0008, T + d); l.connect(g).connect(efk); for (const [f, dt] of [[1, -7], [1, 6], [1.5, 3], [2, -5]]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = kok * f; o.detune.value = dt; o.connect(l); o.start(T); o.stop(T + d + .05); } nota(kok, t, d * .9, v * 1.5, 'sine', { a: .04 }); };
  const GAM = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
  const E = {
    tik: () => { gur(0, .035, .16, 3200, 2200, 2); nota(720, 0, .05, .05, 'sine'); },
    dogru: (k = 0) => { const n = Math.min(5, k); gur(0, .12, .07, 2600, 5200, 1.2); [0, 2, 3].forEach((s, i) => nota(GAM[Math.min(7, n + s > 7 ? 7 : n + s)], .05 + i * .075, .34, .15, 'triangle')); nota(GAM[Math.min(7, n + 3)] * 2, .22, .5, .045, 'sine'); },
    yanlis: () => { nota(329.63, 0, .22, .10, 'triangle', { f2: 311 }); nota(246.94, .14, .4, .10, 'triangle', { f2: 220, lp: 1400 }); },
    vurus: () => { nota(150, 0, .42, .46, 'sine', { f2: 34, a: .004 }); gur(0, .09, .26, 3800, 900, .7); gur(.02, .5, .17, 900, 90, .6, 'lowpass'); nota(1480, 0, .16, .035, 'sine', { f2: 720 }); },
    silme: () => { gur(0, .22, .13, 500, 4200, 1.4); nota(96, .2, .55, .42, 'sine', { f2: 30, a: .004 }); gur(.2, .5, .2, 700, 80, .7, 'lowpass'); },
    sahne: () => { nota(62, 0, 1.6, .22, 'sine', { f2: 41, a: .02 }); gur(0, 1.3, .06, 260, 90, .8, 'lowpass'); },
    kart: () => gur(0, .2, .13, 700, 4200, .9),
    yildiz: (i = 0) => { nota([659.25, 783.99, 1046.5][i], 0, .7, .17, 'triangle'); nota([659.25, 783.99, 1046.5][i] * 2.01, .02, .5, .05, 'sine'); },
    zafer: () => { kisik(2400); [[0, [523.25, 659.25, 783.99]], [.18, [523.25, 659.25, 783.99]], [.36, [587.33, 698.46, 880]], [.62, [659.25, 783.99, 1046.5]]].forEach(([t, a], i) => a.forEach(f => nota(f, t, i === 3 ? 1.3 : .26, .085, 'sawtooth', { lp: 2300, a: .02 }))); nota(130.81, .62, 1.2, .2, 'triangle'); nota(261.63, 0, .5, .1, 'triangle'); },
    kahraman: () => { kisik(3000); gur(0, .8, .10, 300, 6500, .7); nota(58, .72, 1.5, .34, 'sine', { f2: 43, a: .01 }); gur(.72, .8, .12, 1200, 120, .6, 'lowpass'); [196, 293.66, 392, 587.33].forEach(f => nota(f, .72, 2.1, .075, 'sawtooth', { lp: 1500, a: .12 })); [783.99, 1174.66, 1567.98].forEach((f, i) => nota(f, 1.0 + i * .11, 1.2, .07, 'triangle')); },
    boss: () => { kisik(2600); bakir(0, 2.3, .20, 49, 760); gur(0, 1.6, .10, 420, 70, .7, 'lowpass'); },
    faz: () => { kisik(3000); gur(0, .95, .13, 220, 5200, .8); nota(98, 0, .95, .10, 'sawtooth', { f2: 196, lp: 900, a: .3 }); bakir(.95, 2.1, .22, 43.65, 980); gur(.95, .7, .2, 1400, 80, .6, 'lowpass'); },
    pat: () => { nota(420, 0, .08, .16, 'sine', { f2: 900 }); gur(0, .06, .12, 2400, 1200, 1); },
    firlat: () => gur(0, .13, .1, 1200, 3600, 2.4),
    say: () => nota(880, 0, .07, .1, 'sine'),
    guc: () => { [523.25, 783.99, 1174.66].forEach((f, i) => nota(f, i * .06, .45, .12, 'triangle')); gur(0, .35, .07, 900, 5000, 1); },
  };
  const cagir = (ad, ...a) => { if (!AYAR.efe) return; try { if (ctx()) E[ad]?.(...a); } catch { } };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && AYAR.muz && durum === 'cal' && au?.paused) au.play().catch(() => { }); });
  return { PARCA, cal, dur, sec, duzey, kisik, cagir, durum: () => durum, dinle: f => dinle = f, hazir: () => durum !== 'dur' };
})();
const ses = (ad, ...a) => Ses.cagir(ad, ...a);

/* ---- kartı sesli oku (tarayıcının Türkçe sesi varsa) ---- */
const Oku = (() => {
  const S = window.speechSynthesis; let v = null; const bul = () => { try { v = S.getVoices().find(x => /^tr/i.test(x.lang)) || null; } catch { } }; if (S) { bul(); try { S.addEventListener('voiceschanged', bul); } catch { } }
  return { var: () => !!v, dur: () => { try { S?.cancel(); } catch { } Ses.kisik(1); }, oku(t, son) { if (!v) return son?.(); S.cancel(); const u = new SpeechSynthesisUtterance(t); u.voice = v; u.lang = 'tr-TR'; u.rate = .98; u.onend = u.onerror = () => { Ses.kisik(1); son?.(); }; Ses.kisik(0, .22); S.speak(u); }, konusuyor: () => !!S?.speaking };
})();
