/* Canavar Laboratuvarı: kartlar ve sorular. Soru kimliklerini değiştirme, ilerleme ve günlük tekrar onlara bağlı.
   t: sec (o[0] doğru) | yaz (y: kabul edilen cevaplar ya da ic: cevapta geçmesi yeterli kelimeler) | es (c: [sol, sağ]) | ayir (k: kutular, l: [metin, kutu]) | diz (l: doğru sırada, n: noktalama) | cok (r: satırlar, her biri f ya da s ile y; en çok bir yanlış affedilir)
   de: doğru cevabın Almancası (sesli okunur), e: açıklama, f: çizim, x: okuma metni, g: grup (deneme sınavı hangi sorulardan seçeceğini buna göre bilir).
   Sınır: sorular ve yazma görevleri birlikte en çok 50. */

/* kimlik: [artikel, kelime, Türkçe, çoğul, ağrı adı] */
const PARCA = {
  kopf: ['der', 'Kopf', 'baş, kafa', 'Köpfe', 'Kopfschmerzen'], haar: ['das', 'Haar', 'saç', 'Haare'], auge: ['das', 'Auge', 'göz', 'Augen'], ohr: ['das', 'Ohr', 'kulak', 'Ohren', 'Ohrenschmerzen'],
  nase: ['die', 'Nase', 'burun', 'Nasen'], mund: ['der', 'Mund', 'ağız', 'Münder'], zahn: ['der', 'Zahn', 'diş', 'Zähne', 'Zahnschmerzen'], hals: ['der', 'Hals', 'boyun, boğaz', 'Hälse', 'Halsschmerzen'],
  schulter: ['die', 'Schulter', 'omuz', 'Schultern'], brust: ['die', 'Brust', 'göğüs', ''], bauch: ['der', 'Bauch', 'karın', 'Bäuche', 'Bauchschmerzen'], ruecken: ['der', 'Rücken', 'sırt', 'Rücken', 'Rückenschmerzen'],
  arm: ['der', 'Arm', 'kol', 'Arme', 'Armschmerzen'], hand: ['die', 'Hand', 'el', 'Hände'], finger: ['der', 'Finger', 'parmak', 'Finger'],
  bein: ['das', 'Bein', 'bacak', 'Beine'], knie: ['das', 'Knie', 'diz', 'Knie', 'Knieschmerzen'], fuss: ['der', 'Fuß', 'ayak', 'Füße', 'Fußschmerzen'], zeh: ['der', 'Zeh', 'ayak parmağı', 'Zehen'],
};
const AGRI = Object.keys(PARCA).filter(k => PARCA[k][4]);
const art = a => `<b class="${a}">${a}</b>`;

/* sein/ihr: [kimlik, ad, e(rkek)/k(ız), isim, der/die/das/pl, yüklem] */
const SEINIHR = [
  ['p1', 'Mia', 'k', 'Augen', 'pl', 'sind blau'], ['p2', 'Tom', 'e', 'Nase', 'die', 'ist groß'], ['p3', 'Clara', 'k', 'Mund', 'der', 'ist klein'], ['p4', 'Leo', 'e', 'Knie', 'das', 'tut weh'], ['p6', 'Nina', 'k', 'Hand', 'die', 'ist klein'], ['p7', 'Ben', 'e', 'Kopf', 'der', 'tut weh'], ['p8', 'Sofia', 'k', 'Auge', 'das', 'ist grün'],
  ['p9', 'Jonas', 'e', 'Haare', 'pl', 'sind lang'],
];
const sahip = (z, a) => (z === 'e' ? 'sein' : 'ihr') + (a === 'die' || a === 'pl' ? 'e' : ''), bas = s => s[0].toUpperCase() + s.slice(1);

const METIN = [
  { id: 'jonas', b: 'Jonas', m: 'Hallo! Ich heiße Jonas. Ich bin zwölf Jahre alt. Ich komme aus Österreich und wohne in Wien. Ich spreche Deutsch und Englisch. Ich bin groß. Ich habe blonde Haare und blaue Augen. Meine Familie ist groß. Ich habe einen Bruder und zwei Schwestern. Mein Bruder heißt Max. Er ist acht Jahre alt. Heute bin ich krank. Ich habe Halsschmerzen.', soru: [
    ['Wie heißt der Junge?', ['jonas'], 'Er heißt Jonas.', 'Oğlanın adı soruluyor. Max onun kardeşi.'],
    ['Wie alt ist Jonas?', ['12', 'zwölf'], 'Er ist zwölf Jahre alt.', '<b>Wie alt?</b> yaş sorar. Sekiz yaşında olan, kardeşi Max.'],
    ['Woher kommt Jonas?', ['österreich'], 'Er kommt aus Österreich.', '<b>Woher?</b> “nereden” demektir; cevap <b>aus</b> ile başlar. Viyana oturduğu şehir.'],
    ['Wie viele Schwestern hat Jonas?', ['2', 'zwei'], 'Er hat zwei Schwestern.', '<b>Wie viele?</b> “kaç tane” demektir.'],
    ['Was hat Jonas? Halsschmerzen oder Zahnschmerzen?', ['halsschmerzen'], 'Er hat Halsschmerzen.', 'Son cümlede yazıyor: Ich habe Halsschmerzen.']] },
  { id: 'grummel', b: 'Grummel', m: 'Das ist Grummel. Er ist ein Monster. Er ist zwanzig Jahre alt und wohnt im Labor. Er hat drei Augen und vier Arme. Sein Kopf ist klein, aber sein Bauch ist groß. Seine Haare sind grün. Seine Schwester heißt Zilla. Ihre Haare sind blau. Heute ist Grummel krank. Er hat Zahnschmerzen.', soru: [
    ['Wie viele Augen hat Grummel?', ['3', 'drei'], 'Er hat drei Augen.', 'Üç göz, dört kol.'],
    ['Wie ist sein Kopf?', ['klein'], 'Sein Kopf ist klein.', 'Başı küçük, karnı büyük: <b>aber</b> “ama” demektir.'],
    ['Wie heißt seine Schwester?', ['zilla'], 'Seine Schwester heißt Zilla.', '<b>seine Schwester</b>: onun (Grummel’in) kız kardeşi.'],
    ['Wie sind Zillas Haare?', ['blau'], 'Ihre Haare sind blau.', '<b>Ihre</b> Haare Zilla’nın saçları; <b>seine</b> Haare Grummel’in saçları.'],
    ['Was hat Grummel heute?', ['zahnschmerzen'], 'Er hat Zahnschmerzen.', 'Son cümlede yazıyor: dişi ağrıyor.']] },
];

const fiil = (id, s, o, de, e) => ({ id, g: 'fiil', t: 'sec', s, o, de, e });
const ISTASYON = [
  { id: 'koerper', h: 'A', ad: 'Parça Deposu', konu: 'Vücut bölümleri', de: 'Körperteile', acar: ['goz', 'Canavarına göz ekle'],
    kart: [
      { b: 'Dokun, gör, dinle', ozel: 'vucut' },
      { b: 'der, die, das', m: `<p>Kelimeyi artikeliyle birlikte ezberle. İki küçük ipucu:</p><ul><li>Sınav listesinde ${art('die')} alan yalnızca dört kelime var: <b>Nase, Hand, Schulter, Brust</b>.</li><li>${art('das')} alanlar: <b>Auge, Ohr, Haar, Bein, Knie</b>. Gerisi ${art('der')}.</li></ul><p class="soz">Almancada bütün isimler büyük harfle başlar: <b>der Kopf</b>, der kopf değil.</p>` },
      { b: 'Bir tane, iki tane', m: '<table><tr><td>ein Auge</td><td>zwei Augen</td></tr><tr><td>ein Ohr</td><td>zwei Ohren</td></tr><tr><td>eine Hand</td><td>zwei Hände</td></tr><tr><td>ein Fuß</td><td>zwei Füße</td></tr><tr><td>ein Arm</td><td>zwei Arme</td></tr></table><p>Çoğulun artikeli hep <b class="die">die</b>: die Augen, die Haare.</p>', ses: 'Ich habe zwei Augen, zwei Ohren, zwei Hände und zwei Füße.' },
    ],
    soru: [
      ...[['auge', 'mund', 'finger', 'fuss', 'kopf'], ['nase', 'ohr', 'hand', 'bauch', 'knie'], ['haar', 'hals', 'arm', 'bein', 'ruecken'], ['zahn', 'schulter', 'brust', 'zeh']].map((L, i) => ({ id: 'w' + (i + 1), g: L.length === 5 ? 'yaz' : '', t: 'cok', s: 'Welche Körperteile sind das? Schreibe!', r: L.map(k => { const [a, w] = PARCA[k]; return { k, f: k, y: [`${a} ${w}`, w], de: `${a} ${w}` }; }), de: L.map(k => `${PARCA[k][0]} ${PARCA[k][1]}`).join(', '), e: L.map(k => `<b class="${PARCA[k][0]}">${PARCA[k][0]} ${PARCA[k][1]}</b>: ${PARCA[k][2]}`).join('<br>') })),
      ...[['ay1', ['kopf', 'nase', 'ohr', 'bauch', 'hand', 'knie', 'arm', 'haar', 'finger']], ['ay2', ['fuss', 'auge', 'schulter', 'mund', 'bein', 'brust', 'hals', 'ruecken', 'zahn', 'zeh']]].map(([id, L]) => ({ id, t: 'ayir', s: 'Her parçayı artikelinin kutusuna at.', k: ['der', 'die', 'das'], l: L.map(k => [PARCA[k][1], ['der', 'die', 'das'].indexOf(PARCA[k][0])]), e: 'die: Nase, Hand, Schulter, Brust. das: Auge, Ohr, Haar, Bein, Knie. Gerisi der.' })),
      { id: 'cogul', t: 'es', s: 'Bir taneyi iki taneye bağla.', c: [['ein Auge', 'zwei Augen'], ['ein Ohr', 'zwei Ohren'], ['eine Hand', 'zwei Hände'], ['ein Fuß', 'zwei Füße'], ['ein Arm', 'zwei Arme']], de: 'zwei Augen, zwei Ohren, zwei Hände, zwei Füße, zwei Arme', e: 'Hand ve Fuß çoğulda nokta alır: <b>Hände, Füße</b>.' },
    ] },
  { id: 'schmerz', h: 'B', ad: 'Tamir Masası', konu: 'Ağrıyan yerler', de: 'Was tut weh?', acar: ['agiz', 'Canavarına ağız ekle'],
    kart: [
      { b: 'Ağrıyı söylemenin iki yolu', m: '<p class="iri">Mein Kopf tut weh.</p><p>Başım ağrıyor. Kalıp: <b>Mein … tut weh.</b></p><p class="iri">Ich habe Kopfschmerzen.</p><p>Baş ağrım var. Kalıp: <b>Ich habe …schmerzen.</b> Parça adı ile schmerzen birleşir, tek kelime olur.</p>', ses: 'Mein Kopf tut weh. Ich habe Kopfschmerzen.' },
      { b: 'Dokuz ağrı', m: `<table>${AGRI.map(k => `<tr><td>${PARCA[k][1]}</td><td>${PARCA[k][4]}</td></tr>`).join('')}</table><p class="soz">Dikkat: <b>Ohr</b> tek kulak, ama ağrısı <b>Ohrenschmerzen</b>. Araya <b>en</b> girer.</p>` },
      { b: 'Hastayla konuş', m: '<p><b>Was tut dir weh?</b><br>Neren ağrıyor?</p><p><b>Mein Bauch tut weh.</b><br>Karnım ağrıyor.</p><p><b>Heute bin ich krank.</b><br>Bugün hastayım.</p><p><b>Gute Besserung!</b><br>Geçmiş olsun!</p>', ses: 'Was tut dir weh? Mein Bauch tut weh. Gute Besserung!' },
    ],
    soru: [
      ...[['ruecken', 'ohr', 'arm', 'zahn', 'fuss'], ['kopf', 'hals', 'bauch', 'knie', 'ohr']].map((L, i) => ({ id: 's' + (i + 1), g: 'res', t: 'cok', s: 'Was tut weh? Schreibe!', r: L.map(k => { const [a, w, , , s] = PARCA[k]; return { f: k, agri: 1, tam: 1, y: [`Mein ${w} tut weh`, `Ich habe ${s}`, s, `${bas(a)} ${w} tut weh`, `Sein ${w} tut weh`, `Ihr ${w} tut weh`, `Er hat ${s}`, `Sie hat ${s}`, `Das Monster hat ${s}`, `${w} tut weh`], de: `Mein ${w} tut weh.` }; }), de: L.map(k => `Mein ${PARCA[k][1]} tut weh.`).join(' '), e: 'İki kalıp da doğru: <b>Mein Arm tut weh.</b> ya da <b>Ich habe Armschmerzen.</b>' })),
      ...[['hals', 'ohr', 'knie', 'bauch'], ['zahn', 'ruecken', 'kopf', 'fuss']].map((L, i) => ({ id: 'h' + (i + 1), t: 'cok', s: 'Aynı şeyi öbür kalıpla söyle: <b>Ich habe ___.</b>', r: L.map(k => { const [, w, , , s] = PARCA[k]; return { s: `Mein ${w} tut weh.`, y: [s, `Ich habe ${s}`], de: s }; }), de: L.map(k => `Ich habe ${PARCA[k][4]}.`).join(' '), e: 'Parça adı ve <b>schmerzen</b> birleşip tek kelime olur. Yalnızca kulakta araya <b>en</b> girer: <b>Ohrenschmerzen</b>.' })),
      { id: 'k1', t: 'es', s: 'Konuşmayı tamamla: kim ne cevap verir?', c: [['Was tut dir weh?', 'Mein Zahn tut weh.'], ['Ich bin krank.', 'Gute Besserung!'], ['Wie alt bist du?', 'Ich bin zwölf.'], ['Wie heißt du?', 'Ich heiße Ben.']], de: 'Was tut dir weh? Mein Zahn tut weh. Ich bin krank. Gute Besserung!', e: '<b>Was tut dir weh?</b> neren ağrıyor, <b>Gute Besserung!</b> geçmiş olsun demektir.' },
      { id: 'k2', t: 'sec', s: '“Bugün hastayım” hangisidir?', o: ['Heute bin ich krank.', 'Heute habe ich krank.', 'Heute ist er krank.', 'Heute bin ich groß.'], de: 'Heute bin ich krank.', e: '<b>krank</b> bir sıfattır, <b>sein</b> fiiliyle kullanılır: ich bin krank.' },
    ] },
  { id: 'satz', h: 'C', ad: 'Cümle Makinesi', konu: 'Kelimeleri sıraya koyma', de: 'Wörter ordnen', acar: ['kol', 'Canavarına kol ekle'],
    kart: [
      { b: 'Fiil hep ikinci sırada', m: '<table class="dz"><tr><td>1. Kim?</td><td>2. Fiil</td><td>Gerisi</td></tr><tr><td>Ich</td><td>habe</td><td>blaue Augen.</td></tr><tr><td>Sie</td><td>kommt</td><td>aus Italien.</td></tr><tr><td>Mein Bruder</td><td>spielt</td><td>gern Tennis.</td></tr></table><p><b>Mein Bruder</b> iki kelimedir ama tek parçadır. Fiil yine ikinci <b>sırada</b>.</p>', ses: 'Ich habe blaue Augen. Sie kommt aus Italien. Mein Bruder spielt gern Tennis.' },
      { b: 'Birlikte gezen kelimeler', m: '<ul><li>Renk, ismin önünde durur: <b>braune Haare</b></li><li>Ülke: <b>aus</b> Spanien. Şehir: <b>in</b> Berlin</li><li><b>zwölf Jahre alt</b> hiç ayrılmaz</li><li><b>weh</b> en sona gider: Mein Kopf <b>tut weh</b>.</li></ul><p class="soz">Yazarken iki şeyi unutma: ilk harf büyük, sonda nokta. Soruda soru kelimesi başa geçer: <b>Wie alt bist du?</b></p>' },
    ],
    soru: [
      ['ich habe schwarze Haare', 'Siyah saçlarım var.'], ['sie kommt aus Spanien', 'O (kız) İspanya’dan geliyor.'], ['mein Bruder spricht Englisch', 'Erkek kardeşim İngilizce konuşuyor.', 'mein Bruder|spricht|Englisch'], ['mein Bauch tut weh', 'Karnım ağrıyor.'],
      ['ich bin zwölf Jahre alt', 'On iki yaşındayım.'], ['er spielt gern Fußball', 'O (erkek) futbol oynamayı sever.'], ['ihre Augen sind braun', 'Onun (kız) gözleri kahverengi.'], ['wie alt bist du', 'Kaç yaşındasın?', 0, '?'],
    ].map(([c, tr, p, n], i) => { const l = p ? p.split('|') : c.split(' '); return { id: 'c' + (i + 1), g: 'diz', t: 'diz', s: 'Bringe die Wörter in die richtige Reihenfolge!', l, n: n || '.', alt: { 'er spielt gern Fußball': ['er spielt Fußball gern'] }[c] || [], de: bas(c) + (n || '.'), e: `<b>${bas(c)}${n || '.'}</b><br>${tr}` }; }) },
  { id: 'seinihr', h: 'D', ad: 'Etiket Odası', konu: 'Onun: sein ve ihr', de: 'sein, seine, ihr, ihre', acar: ['kulak', 'Canavarına kulak ekle'],
    kart: [
      { b: 'İki soru sor', m: `<p><b>1. Sahibi kim?</b></p><div class="iki2"><span>Erkek (er)<b>sein</b></span><span>Kız (sie)<b>ihr</b></span></div><p><b>2. Arkasındaki isim die mi, çoğul mu?</b></p><p>Evet ise sonuna <b>-e</b> gelir: <b>seine, ihre</b>. ${art('der')} ve ${art('das')} isimlerde hiçbir şey gelmez.</p>` },
      { b: 'Yan yana gör', m: '<table><tr><td></td><td>Lukas</td><td>Emma</td></tr><tr><td class="der">der Mund</td><td>sein Mund</td><td>ihr Mund</td></tr><tr><td class="das">das Ohr</td><td>sein Ohr</td><td>ihr Ohr</td></tr><tr><td class="die">die Hand</td><td>sein<b>e</b> Hand</td><td>ihr<b>e</b> Hand</td></tr><tr><td class="die">die Augen</td><td>sein<b>e</b> Augen</td><td>ihr<b>e</b> Augen</td></tr></table>', ses: 'sein Mund, seine Hand, seine Augen. ihr Mund, ihre Hand, ihre Augen.' },
      { b: 'İsimden anla', m: '<p>Sınavda yalnızca ad yazar. Kız mı, erkek mi bilmelisin:</p><div class="iki2"><span>Junge (erkek)<b>Lukas, Paul, Leo, Tom, Felix, Ben, Jonas, Max, Tim</b></span><span>Mädchen (kız)<b>Anna, Lena, Emma, Mia, Clara, Nina, Julia, Laura, Lisa</b></span></div><p class="soz">Cümlenin başındaysa büyük harf: <b>Ihre</b> Augen sind grün.</p>' },
    ],
    soru: SEINIHR.map(([id, ad, z, w, a, y]) => { const c = bas(sahip(z, a)), e = `${ad} ${z === 'e' ? 'erkek: sein' : 'kız: ihr'}. ${a === 'pl' ? `<b>${w}</b> çoğul, -e gelir` : a === 'die' ? `<b class="die">die ${w}</b>, -e gelir` : `<b class="${a}">${a} ${w}</b>, ek gelmez`}: <b>${c} ${w}</b>.`, s = `Das ist ${ad}. <b>___ ${w}</b> ${y}.`, de = `Das ist ${ad}. ${c} ${w} ${y}.`;
      return { id, g: 'sec', t: 'sec', sabit: 1, s, o: ['Sein', 'Seine', 'Ihr', 'Ihre'], d: ['Sein', 'Seine', 'Ihr', 'Ihre'].indexOf(c), de, e }; }) },
  { id: 'lesen', h: 'E', ad: 'Mesaj Odası', konu: 'Okuduğunu anlama', de: 'Lesen', acar: ['sac', 'Canavarına saç ekle'],
    kart: [
      { b: 'Soru kelimesi neyi sorar?', m: '<table><tr><td>Wer?</td><td>kim</td></tr><tr><td>Wie heißt …?</td><td>adı ne</td></tr><tr><td>Wie alt?</td><td>kaç yaşında</td></tr><tr><td>Woher?</td><td>nereden (aus …)</td></tr><tr><td>Wo?</td><td>nerede (in …)</td></tr><tr><td>Wie viele?</td><td>kaç tane</td></tr><tr><td>Was?</td><td>ne</td></tr></table>', ses: 'Wer? Wie alt? Woher? Wo? Wie viele? Was?' },
      { b: 'ich soruda er ya da sie olur', m: '<p>Metinde çocuk kendini anlatır, soruda ondan söz edilir. Cevabı da buna göre yaz:</p><table><tr><td>Metin</td><td>Ich <b>komme</b> aus Spanien.</td></tr><tr><td>Soru</td><td>Woher <b>kommt</b> Elena?</td></tr><tr><td>Cevap</td><td>Sie <b>kommt</b> aus Spanien.</td></tr></table><p class="soz">Tuzak: Metindeki kardeşin adı ya da yaşı, çocuğunkiyle karışmasın. <b>Geschwister</b> “kardeşler” demektir.</p>' },
    ],
    soru: METIN.flatMap(m => m.soru.map(([s, ic, de, e], i) => ({ id: `${m.id}${i + 1}`, g: 'metin', mt: m.id, t: 'yaz', s, x: m.m, xb: m.b, ic, de, e, tam: 1 }))) },
  { id: 'vorstellen', h: 'F', ad: 'Tanıtım Kürsüsü', konu: 'Kendini ve başkasını tanıtma', de: 'Sich und andere vorstellen', acar: ['ad', 'Canavarına ad ver, Almanca tanıt'],
    kart: [
      { b: 'Ben ve o', m: '<table><tr><td>ich</td><td>er, sie</td></tr><tr><td>ich heiße</td><td>er heißt</td></tr><tr><td>ich bin</td><td>sie ist</td></tr><tr><td>ich komme aus</td><td>er kommt aus</td></tr><tr><td>ich wohne in</td><td>sie wohnt in</td></tr><tr><td>ich spreche</td><td>er <b>spricht</b></td></tr><tr><td>ich habe</td><td>sie <b>hat</b></td></tr><tr><td>ich spiele gern</td><td>er spielt gern</td></tr></table>', ses: 'ich heiße, er heißt. ich bin, sie ist. ich spreche, er spricht. ich habe, sie hat.' },
      { b: 'Görünüşünü anlat', m: '<p class="iri">Ich bin groß.</p><p class="iri">Ich habe kurze, braune Haare.</p><p class="iri">Ich habe grüne Augen.</p><p>groß uzun boylu, klein kısa boylu; lang uzun, kurz kısa (saç).</p><p class="soz">Renk isimden önce gelince <b>-e</b> alır: braun<b>e</b> Haare. Arkasında isim yoksa almaz: Meine Haare sind braun.</p>', ses: 'Ich bin groß. Ich habe kurze, braune Haare. Ich habe grüne Augen.' },
      { b: 'Kardeş cümlesi', m: '<p class="iri">Er hat <b>einen</b> Bruder.</p><p class="iri">Sie hat <b>eine</b> Schwester.</p><p>Bruder ile <b>einen</b>, Schwester ile <b>eine</b>. Kardeşi yoksa: Er hat keine Geschwister.</p>', ses: 'Er hat einen Bruder. Sie hat eine Schwester.' },
    ],
    soru: [
      fiil('f1', 'Ich ___ zwölf Jahre alt.', ['bin', 'habe', 'ist', 'hat'], 'Ich bin zwölf Jahre alt.', 'Yaş Almancada <b>sein</b> ile söylenir: ich <b>bin</b>.'),
      fiil('f2', 'Das ist Emma. ___ kommt ___ Frankreich und wohnt ___ Wien.', ['Sie, aus, in', 'Er, aus, in', 'Sie, in, aus', 'Er, in, aus'], 'Das ist Emma. Sie kommt aus Frankreich und wohnt in Wien.', 'Emma kız: <b>Sie</b>. Ülkeden gelmek <b>kommt aus</b>, şehirde oturmak <b>wohnt in</b>.'),
      fiil('f3', 'Mia hat ___ Bruder und ___ Schwester.', ['einen, eine', 'eine, einen', 'ein, ein', 'eine, eine'], 'Mia hat einen Bruder und eine Schwester.', '<b>einen</b> Bruder, <b>eine</b> Schwester.'),
      fiil('f4', 'Ich habe ___ Haare. Meine Augen sind ___.', ['braune, blau', 'braun, blaue', 'braune, blaue', 'braun, blau'], 'Ich habe braune Haare. Meine Augen sind blau.', 'Renk isimden önce <b>-e</b> alır: braun<b>e</b> Haare. Cümle sonunda almaz: sind blau.'),
      fiil('f5', 'Paul ___ gern Basketball und ___ gern Musik.', ['spielt, hört', 'hört, spielt', 'spiele, höre', 'spielt, spielt'], 'Paul spielt gern Basketball und hört gern Musik.', 'Oynamak <b>spielen</b>, dinlemek <b>hören</b>; er ile sonuna <b>-t</b> gelir.'),
      { id: 'g1', t: 'cok', s: 'Noah’ı tanıt: fiili <b>er</b> için değiştir, yalnızca fiili yaz.', r: [['Ich heiße Noah.', 'heißt', 'Noah'], ['Ich komme aus Italien.', 'kommt', 'aus Italien'], ['Ich spreche Türkisch.', 'spricht', 'Türkisch'], ['Ich habe blaue Augen.', 'hat', 'blaue Augen'], ['Ich bin groß.', 'ist', 'groß']].map(([a, f, k]) => ({ s: `${a} → <b>Er ___ ${k}.</b>`, y: [f, `Er ${f} ${k}`], de: f })), de: 'Er heißt Noah. Er kommt aus Italien. Er spricht Türkisch. Er hat blaue Augen. Er ist groß.', e: 'Çoğu fiil <b>-t</b> alır. Ezberle: spreche → <b>spricht</b>, habe → <b>hat</b>, bin → <b>ist</b>.' },
    ] },
];
const SORUM = {}; ISTASYON.forEach(b => b.soru.forEach(q => { SORUM[q.id] = q; q.b = b; }));

/* yazma provası: k = [ne, desen, örnek cümle]. Desenler sadeleştirilmiş metinde aranır (küçük harf, ö→o, ß→ss). */
const kimlik = ({ id, ad, soy, z, yas, yasYazi, land, ort, dil, boy, sac, goz, hobi, hobiK, hobiC, kar, karAd }) => { const P = z === 'e' ? 'Er' : 'Sie', s = t => sadeDe(t), K = kar === 'Bruder' ? 'einen Bruder' : 'eine Schwester';
  return { id, z, ad: `${ad} tanıtımı`, s: `Lies den Steckbrief und stell ${ad} vor. Schreib 5 Sätze.`, tab: [['Name', `${ad} ${soy}`], ['Alter', `${yas} Jahre`], ['Land', land], ['Wohnort', ort], ['Sprachen', dil.join(' und ')], ['Aussehen', `${boy}, ${sac}e Haare, ${goz}e Augen`], ['Hobbys', hobi], ['Familie', `${kar === 'Bruder' ? 'ein' : 'eine'} ${kar} (${karAd})`]], bas: `Das ist ${ad} ${soy}. ${P} ist `,
    k: [['Yaş', `ist (${yas}|${s(yasYazi)}) jahre alt`, `${P} ist ${yas} Jahre alt.`], ['Ülke', `kommt aus ${s(land)}`, `${P} kommt aus ${land}.`], ['Şehir', `wohnt in ${s(ort)}`, `${P} wohnt in ${ort}.`], ['Diller', `spricht (${s(dil[0])} und ${s(dil[1])}|${s(dil[1])} und ${s(dil[0])})`, `${P} spricht ${dil.join(' und ')}.`], ['Boy', `ist (\\w+ ){0,5}${s(boy)}`, `${P} ist ${boy}.`],
      ['Saç', `hat (\\w+ ){0,4}${s(sac)}e haare|haare sind (\\w+ und )?${s(sac)}`, `${P} hat ${sac}e Haare.`], ['Göz', `hat (\\w+ ){0,4}${s(goz)}e augen|augen sind ${s(goz)}`, `${P} hat ${goz}e Augen.`], ['Hobi', `${hobiK}|hobbys sind`, hobiC], ['Kardeş', `hat ${s(K)}|${z === 'e' ? 'sein' : 'ihr'}e? ${s(kar)} heisst`, `${P} hat ${K}.`]] }; };
const YAZMA = [
  kimlik({ id: 'noah', ad: 'Noah', soy: 'Weber', z: 'e', yas: 12, yasYazi: 'zwölf', land: 'Österreich', ort: 'Wien', dil: ['Deutsch', 'Englisch'], boy: 'klein', sac: 'schwarz', goz: 'braun', hobi: 'Fußball und Musik', hobiK: 'spielt gern fussball|hort gern musik', hobiC: 'Er spielt gern Fußball und hört gern Musik.', kar: 'Schwester', karAd: 'Nina' }),
  kimlik({ id: 'giulia', ad: 'Giulia', soy: 'Conti', z: 'k', yas: 13, yasYazi: 'dreizehn', land: 'Italien', ort: 'Rom', dil: ['Italienisch', 'Deutsch'], boy: 'groß', sac: 'blond', goz: 'blau', hobi: 'Tennis und Malen', hobiK: 'spielt gern tennis|malt gern', hobiC: 'Sie spielt gern Tennis und malt gern.', kar: 'Bruder', karAd: 'Luca' }),
  kimlik({ id: 'pablo', ad: 'Pablo', soy: 'Ruiz', z: 'e', yas: 11, yasYazi: 'elf', land: 'Spanien', ort: 'Madrid', dil: ['Spanisch', 'Französisch'], boy: 'groß', sac: 'braun', goz: 'grün', hobi: 'Schwimmen und Lesen', hobiK: 'schwimmt (und liest )?gern|liest (und schwimmt )?gern', hobiC: 'Er schwimmt und liest gern.', kar: 'Bruder', karAd: 'Diego' }),
  { id: 'ich', ad: 'Kendini tanıt', s: 'Stell dich vor. Schreib 5 Sätze oder mehr.', bas: 'Hallo! ', ben: 1, k: [['Ad', 'ich heisse \\w+|mein name ist \\w+', 'Ich heiße Deniz.'], ['Yaş', 'ich bin \\w+ jahre alt', 'Ich bin zwölf Jahre alt.'], ['Ülke', 'komme aus \\w+', 'Ich komme aus der Türkei.'], ['Şehir', 'wohne in \\w+', 'Ich wohne in Istanbul.'], ['Diller', 'spreche \\w+', 'Ich spreche Türkisch und Englisch.'], ['Boy', 'ich bin (\\w+ ){0,2}(gross|klein)', 'Ich bin groß.'], ['Saç', 'habe (\\w+ ){0,3}haare|meine haare sind \\w+', 'Ich habe braune Haare.'], ['Göz', '(habe|haare und) (\\w+ ){0,5}augen|meine augen sind \\w+', 'Ich habe braune Augen.'], ['Kardeş', 'habe (einen bruder|eine schwester|keine geschwister|zwei|drei)', 'Ich habe eine Schwester.'], ['Hobi', '(spiele|hore|male|lese|schwimme|tanze|koche|singe)( \\w+)? gern|gern \\w+', 'Ich spiele gern Fußball.']] },
  { id: 'mail', ad: 'E-posta yaz', s: 'Schreib eine E-Mail an Ben. Stell dich vor.', bas: 'Hallo Ben,\n', ben: 1, k: [['Selam', '(hallo|lieber) ben', 'Hallo Ben,'], ['Ad', 'ich heisse \\w+|mein name ist \\w+', 'ich heiße Deniz.'], ['Yaş', 'ich bin \\w+ jahre alt', 'Ich bin zwölf Jahre alt.'], ['Şehir', 'wohne in \\w+', 'Ich wohne in Istanbul.'], ['Görünüş', 'habe (\\w+ ){0,3}(haare|augen)', 'Ich habe braune Haare und grüne Augen.'], ['Hobi', '(spiele|hore|male|lese|schwimme|tanze|koche|singe)( \\w+)? gern|gern \\w+', 'Ich höre gern Musik.'], ['Veda', 'viele grusse|liebe grusse', 'Viele Grüße']] },
];
/* küçük harf, noktalamasız; ä→a, ß→ss. Türkçe klavyedeki ı/İ de i sayılır */
function sadeDe(v) { return String(v).replace(/<[^>]+>/g, ' ').replace(/[İIı]/g, 'i').toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(); }

/* Günlük tekrar bankası için (araclar/banka.py) */
window.TU_BANKA = () => ISTASYON.flatMap(b => b.soru.flatMap(q => {
  const x = { i: q.id, k: 'Almanca: ' + b.konu, q: q.s, e: q.e }, ss = L => [...new Set(L.flatMap(y => [y, y.replace(/ß/g, 'ss')]))];
  /* resimli satırlar tek tek kelime sorusuna döner; kimlik "soru:parça" */
  if (b.id === 'koerper' && q.t === 'cok') return q.r.map(({ k }, n) => { const [a, w, tr] = PARCA[k], K = Object.keys(PARCA), i = K.indexOf(k); return { ...x, i: `${q.id}:${k}`, q: `“${bas(tr)}” Almanca nasıl denir?`, e: `<b class="${a}">${a} ${w}</b>: ${tr}.`, o: [`${a} ${w}`, ...[4, 9, 14].map(j => PARCA[K[(i + j + n) % K.length]]).map(p => `${p[0]} ${p[1]}`)], d: 0 }; });
  return q.t === 'sec' ? [{ ...x, o: q.o, d: q.d || 0, s: q.sabit }] : q.t === 'yaz' ? [{ ...x, q: q.s + (q.x ? '<br><small>Kısa cevap yaz.</small>' : ''), x: q.x || '', y: ss(q.ic ? [...q.ic, q.de.replace('.', '')] : q.y) }] : [];
}));
