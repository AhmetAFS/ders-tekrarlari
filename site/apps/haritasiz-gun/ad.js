/* Öğrencinin adı ve ada gelen Türkçe ekler (Deniz’in, Ayşe’nin, Burak’a, Elif’ten…). */
const adTemiz = v => String(v || '').normalize('NFC').replace(/[^\p{L}\p{M}0-9 .'’-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 18).trim();
const adBuyut = v => v.split(' ').map(k => k ? k[0].toLocaleUpperCase('tr') + (/^\p{Lu}{3,}$/u.test(k) ? k.slice(1).toLocaleLowerCase('tr') : k.slice(1)) : k).join(' '); // BURAK → Burak
const adYeter = v => (v.match(/\p{L}/gu) || []).length >= 2;
const INCE_AD = /(?:kemal|cemal|celal|bilal|hilal|nihal|zuhal|ikbal|iclal|meral|seval|resul)$/; // kalın ünlüyle bitip ince ek alan adlar
function ekAd(ad, tur) {
  const k = ad.toLocaleLowerCase('tr').replace(/[^\p{L}]+$/u, ''), son = k.slice(-1);
  const un = [...k].filter(h => 'aâáàãåeéêèëıiîíìoóôòõöuûúùüä'.includes(h)).pop() || 'e', acik = 'aâáàãåeéêèëıiîíìoóôòõöuûúùüä'.includes(son);
  let kalin = 'aâáàãåıoóôòõuûúù'.includes(un); const yuv = 'oóôòõöuûúùü'.includes(un); if (INCE_AD.test(k)) kalin = false;
  const dort = kalin ? (yuv ? 'u' : 'ı') : (yuv ? 'ü' : 'i'), iki = kalin ? 'a' : 'e', sert = 'fstkçşhp'.includes(son) ? 't' : 'd';
  return '’' + ({ in: (acik ? 'n' : '') + dort + 'n', e: (acik ? 'y' : '') + iki, i: (acik ? 'y' : '') + dort, den: sert + iki + 'n', de: sert + iki, le: (acik ? 'y' : '') + 'l' + iki }[tur] || '');
}
