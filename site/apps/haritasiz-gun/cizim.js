/* Görseller: 3B modellenip çizilmiş özgün karakterler ve sahneler (g/*.webp) + ortak çizim yardımcıları ve simgeler. */
const INK = '#191a35';
let _uid = 0;
const nid = () => 'g' + (++_uid);
const sh = (d, c, x = '') => `<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
const ln = (d, c = INK, w = 4, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const fl = (d, c, x = '') => `<path d="${d}" fill="${c}" ${x}/>`;
const el = (cx, cy, rx, ry, c, x = `stroke="${INK}" stroke-width="4.5"`) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}" ${x}/>`;
const NS = 'stroke="none"';

/* ---- Karakter ve sahne görselleri ---- */
const OLCU = {bora: [969, 900], bora_h: [775, 720], boylam: [630, 900], boylam_h: [504, 720], dalga: [613, 900], dalga_h: [491, 720], doruk: [575, 900], doruk_h: [460, 720], dugum: [803, 760], dy_daginik: [900, 532], dy_dik: [900, 532], dy_ev: [1000, 460], dy_goc: [1000, 400], dy_kiyi: [900, 532], dy_paralel: [900, 532], dy_toplu: [900, 532], dy_yamac: [900, 532], dy_yersekil: [1000, 440], dy_yogun: [1000, 420], dy_yukselti: [900, 532], enlem: [733, 900], enlem_h: [586, 720], girdap: [1166, 760], guve: [943, 760], heyelan: [883, 760], kal_altin: [553, 1000], kal_bozkir: [553, 1000], kal_buz: [553, 1000], kal_orman: [553, 1000], kal_roket: [553, 1000], kal_sari: [553, 1000], karman: [758, 760], kerpic: [869, 900], kerpic_h: [695, 720], kk_altin: [40, 520], kk_bozkir: [37, 520], kk_buz: [37, 520], kk_orman: [36, 520], kk_roket: [37, 520], kk_sari: [39, 520], oy_altin: [553, 1000], oy_kor: [553, 1000], oy_mavi: [553, 1000], oy_mor: [553, 1000], oy_yesil: [553, 1000], projektor: [992, 392], pusula: [833, 760], silgi1: [1025, 1000], silgi2: [1025, 1000], tabela: [645, 760], turna: [892, 900], turna_h: [713, 720], yuz_altin: [168, 168], yuz_bora: [168, 168], yuz_boss: [168, 168], yuz_boylam: [168, 168], yuz_dalga: [168, 168], yuz_doruk: [168, 168], yuz_enlem: [168, 168], yuz_kerpic: [168, 168], yuz_kor: [168, 168], yuz_mavi: [168, 168], yuz_mor: [168, 168], yuz_turna: [168, 168], yuz_yesil: [168, 168]};
const res = (k, ad, c = '') => { const [w, h] = OLCU[k] || [3, 4]; return `<img class="${c}" src="g/${k}.webp" width="${w}" height="${h}" alt="${ad}" decoding="async" draggable="false">`; };
const kahGor = (k, c = '') => `<span class="sp ${c}">${res(k, TIM[k].ad)}</span>`;            // kurtarılmış kahraman
const izGor = (k, c = '') => `<span class="sp iz ${c}">${res(k + '_h', TIM[k].ad + ' (silinmiş)')}</span>`; // hologram izi
const oyunGor = (z, kal, c = '') => `<span class="sp oyn ${c}">${res('oy_' + (ZIRH[z] ? z : 'mavi'), 'Haritacı zırhı')}${res('kal_' + (KALEMLER[kal] ? kal : 'sari'), '', 'mz')}</span>`; // oyuncu + mızrak katmanı
const silGor = (k, c = '') => `<span class="sp ${c}">${res(k, 'Silinti')}</span>`;
const bossGor = (f = 1, c = '') => `<span class="sp ${c}">${res('silgi' + f, 'Kara Silgi')}</span>`;
const sahGor = (i, c = '') => `<img class="bg ${c}" src="g/sh_${i}.webp" alt="" decoding="async" draggable="false">`;
const ZIRH = { mavi: ['Kutup', '#38c4ff'], kor: ['Kor', '#ff6a2c'], yesil: ['Orman', '#45e683'], mor: ['Gece', '#b06bff'], altin: ['Pusula', '#ffc24a'] };
const KALEMLER = { // ad, ışık rengi, koyu, mürekkep
  sari: ['İlk Kalem', '#ffc247', '#a06a10', 0], roket: ['Kor Uç', '#ff5a3a', '#8e1f12', 20], buz: ['Kutup Ucu', '#62d9ff', '#1b6f96', 35],
  orman: ['Orman Ucu', '#54f084', '#157a3c', 50], bozkir: ['Bozkır Ucu', '#ffa257', '#8a4a18', 70], altin: ['Pusula Altını', '#ffe48a', '#b98a1e', 120],
};


/* ---- Simgeler (24×24) ---- */
const IK = {
  mur: '<path d="M12 2.5C8 8 5.5 11.3 5.5 15a6.5 6.5 0 0 0 13 0c0-3.700-2.500-7-6.500-12.500Z" fill="currentColor"/><path d="M9 15.500a3.200 3.200 0 0 0 2.600 3" stroke="#fff" stroke-width="1.800" fill="none" stroke-linecap="round"/>',
  yildiz: '<path d="m12 2.200 3 6.400 6.900.9-5.100 4.800 1.300 6.900L12 17.900l-6.100 3.300 1.300-6.900L2.100 9.500l6.900-.9Z" fill="currentColor"/>',
  kilit: '<rect x="4.500" y="10.500" width="15" height="11" rx="2.500" fill="currentColor"/><path d="M7.500 10.500V8a4.500 4.500 0 0 1 9 0v2.500" fill="none" stroke="currentColor" stroke-width="2.600"/><circle cx="12" cy="15.500" r="1.700" fill="#fff"/>',
  nota: '<path d="M9 18.500V5.500l11-2.500v12.500" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linejoin="round"/><ellipse cx="6.300" cy="18.500" rx="3.300" ry="2.700" fill="currentColor"/><ellipse cx="17.200" cy="15.700" rx="3.300" ry="2.700" fill="currentColor"/>',
  oynat: '<path d="M7 4.500v15l12-7.500Z" fill="currentColor"/>', dur: '<path d="M6.500 5h4v14h-4zM13.500 5h4v14h-4z" fill="currentColor"/>',
  ses: '<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500Z" fill="currentColor"/><path d="M15 9a4.200 4.200 0 0 1 0 6M17.500 6.500a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>',
  sessiz: '<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500Z" fill="currentColor"/><path d="m16 9.500 5 5m0-5-5 5" stroke="currentColor" stroke-width="2.300" stroke-linecap="round"/>',
  ok: '<path d="M4 12h15m-6-6.500 6.500 6.500-6.500 6.500" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/>',
  geri: '<path d="M20 12H5m6-6.500L4.500 12l6.500 6.500" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/>',
  tik: '<path d="m4.500 12.500 5 5.500L19.500 6.500" fill="none" stroke="currentColor" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/>',
  carpi: '<path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="3.400" stroke-linecap="round"/>',
  kalkan: '<path d="M12 2.500 4 5.500v6c0 5 3.300 8.300 8 10 4.700-1.700 8-5 8-10v-6Z" fill="currentColor"/>',
  ampul: '<path d="M12 2.500a7 7 0 0 0-4 12.700V18h8v-2.800A7 7 0 0 0 12 2.500Z" fill="currentColor"/><path d="M9 21h6" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>',
  kitap: '<path d="M3 5.500c3.500-1.500 6.500-1 9 1 2.500-2 5.500-2.500 9-1V19c-3.500-1.300-6.500-.9-9 1-2.500-1.900-5.500-2.300-9-1Z" fill="currentColor"/><path d="M12 7v12.500" stroke="#fff" stroke-width="1.600"/>',
  kalem: '<path d="m4 20 1.200-5L16 4.200a1.700 1.700 0 0 1 2.400 0l1.400 1.400a1.700 1.700 0 0 1 0 2.400L9 18.800Z" fill="currentColor"/>',
  kupa: '<path d="M7 3h10v2h3.500c0 4-1.500 6.300-4.300 6.800A5 5 0 0 1 13.500 14v3H17v3.500H7V17h3.500v-3a5 5 0 0 1-2.700-2.200C5 11.300 3.500 9 3.500 5H7Z" fill="currentColor"/>',
  hedef: '<circle cx="12" cy="12" r="8.500" fill="none" stroke="currentColor" stroke-width="2.400"/><circle cx="12" cy="12" r="3" fill="currentColor"/><path d="M12 1v5M12 18v5M1 12h5M18 12h5" stroke="currentColor" stroke-width="2.400"/>',
  tekrar: '<path d="M19.500 12a7.500 7.500 0 1 1-2.200-5.300M18.500 3v4.500H14" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>',
  simsek: '<path d="M13.500 2 5 13.500h5.500L9.500 22 19 9.500h-6Z" fill="currentColor"/>',
  notak: '<path d="M9 18.500V5.500l11-2.500v12.500" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linejoin="round" opacity=".55"/><ellipse cx="6.300" cy="18.500" rx="3.300" ry="2.700" fill="currentColor" opacity=".55"/><path d="M3 3l18 18" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/>',
  kisi: '<circle cx="12" cy="8" r="4.300" fill="currentColor"/><path d="M3.500 21c0-4.700 3.800-7.300 8.500-7.300s8.500 2.600 8.500 7.300Z" fill="currentColor"/>',
  arti: '<path d="M12 4.500v15M4.500 12h15" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  asagi: '<path d="m5 9 7 7 7-7" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/>',
  cop: '<path d="M4 6.500h16M9 6V3.500h6V6M6.500 6.500 7.500 21h9l1-14.500" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>',
  karne: '<path d="M4 20V11h4v9ZM10 20V4h4v16ZM16 20v-6h4v6Z" fill="currentColor"/>',
};
const ik = (n, c = '') => `<svg class="ik ${c}" viewBox="0 0 24 24" aria-hidden="true">${IK[n]}</svg>`;
