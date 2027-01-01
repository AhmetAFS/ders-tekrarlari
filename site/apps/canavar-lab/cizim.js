/* Çizimler: vücut figürü (sınavın resimli soruları için) ve kurulan canavar. */
const SIYAH = '#1d2b33';
/* [görünen alan, parlayan şekil] */
const ISIK = {
  kopf: ['20 0 160 128', '<ellipse cx="100" cy="62" rx="58" ry="56"/>'], haar: ['30 0 140 112', '<path d="M62 42Q58 8 76 18 84-2 98 13 112-2 122 16 142 8 138 42 120 24 100 27 80 24 62 42z"/>'],
  auge: ['40 20 120 96', '<circle cx="82" cy="58" r="17"/>'], ohr: ['44 14 160 128', '<circle cx="149" cy="64" r="16"/>'], nase: ['40 20 120 96', '<ellipse cx="100" cy="74" rx="13" ry="11"/>'], mund: ['40 24 120 96', '<ellipse cx="100" cy="94" rx="29" ry="15"/>'],
  zahn: ['64 66 72 58', '<path d="M89 84h11v11H89z"/>'], hals: ['30 40 140 112', '<path d="M86 108h28v19H86z"/>'], schulter: ['20 76 160 128', '<circle cx="137" cy="131" r="16"/>'], brust: ['20 86 160 128', '<ellipse cx="100" cy="143" rx="30" ry="15"/>'],
  bauch: ['20 110 160 128', '<ellipse cx="100" cy="180" rx="28" ry="20"/>'], ruecken: ['10 60 180 144', '<ellipse cx="100" cy="160" rx="31" ry="38"/>'], arm: ['30 96 170 136', '<path class="cz" d="m140 134 26 50"/>'], hand: ['110 150 90 72', '<circle cx="171" cy="196" r="18"/>'],
  finger: ['135 168 70 56', '<path class="cz in" d="m176 200 7 14"/>'], bein: ['20 180 160 128', '<path class="cz" d="M118 212v58"/>'], knie: ['50 190 130 104', '<circle cx="118" cy="240" r="15"/>'], fuss: ['60 212 130 100', '<ellipse cx="128" cy="286" rx="27" ry="14"/>'], zeh: ['96 262 64 51', '<circle cx="148" cy="287" r="7"/>'],
};
const SIMSEK = { kopf: [144, 8], ohr: [166, 40], zahn: [124, 78], hals: [126, 104], bauch: [136, 168], ruecken: [84, 144], arm: [162, 128], knie: [140, 226], fuss: [148, 250] };
function figur(k, agri) {
  const arka = k === 'ruecken', ten = '#9adf9f', koyu = '#6fc27a', c = `stroke="${SIYAH}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  const kol = x => `<path d="M${100 + x * 38} 130l${x * 28} 56" stroke="${SIYAH}" stroke-width="23" stroke-linecap="round"/><path d="M${100 + x * 38} 130l${x * 28} 56" stroke="${ten}" stroke-width="17" stroke-linecap="round"/>${[[-7, 14], [1, 17], [9, 13]].map(([a, b]) => `<path d="m${100 + x * 71} 196 ${x * a} ${b + 3}" stroke="${SIYAH}" stroke-width="10.500" stroke-linecap="round"/>`).join('')}<circle cx="${100 + x * 71}" cy="195" r="12" fill="${ten}" ${c}/>${[[-7, 14], [1, 17], [9, 13]].map(([a, b]) => `<path d="m${100 + x * 71} 196 ${x * a} ${b + 3}" stroke="${ten}" stroke-width="6" stroke-linecap="round"/>`).join('')}`;
  const bac = x => `<path d="M${100 + x * 18} 210v68" stroke="${SIYAH}" stroke-width="25"/><path d="M${100 + x * 18} 210v68" stroke="${ten}" stroke-width="19"/><path d="M${100 + x * 18 - 7} 239q7 6 14 0" fill="none" stroke="${koyu}" stroke-width="3"/><ellipse cx="${100 + x * 27}" cy="286" rx="22" ry="10" fill="${ten}" ${c}/>${[34, 41, 48].map(t => `<circle cx="${100 + x * t}" cy="${t === 48 ? 287 : 289}" r="5" fill="${ten}" stroke="${SIYAH}" stroke-width="2"/>`).join('')}`;
  const sac = `<path d="M62 42Q58 8 76 18 84-2 98 13 112-2 122 16 142 8 138 42 120 24 100 27 80 24 62 42z" fill="#7a3fc4" ${c}/>`;
  const [vb, i] = ISIK[k], s = agri && SIMSEK[k];
  return `<svg class="fg" viewBox="${vb}" aria-hidden="true">${kol(-1)}${kol(1)}${bac(-1)}${bac(1)}<path d="M87 104h26v24H87z" fill="${koyu}" ${c}/><path d="M66 124q34-10 68 0l4 70q-38 12-76 0z" fill="${arka ? ten : '#cdf3c4'}" ${c}/><path d="M62 190q38 12 76 0l2 24h-34l-6-8-6 8H60z" fill="#2f6fb5" ${c}/>
  <circle cx="53" cy="64" r="11" fill="${koyu}" ${c}/><circle cx="147" cy="64" r="11" fill="${koyu}" ${c}/><ellipse cx="100" cy="62" rx="46" ry="46" fill="${ten}" ${c}/>
  ${arka ? `<path d="M56 62Q50 6 76 18 84-2 98 13 112-2 122 16 150 6 144 62 130 92 100 92 70 92 56 62z" fill="#7a3fc4" ${c}/><path d="M100 136v44" stroke="${koyu}" stroke-width="4" stroke-linecap="round"/>` : `${sac}<circle cx="82" cy="58" r="12" fill="#fff" ${c}/><circle cx="118" cy="58" r="12" fill="#fff" ${c}/><circle cx="84" cy="59" r="5" fill="${SIYAH}"/><circle cx="116" cy="59" r="5" fill="${SIYAH}"/>${s ? `<path d="M70 49l19-9M130 49l-19-9" ${c}/>` : ''}<ellipse cx="100" cy="74" rx="8" ry="6" fill="${koyu}" ${c}/><path d="${s && k !== 'zahn' ? 'M80 102q20-20 40 0-20 8-40 0z' : 'M76 84h48q-4 23-24 23T76 84z'}" fill="#7c1f3a" ${c}/>${s && k !== 'zahn' ? '' : '<path d="M79 85h42v9H79z" fill="#fff"/><path d="M89.500 85v9M100 85v9M110.500 85v9" stroke="#1d2b33" stroke-width="1.500"/>'}`}
  <g class="isk ${s ? 'ag' : k === 'kopf' ? 'az' : ''}">${i}</g>${s ? `<path class="sm" transform="translate(${s[0]} ${s[1]}) scale(${k === 'zahn' ? .5 : .85})" d="M10 0 0 16h8L2 32 20 12h-9L18 0zM32 8 24 20h6l-4 12 14-16h-7l6-8z"/>` : ''}</svg>`;
}

/* ---- canavar ---- */
const RENK = { grün: '#55b54a', blau: '#3c8de0', rot: '#e2493d', gelb: '#f4c531', lila: '#8d5bd8', orange: '#f08a2c' }, SACR = { rot: '#d6362b', blau: '#2367c4', grün: '#2f8f3a', gelb: '#f5cf3c', schwarz: '#23262b' };
const SAYI = ['null', 'ein', 'zwei', 'drei', 'vier'], GOZ = { 1: [[120, 92, 24]], 2: [[98, 92, 18], [142, 92, 18]], 3: [[120, 70, 15], [92, 100, 15], [148, 100, 15]], 4: [[98, 74, 14], [142, 74, 14], [88, 106, 14], [152, 106, 14]] };
/* m: r renk, g göz sayısı, a ağız, k kol sayısı, o kulak, s saç rengi ('' yok), z er/sie, ad */
function canavar(m) {
  const t = RENK[m.r], c = `stroke="${SIYAH}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`, kol = [];
  for (let i = 0; i < m.k / 2; i++) for (const x of [-1, 1]) { const y = 150 + i * 30, e = [[62, -34], [66, 12]][i], d = `M${120 + x * 60} ${y}q${x * 30} 14 ${x * (e[0] - 22)} ${e[1]}`; kol.push(`<path d="${d}" fill="none" stroke="${SIYAH}" stroke-width="20" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${t}" stroke-width="12" stroke-linecap="round"/><circle cx="${120 + x * (60 + e[0] - 22)}" cy="${y + e[1]}" r="12" fill="${t}" ${c}/>`); }
  const ob = m.o === 'groß', kulak = m.o ? [-1, 1].map(x => `<path d="M${120 + x * 56} 84q${x * (ob ? 58 : 22)} ${ob ? -52 : -22} ${x * (ob ? 50 : 22)} ${ob ? 14 : 6}-${0} ${ob ? 32 : 16} ${x * (ob ? -42 : -16)} ${ob ? 30 : 16}z" fill="${t}" ${c}/>`).join('') : '';
  return `<svg class="cn" viewBox="0 0 240 262" role="img" aria-label="${m.ad ? m.ad + ', ' : ''}canavar">${kulak}${kol.join('')}<path d="M88 228v18M152 228v18" stroke="${SIYAH}" stroke-width="26" stroke-linecap="round"/><path d="M88 226v18M152 226v18" stroke="${t}" stroke-width="18" stroke-linecap="round"/>
  <path d="M120 34q62 0 66 78 6 60 0 98-6 28-66 28t-66-28q-6-38 0-98 4-78 66-78z" fill="${t}" ${c}/><ellipse cx="120" cy="196" rx="40" ry="30" fill="#fff" opacity=".32"/>
  ${m.s ? `<path d="M78 52Q62 14 88 24 92-4 112 16 122-8 134 16 154-2 154 26 180 16 162 52 140 34 120 36 100 34 78 52z" fill="${SACR[m.s]}" ${c}/>` : ''}
  ${(GOZ[m.g] || []).map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${c}/><circle cx="${x + 1}" cy="${y + 2}" r="${r * .45}" fill="${SIYAH}"/><circle cx="${x + 3}" cy="${y - 1}" r="${r * .15}" fill="#fff"/>`).join('')}
  ${m.a === 'groß' ? `<path d="M74 132h92q-6 42-46 42t-46-42z" fill="#6d1a33" ${c}/><path d="m80 134 9 14 9-14zM142 134l9 14 9-14z" fill="#fff"/><path d="M98 168q22-20 44 0-22 10-44 0z" fill="#f0788c"/>` : m.a ? `<path d="M106 136h28q-2 16-14 16t-14-16z" fill="#6d1a33" ${c}/>` : ''}</svg>`;
}
/* canavarın Almanca tanıtımı */
function anlat(m, adli = true) {
  const P = m.z === 'er' ? 'Er' : 'Sie', S = m.z === 'er' ? 'Sein' : 'Ihr', kol = `${SAYI[m.k]} Arme`, g = m.g ? `${SAYI[m.g]} ${m.g === 1 ? 'Auge' : 'Augen'}` : '';
  return [adli && m.ad ? `Das ist ${m.ad}.` : '', `${P} ist ${m.r}.`, g && m.k ? `${P} hat ${g} und ${kol}.` : g || m.k ? `${P} hat ${g || kol}.` : '', m.s ? `${S}e Haare sind ${m.s}.` : '', m.a ? `${S} Mund ist ${m.a}.` : '', m.o ? `${S}e Ohren sind ${m.o}.` : ''].filter(Boolean);
}
