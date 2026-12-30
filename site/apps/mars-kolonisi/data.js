/* Görev: Mars Kolonisi — içerik verileri.
   Ölçüler santimetre (maket). Taban 45 x 30 cm. x sağa, z öne (izleyiciye doğru). */
window.MK = (function () {
  const BOARD = { w: 45, d: 30 };

  /* Yapılar. drawn: örnek kolonide hazır gelir. fp: taban izi (c: daire, r: dikdörtgen).
     dims: düzenlenebilir maket ölçüleri (cm). build: maketin hangi adımda yapıldığı. */
  const STRUCTS = [
    { id: 'santral', name: 'Enerji Santrali', drawn: true, pos: [-13, -6], fp: 'r', build: 'b5',
      dims: [{ k: 'w', l: 'Platform eni', v: 13 }, { k: 'd', l: 'Platform boyu', v: 13 }, { k: 'dome', l: 'Kubbe çapı', v: 11 }],
      what: 'Sol arkada, içinde çark gibi bir daire olan koyu renkli kubbe. Yanında bir merdiven var.',
      why: 'Koloninin bütün makineleri, ısıtıcıları ve hava cihazları enerjiyle çalışır. Mars gecesi çok soğuk olduğu için enerji hiç kesilmemeli.' },
    { id: 'boru', name: 'Soğutma borusu', drawn: true, pos: [1.5, -6], fp: 'r', build: 'b6',
      dims: [{ k: 'w', l: 'Uzunluk', v: 16 }, { k: 'd', l: 'Çap', v: 4.4 }],
      what: 'Santralden sağdaki yapıya giden, halka halka bölmeleri olan uzun tüp.',
      why: 'Mars soğuk ama havası çok ince. İnce hava ısıyı iyi taşımaz, bu yüzden ısınan makineler kolay soğumaz. Isıyı dışarı atan borular ve radyatörler bu yüzden önemlidir.' },
    { id: 'gizem', name: '', drawn: true, pos: [14, -7], fp: 'c', build: 'b7',
      dims: [{ k: 'cap', l: 'Çap', v: 9 }, { k: 'h', l: 'Yükseklik', v: 6 }],
      what: 'Sağ arkada, borunun ulaştığı gizemli yapı. Adını ve görevini sen belirleyeceksin.',
      why: 'Her yapının bir görevi olmalı. Bu yapının görevini sen belirle ve etiketine yaz.' },
    { id: 'yasam', name: 'Yaşam kubbesi (Koloni)', drawn: true, pos: [-14, 8], fp: 'c', build: 'b4',
      dims: [{ k: 'cap', l: 'Kubbe çapı', v: 13 }],
      what: 'Sol öndeki büyük kubbe. Pencereleri ızgara gibi. Astronotlar burada yaşar, bu yüzden radyasyona karşı bir kalkanla kaplanır.',
      why: 'Mars havasında soluyabileceğimiz kadar oksijen yok ve basınç Dünya’nın yüzde birinden bile az. İnsanlar içi havayla dolu, kapalı kubbelerde yaşamalı.' },
    { id: 'kutu', name: 'Daireli kutu', drawn: true, pos: [-5.5, 13.2], fp: 'r', build: 'b9',
      dims: [{ k: 'w', l: 'En', v: 4 }, { k: 'd', l: 'Boy', v: 2.5 }],
      what: 'Yaşam kubbesinin önündeki, içinde küçük daireler olan dikdörtgen. Ne işe yaradığına sen karar vereceksin.',
      why: 'Çizimdeki her şeyin bir adı ve ölçüsü olmalı. Böylece bakan herkes koloninin nasıl çalıştığını anlar.' },
    { id: 'panel', name: 'Güneş paneli', drawn: true, pos: [2, 8], fp: 'r', build: 'b8',
      dims: [{ k: 'w', l: 'Panel eni', v: 9 }, { k: 'd', l: 'Panel boyu', v: 6 }],
      what: 'Ortada, ayakların üstünde duran ızgaralı panel. Altındaki ok bir şeyin aktığını gösterir.',
      why: 'Güneş yenilenebilir bir enerji kaynağıdır. Mars’a ulaşan güneş ışığı Dünya’dakinin yaklaşık yüzde 43’ü kadardır, yani paneller daha büyük olmalı.' },
    /* Öğrencinin seçebileceği eklemeler */
    { id: 'sera', name: 'Sera', add: 'surd', pos: [12, 8], fp: 'c', build: 'b10',
      dims: [{ k: 'cap', l: 'Çap', v: 9 }],
      what: 'Bitkilerin yetiştiği şeffaf kubbe.',
      why: 'Bitkiler karbondioksiti alıp oksijen verir ve yiyecek üretir. Mars toprağında bitkilere zararlı perklorat tuzları bulundu, bu yüzden bitkiler topraksız (suda) yetiştirilebilir.' },
    { id: 'su', name: 'Su geri dönüşüm tesisi', add: 'surd', pos: [-2, 1], fp: 'c', build: 'b10',
      dims: [{ k: 'cap', l: 'Çap', v: 5 }],
      what: 'Kullanılmış suyu temizleyip yeniden kullanan tank.',
      why: 'Uluslararası Uzay İstasyonu’ndaki sistem, ter ve idrardaki suyun yaklaşık yüzde 98’ini geri kazanıyor. Mars’ta su çok değerlidir.' },
    { id: 'atik', name: 'Atık geri dönüşüm tesisi', add: 'surd', pos: [19.5, 12.5], fp: 'r', build: 'b10',
      dims: [{ k: 'w', l: 'En', v: 5 }, { k: 'd', l: 'Boy', v: 4 }],
      what: 'Plastik ve metal atıkları ayırıp yeniden kullanan tesis.',
      why: 'Dünya’dan Mars’a her şeyi taşımak çok zor. Atık plastik eritilip 3 boyutlu yazıcıda yeni parçaya dönüştürülebilir.' },
    { id: 'anten', name: 'Anten çanağı', add: 'iletisim', pos: [20, 0], fp: 'c', build: 'b10',
      dims: [{ k: 'cap', l: 'Çanak çapı', v: 4 }],
      what: 'Dünya ile konuşmak için büyük anten.',
      why: 'Işık hızındaki bir sinyal Mars’tan Dünya’ya yaklaşık 3 ile 22 dakikada ulaşır. Bu yüzden Dünya’dan anında cevap gelmez.' },
    { id: 'veri', name: 'Veri merkezi', add: 'iletisim', pos: [6, -12], fp: 'r', build: 'b10',
      dims: [{ k: 'w', l: 'En', v: 5 }, { k: 'd', l: 'Boy', v: 3 }],
      what: 'Bilgisayarların ve kayıtların durduğu bina.',
      why: 'Sinyal geç ulaştığı için koloni kendi bilgilerini saklamalı ve kararları kendi verebilmeli.' },
    { id: 'role', name: 'Röle uydusu', add: 'iletisim', pos: [0, 0], fp: null, build: 'b10', dims: [],
      what: 'Mars’ın etrafında dönen ve mesajları Dünya’ya ileten uydu.',
      why: 'Mars’taki keşif araçlarının gönderdiği verilerin çoğu, Mars’ın çevresinde dönen uydular aracılığıyla Dünya’ya iletilir.' }
  ];

  const CHOICES = {
    enerji: [
      { v: 'gunes', t: 'Güneş enerjisi', info: 'Yenilenebilir. Ama gece ve toz fırtınalarında azalır, o yüzden enerji depolayan bataryalar gerekir.' },
      { v: 'nukleer', t: 'Küçük nükleer reaktör', info: 'Gece ve toz fırtınasında da çalışır. NASA 2018’de böyle küçük bir reaktörü denedi. Ama yenilenebilir sayılmaz; yenilenebilir enerjin güneş panelin olur.' },
      { v: 'ruzgar', t: 'Rüzgâr türbini', info: 'Yenilenebilir. Ama Mars havası çok ince olduğu için rüzgâr türbini Dünya’dakinden çok daha az enerji üretir.' },
      { v: 'baska', t: 'Başka bir fikrim var', info: 'Fikrini aşağıdaki kutuya yaz.' }
    ],
    surd: ['sera', 'su', 'atik'],
    iletisim: ['anten', 'veri', 'role']
  };

  /* Malzeme listesi. Fiyatlar TL, tahmini (Aralık 2026). ev: evden çıkan / geri dönüşüm. */
  const MATS = [
    { id: 'karton', n: 'Koli kartonu (taban, 45 × 30 cm)', u: 0, q: 1, ev: 1, geri: 1 },
    { id: 'rulo', n: 'Tuvalet kâğıdı rulosu', u: 0, q: 3, ev: 1, geri: 1 },
    { id: 'pet', n: 'Şeffaf pet şişe (0,5 L)', u: 0, q: 2, ev: 1, geri: 1 },
    { id: 'kapak', n: 'Şişe kapağı', u: 0, q: 6, ev: 1, geri: 1 },
    { id: 'gazete', n: 'Gazete veya eski kâğıt (sayfa)', u: 0, q: 10, ev: 1, geri: 1 },
    { id: 'kutu', n: 'Ayakkabı kutusu kapağı', u: 0, q: 1, ev: 1, geri: 1 },
    { id: 'kibrit', n: 'Boş kibrit kutusu', u: 0, q: 2, ev: 1, geri: 1 },
    { id: 'folyo', n: 'Alüminyum folyo (parça)', u: 0, q: 1, ev: 1, geri: 1 },
    { id: 'un', n: 'Un (kâğıt hamuru için, su bardağı)', u: 0, q: 1, ev: 1, geri: 0 },
    { id: 'kum', n: 'İnce kum (avuç)', u: 0, q: 2, ev: 1, geri: 1 },
    { id: 'balon', n: 'Balon (paket)', u: 40, q: 1, ev: 0, geri: 0 },
    { id: 'tutkal', n: 'Sıvı beyaz tutkal (125 g)', u: 70, q: 1, ev: 0, geri: 0 },
    { id: 'boya', n: 'Akrilik boya tüpü (kırmızı, turuncu, kahverengi)', u: 45, q: 3, ev: 0, geri: 0 },
    { id: 'firca', n: 'Fırça seti', u: 60, q: 1, ev: 0, geri: 0 },
    { id: 'sis', n: 'Şiş çubuğu veya kürdan (paket)', u: 35, q: 1, ev: 0, geri: 1 },
    { id: 'dondurma', n: 'Dondurma çubuğu (paket)', u: 50, q: 1, ev: 0, geri: 1 },
    { id: 'silikon', n: 'Sıcak silikon çubuğu (paket)', u: 60, q: 1, ev: 0, geri: 0 },
    { id: 'kalem', n: 'Gümüş keçeli kalem', u: 40, q: 1, ev: 0, geri: 0 },
    { id: 'etiket', n: 'Beyaz karton (A4, etiketler için)', u: 10, q: 2, ev: 0, geri: 1 },
    { id: 'yesil', n: 'Yeşil krepon kâğıdı (sera seçtiysen)', u: 25, q: 1, ev: 0, geri: 1 }
  ];

  /* Adımlar. ph: d (tasarım), b (yapım), r (rapor). asks: kararlar. */
  const STEPS = [
    { id: 's1', ph: 'd', t: 'Koloninle tanış', focus: null, min: 10,
      do: ['Yukarıdaki 3B modeli parmağınla döndür, iki parmakla yakınlaştır.', 'Her yapıya dokun, ne işe yaradığını oku.', 'Sağ arkadaki yapının adı yok. Adını ve görevini sen bul, aşağıya yaz.'],
      tip: 'Bu model bir örnek koloni. Yapıların ölçülerini Ölçüler bölümünde değiştirip kendi koloni planını kâğıda çiz.',
      mars: 'Bir Mars günü (sol) yaklaşık 24 saat 40 dakikadır, yani Dünya gününe çok yakın.',
      asks: [{ k: 'gizemAd', q: 'Sağ arkadaki yapının adı ne?', ph: 'Örnek: ...merkezi' }, { k: 'gizemIs', q: 'Bu yapı ne işe yarıyor?', ph: 'Kendi cümlenle yaz' }] },
    { id: 's2', ph: 'd', t: 'Okları ve daireli kutuyu açıkla', focus: 'panel', min: 10,
      do: ['Çizimde ok kullanırsan ne anlattığını da yazmalısın.', 'Güneş panelinin altından inen ok neyi gösteriyor, yaz.', 'Yaşam kubbesinin önündeki daireli kutuya bir ad ver.'],
      tip: 'Ok genelde bir şeyin aktığı yönü gösterir: enerji, su, hava ya da insanlar. Okun yanına küçük bir yazı eklemek yeter.',
      mars: 'Güneş panelinde üretilen elektrik kablolarla taşınır ve gece için bataryalarda saklanır.',
      asks: [{ k: 'ok', q: 'Paneldeki ok neyi gösteriyor?', ph: 'Örnek: enerji ... gidiyor' }, { k: 'kutuAd', q: 'Daireli kutu ne?', ph: 'Kendi fikrin' }] },
    { id: 's3', ph: 'd', t: 'Enerji santralinin sırrını çöz', focus: 'santral', min: 10,
      do: ['Santralin enerjiyi nereden ürettiğini seç.', 'Soğutma borusunun ne taşıdığını ya da neyi soğuttuğunu yaz.', 'Çizimine "Soğutma borusu" yazıp yanına neyi taşıdığını gösteren bir ok ekle.'],
      tip: 'Her seçeneğin altında Mars’taki artısı ve eksisi var. Hangisi senin kolonine uyuyor, sen karar ver.',
      mars: 'Mars’ta güneş ışığı Dünya’dakinin yaklaşık yüzde 43’ü kadardır ve toz fırtınaları bazen bütün gezegeni haftalarca kaplar.',
      asks: [{ k: 'enerji', q: 'Santral enerjiyi nereden üretiyor?', type: 'choice' }, { k: 'enerjiNot', q: 'Kısa açıklaman', ph: 'Neden bunu seçtin?' }, { k: 'boruIs', q: 'Soğutma borusu ne taşıyor?', ph: 'Örnek: sıcak su, hava...' }] },
    { id: 's4', ph: 'd', t: 'Sürdürülebilirlik unsurunu seç', focus: null, min: 10,
      do: ['Projende en az bir sürdürülebilirlik unsuru olmalı.', 'Aşağıdan bir ya da daha fazlasını seç. Seçtiğin yapı 3B modelde belirir.', 'Seçtiğin unsuru proje tablona kendi cümlenle yaz.'],
      tip: 'Sürdürülebilir demek, kaynakları bitirmeden yeniden kullanmak demektir.',
      mars: 'Mars’ın kutuplarında ve toprağın altında buz hâlinde su var. Ama onu çıkarmak zordur, bu yüzden su geri dönüşümü çok önemlidir.',
      asks: [{ k: 'surd', q: 'Hangi sürdürülebilirlik unsurlarını ekliyorsun?', type: 'multi', from: 'surd' }] },
    { id: 's5', ph: 'd', t: 'İletişim ve veri aktarımını ekle', focus: null, min: 5,
      do: ['Onay formunda "Kolonim iletişim ve veri aktarımını destekler" maddesi var.', 'Kolonin Dünya ile nasıl konuşacak? En az birini seç.'],
      tip: 'Çanak antenin maketini plastik bir kaşıktan ya da şişe kapağından yapabilirsin.',
      mars: 'Mars ile Dünya arasındaki uzaklık yaklaşık 55 milyon km ile 400 milyon km arasında değişir. Bu yüzden mesajlar 3 ile 22 dakikada ulaşır.',
      asks: [{ k: 'iletisim', q: 'İletişim için ne ekliyorsun?', type: 'multi', from: 'iletisim' }] },
    { id: 's6', ph: 'd', t: 'Ölçüleri yaz', focus: null, min: 15, link: 'olcu',
      do: ['"Ölçüler" sekmesini aç. Her yapının maket ölçüsünü ve gerçekteki boyunu gör.', 'Kırmızı uyarı varsa yapının ölçüsünü küçült ya da büyüt.', 'Prototip çizimine "Koloni: 45 cm × 30 cm" yaz ve her yapının adını ve ölçüsünü ekle.'],
      tip: 'Ölçek 1:100 ise maketteki 1 cm gerçekte 1 metre demektir. Yanına 1,8 cm boyunda bir astronot koyarsan büyüklük hemen anlaşılır.',
      mars: 'Mars’ın çekim gücü Dünya’nınkinin yaklaşık yüzde 38’idir. Dünya’da 40 kg gelen biri Mars’ta yaklaşık 15 kg gibi hisseder.',
      asks: [] },
    { id: 's7', ph: 'd', t: 'Malzeme ve fiyat listesini doldur', focus: null, min: 15, link: 'malzeme',
      do: ['"Malzeme" sekmesindeki listeye bak. Evde olanları işaretle.', 'Kırtasiyede gerçek fiyatları görünce tahmini fiyatları değiştir.', 'Toplam bütçeyi raporundaki tabloya yaz.'],
      tip: 'Evden çıkan geri dönüşüm malzemeleri 0 TL’dir. Bu, projenin sürdürülebilir olduğunu da gösterir.',
      mars: 'Dünya’dan uzaya 1 kg yük göndermek bugün bile on binlerce lira tutar. Mars kolonisinde de malzemeyi akıllıca seçmek gerekir.',
      asks: [] },
    { id: 's8', ph: 'd', t: 'Onay formunu kontrol et ve öğretmen onayı al', focus: null, min: 10, link: 'kontrol',
      do: ['"Kontrol" sekmesindeki 9 maddeye bak. Hazır olanları kendi formuna X ile işaretle.', 'Çizimini, tablonu ve malzeme listeni öğretmenine göster.', 'Öğretmen onay verdikten sonra yapıma başla.'],
      tip: 'Öğretmen sütunundaki kutuları öğretmenin işaretler.',
      mars: 'Gerçek uzay görevlerinde de inşaata başlamadan önce tasarım bir ekip tarafından incelenip onaylanır.',
      asks: [] },

    { id: 'b1', ph: 'b', t: 'Tabanı hazırla', focus: null, min: 20, adult: 'Kartonu maket bıçağıyla bir yetişkin kessin.',
      do: ['Koli kartonundan 45 cm × 30 cm bir parça kesin.', 'Cetvelle kurşun kalemle yapıların yerini çiz. Konumları "Ölçüler" sekmesinde.', 'Köşeye "Ölçek 1:100" ve adını yaz.'],
      tip: 'Taban eğilmesin diye iki kat karton yapıştırabilirsin.',
      mars: 'Mars’ın çapı yaklaşık 6.800 km, Dünya’nın yarısından biraz büyüktür.', mats: ['karton', 'tutkal'], photo: true },
    { id: 'b2', ph: 'b', t: 'Mars zeminini yap', focus: null, min: 30,
      do: ['Tabana sulandırılmış tutkal sür, üstüne ince kum serp.', 'Kuruyunca kırmızı, turuncu ve kahverengiyi karıştırarak boya.', 'Şişe kapağını bastırarak birkaç krater yap, küçük taşlar ekle.', 'Yapıların yerlerini boyasız bırak ya da sonra kazı.'],
      tip: 'Kumun kuruması 2 ila 3 saat sürebilir. Bu sırada kubbeleri hazırlayabilirsin.',
      mars: 'Mars kırmızıdır çünkü toprağında bol miktarda demir oksit, yani pas vardır.', mats: ['kum', 'tutkal', 'boya', 'firca', 'kapak'], photo: true },
    { id: 'b3', ph: 'b', t: 'Kubbe kalıplarını yap', focus: 'yasam', min: 40,
      do: ['Balonları şişir: yaşam kubbesi için yaklaşık 13 cm, santral için 11 cm çap.', 'Un ve suyu yoğurt kıvamında karıştır.', 'Gazete şeritlerini karışıma batırıp balonun yarısını 3 kat kapla.', 'Bir gece kurumaya bırak.'],
      tip: 'Balonu bir kâsenin üstüne oturtursan kaymaz.',
      mars: 'Kubbe şekli, içerideki hava basıncını her yöne eşit dağıttığı için uzay yapılarında çok kullanılır.', mats: ['balon', 'un', 'gazete'], photo: true },
    { id: 'b4', ph: 'b', t: 'Kubbeleri kes ve kalkanla kapla', focus: 'yasam', min: 30, adult: 'Kubbenin kenarını makasla bir yetişkin yardımıyla kes.',
      do: ['Kuruyan kalıptaki balonu patlat ve çıkar.', 'Kubbenin alt kenarını düz kes.', 'Folyoyla kapla: bu, radyasyon kalkanını temsil eder.', 'Pencereleri gümüş ya da siyah kalemle ızgara gibi çiz.'],
      tip: 'Mühendis ipucu: Bilim insanları kubbelerin üstünü Mars toprağıyla ya da su katmanlarıyla örtmeyi düşünüyor, çünkü kurşun gibi kalkanlar çok ağır ve Dünya’dan taşınması zor. İstersen kubbenin alt kısmına kum da yapıştırabilirsin. Karar senin.',
      mars: 'Mars’ın Dünya gibi bir manyetik kalkanı yok ve havası çok ince. Bu yüzden yüzeyde radyasyon çok daha yüksektir.', mats: ['folyo', 'kalem', 'tutkal'], photo: true },
    { id: 'b5', ph: 'b', t: 'Enerji santralini kur', focus: 'santral', min: 30, adult: 'Sıcak silikonu bir yetişkin kullansın.',
      do: ['Ayakkabı kutusu kapağını platform olarak taban çiziminin üstüne koy.', 'Santral kubbesini platformun üstüne yapıştır.', 'Kubbenin önüne şişe kapağı ve kürdanlardan çark yap.', 'Dondurma çubuklarından merdiven yapıp platformun önüne yapıştır.'],
      tip: 'Çarkın çubuklarını şişe kapağının ortasından dışa doğru yıldız gibi diz.',
      mars: 'Mars gecesi çok soğuktur: ortalama sıcaklık yaklaşık eksi 63 °C, gece eksi 100 °C’nin altına inebilir.', mats: ['kutu', 'kapak', 'sis', 'dondurma', 'silikon'], photo: true },
    { id: 'b6', ph: 'b', t: 'Soğutma borusunu bağla', focus: 'boru', min: 20,
      do: ['İki tuvalet kâğıdı rulosunu uç uca bantla.', 'Uzunluğunu ölç ve santral ile sağdaki yapı arasına göre kes.', 'Folyoyla kapla, araya üç dört halka bant sar.', 'Santralin yanına yapıştır.'],
      tip: 'Halkalar borunun bölmelerini gösterir.',
      mars: 'Mars’ta hava basıncı çok düşük olduğu için su açıkta kalırsa hızla buharlaşır ya da donar. Borular kapalı ve yalıtımlı olmalı.', mats: ['rulo', 'folyo'], photo: true },
    { id: 'b7', ph: 'b', t: 'Sağdaki yapıyı yap', focus: 'gizem', min: 20,
      do: ['Pet şişeyi ya da bir ruloyu yaklaşık 6 cm yüksekliğinde kes.', 'Üstünü bir şişe kapağı ya da kartonla kapat.', 'Boya ve borunun öbür ucuna yapıştır.', 'Adını küçük bir etikete yaz.'],
      tip: 'Bu yapının görevine uygun bir detay ekle. Örneğin içinde depo varsa küçük bir kapı çiz.',
      mars: 'Mars’ta toz fırtınaları vardır. 2018’deki büyük fırtına Opportunity keşif aracının panellerini kapattı ve araç bir daha çalışmadı.', mats: ['pet', 'kapak', 'boya'], adult: 'Pet şişeyi bir yetişkin kessin.', photo: true },
    { id: 'b8', ph: 'b', t: 'Güneş panelini yap', focus: 'panel', min: 20,
      do: ['Kartondan yaklaşık 9 cm × 6 cm bir panel kes.', 'Lacivert ya da siyaha boya, gümüş kalemle ızgara çiz.', 'İki şiş çubuğundan ayak yap, paneli eğik yapıştır.', 'Altına okunu ekle ve ne gösterdiğini yaz.'],
      tip: 'Paneli güneşi görecek şekilde eğik koymak daha fazla enerji demektir.',
      mars: 'Toz panellerin üstünde birikir. Gerçek kolonide panelleri temizleyen fırçalar ya da robotlar gerekir.', mats: ['karton', 'boya', 'kalem', 'sis'], photo: true },
    { id: 'b9', ph: 'b', t: 'Yaşam kubbesinin detaylarını ekle', focus: 'kutu', min: 20,
      do: ['Yaşam kubbesine bir giriş kapısı ekle.', 'Daireli kutuyu kibrit kutusundan yap, dairelerini şişe kapağı ya da kalemle çiz.', 'Kubbeyi tabandaki yerine yapıştır.'],
      tip: 'Kubbeye girmeden önce bir hava kilidi odası olur: dış kapı kapanmadan iç kapı açılmaz.',
      mars: 'Mars havası yaklaşık yüzde 95 karbondioksittir. Oksijen binde iki kadardır.', mats: ['kibrit', 'kapak', 'tutkal'], photo: true },
    { id: 'b10', ph: 'b', t: 'Seçtiğin eklemeleri yap', focus: null, min: 30, adult: 'Kesim ve sıcak silikon için yetişkin desteği al.',
      do: ['Sera: şeffaf pet şişenin dibini kes, içine yeşil krepon kâğıdı koy.', 'Su tesisi: küçük bir şişe ya da kutu, pipetten boru.', 'Atık tesisi: kibrit kutusu, üstüne renkli şeritler.', 'Anten: plastik kaşık ya da şişe kapağı, şiş çubuğuna tak.', 'Veri merkezi: kibrit kutusu, üstüne küçük ışık noktaları.', 'Röle uydusu: küçük bir kutuyu şiş çubuğunun ucuna takıp yüksekte göster.'],
      tip: 'Yalnızca seçtiğin eklemeleri yap. Hepsini yapman gerekmiyor.',
      mars: 'Mars’ın Phobos ve Deimos adında iki küçük uydusu vardır.', mats: ['pet', 'yesil', 'kibrit', 'sis'], photo: true },
    { id: 'b11', ph: 'b', t: 'Etiketleri ve ölçüleri yerleştir', focus: null, min: 15,
      do: ['Beyaz kartondan küçük bayraklar kes, her yapının adını yaz.', 'Kürdana yapıştırıp yapıların yanına dik.', 'Tabanın kenarına "45 cm" ve "30 cm" yaz.'],
      tip: 'Yazıları büyük ve okunaklı yaz. Sunumda herkes görebilmeli.',
      mars: 'Mars’ta bir yıl yaklaşık 687 Dünya günü sürer.', mats: ['etiket', 'sis'], photo: true },
    { id: 'b12', ph: 'b', t: 'Son kontrol ve fotoğraf', focus: null, min: 10,
      do: ['Maketin tamamının fotoğrafını üstten ve yandan çek.', 'Fotoğrafı bir yakınına göster, neyi anladığını ve neyi anlamadığını sor.', 'En iyi fotoğrafı raporundaki "Ürün tasarımı" kutusuna yapıştır.'],
      tip: 'Fotoğrafı gün ışığında, maketin tamamı görünecek şekilde çek.',
      mars: 'Mars’ın en yüksek dağı Olympus Mons, Everest’in yaklaşık iki buçuk katı yüksekliktedir.', mats: [], photo: true },

    { id: 'r1', ph: 'r', t: 'Ürün geliştirme tablosunu tamamla', focus: null, min: 10,
      do: ['Sürdürülebilirlik kutusuna seçtiğin unsuru yaz.', 'Alan kutusuna en az üç alanını yaz: yaşam kubbesi, enerji santrali ve sağdaki yapı gibi.'],
      tip: 'Tabloyu kendi cümlelerinle doldur. Kısa ve net yazman yeterli.', mars: 'Ödevin istediği üç şey: en az 3 alan, en az 1 güvenlik önlemi, en az 1 sürdürülebilirlik unsuru.' },
    { id: 'r2', ph: 'r', t: 'Kaynakçayı oluştur', focus: null, min: 15,
      do: ['Araştırırken açtığın internet sayfalarının adreslerini bir yere not et.', 'Raporundaki kaynakça rehberinde yazan siteye gir, her adresi ekle ve APA7 biçiminde kaynakça oluştur.', 'Kaynakçayı rapordaki kutuya yaz.'],
      tip: 'Bu uygulamadaki Mars bilgileri NASA’nın sayfalarından alındı. Kaynakçaya yazmadan önce o sayfaları kendin açıp oku.', mars: 'NASA’nın Mars sayfası ve gezegen bilgi tablosu güvenilir kaynaklardır.' },
    { id: 'r3', ph: 'r', t: 'Geliştirme sorusunu cevapla', focus: null, min: 10,
      do: ['Raporun son sorusu: projeni tekrar yapsan nasıl geliştirirdin?', 'Kendine şunları sor: hangi adım zor oldu? Hangi yapıyı eklemek isterdim? Hangi malzeme işe yaramadı?'],
      tip: 'Cevabı kendi deneyiminden yaz. Başkalarından fikir alabilirsin ama cümleler senin olmalı.', mars: 'Mühendisler her denemeden sonra neyin iyi gittiğini ve neyin değişmesi gerektiğini yazar.' },
    { id: 'r4', ph: 'r', t: 'Sunumunu ya da fragmanını hazırla', focus: null, min: 30,
      do: ['Görev tanımında proje sunumu ya da fragman var.', '3B modelini ve maketinin fotoğraflarını kullanarak kolonini anlat.', 'Her yapının adını, görevini ve Mars’taki hangi soruna çözüm olduğunu söyle.'],
      tip: '1 dakikalık bir fragman için: önce Mars’ın sorunu, sonra senin çözümün, en sonda kolonin.', mars: 'Mars’a yolculuk bugünkü roketlerle yaklaşık 7 ila 9 ay sürer.' }
  ];

  const PHASES = { d: 'Tasarım', b: 'Yapım', r: 'Rapor' };

  const FORM = [
    { k: 'f1', t: 'Projemde en az bir tane güvenlik önlemi var.' },
    { k: 'f2', t: 'Kolonim içerisinde en az üç tane yerleşim planı var.' },
    { k: 'f3', t: 'Projemde en az bir tane çevresel sürdürülebilirlik unsuru var.' },
    { k: 'f4', t: 'Kullanılan malzemelere göre toplam bütçe hesaplandı.' },
    { k: 'f5', t: 'Tasarladığım koloni yenilenebilir enerji kaynağına sahip.' },
    { k: 'f6', t: 'Kolonim Mars atmosferi ve yüzey koşullarına uygun.' },
    { k: 'f7', t: 'Kolonim iletişim ve veri aktarımını destekler.' },
    { k: 'f8', t: 'Kullandığım malzemeler geri dönüştürülebilir.' },
    { k: 'f9', t: 'Kolonim sınırlılıklarda belirtilen ölçülere uygundur.' }
  ];

  const RANKS = [[0, 'Çaylak astronot'], [60, 'Astronot'], [140, 'Mühendis'], [230, 'Koloni lideri'], [320, 'Mars komutanı']];

  const BADGES = [
    { id: 'kasif', t: 'Kâşif', d: 'Koloninle tanıştın', test: s => s.done.s1 },
    { id: 'tasarim', t: 'Baş tasarımcı', d: 'Tasarım adımlarını bitirdin', test: s => STEPS.filter(x => x.ph === 'd').every(x => s.done[x.id]) },
    { id: 'zemin', t: 'Zemin ustası', d: 'Mars zeminini yaptın', test: s => s.done.b2 },
    { id: 'kubbe', t: 'Kubbe mühendisi', d: 'Kubbeleri kaplayıp kalkanladın', test: s => s.done.b4 },
    { id: 'enerji', t: 'Enerji uzmanı', d: 'Santral ve güneş paneli hazır', test: s => s.done.b5 && s.done.b8 },
    { id: 'koloni', t: 'Koloni kurucusu', d: 'Maketin bitti', test: s => STEPS.filter(x => x.ph === 'b').every(x => s.done[x.id]) },
    { id: 'rapor', t: 'Rapor tamam', d: 'Raporun bitti', test: s => STEPS.filter(x => x.ph === 'r').every(x => s.done[x.id]) }
  ];

  const FACTS = [
    ['Hava', 'Yaklaşık yüzde 95 karbondioksit. Basınç Dünya’dakinin yaklaşık yüzde 0,6’sı.'],
    ['Sıcaklık', 'Ortalama yaklaşık eksi 63 °C. Ekvatorda öğlen 20 °C’ye çıkabilir, gece eksi 100 °C’nin altına iner.'],
    ['Çekim gücü', 'Dünya’nınkinin yaklaşık yüzde 38’i.'],
    ['Gün ve yıl', 'Bir gün yaklaşık 24 saat 40 dakika, bir yıl 687 Dünya günü.'],
    ['Radyasyon', 'Manyetik kalkanı olmadığı ve havası ince olduğu için yüzeyde radyasyon Dünya’dakinden çok daha yüksektir.'],
    ['Güneş ışığı', 'Dünya’ya ulaşanın yaklaşık yüzde 43’ü.'],
    ['Toz', 'Toz fırtınaları bazen bütün gezegeni haftalarca kaplar.'],
    ['Su', 'Kutuplarda ve toprağın altında buz olarak bulunur.'],
    ['İletişim', 'Sinyal Dünya’ya 3 ile 22 dakikada ulaşır.']
  ];

  return { BOARD, STRUCTS, CHOICES, MATS, STEPS, PHASES, FORM, RANKS, BADGES, FACTS };
})();
