/* 5. sınıf matematik. q: soru, f: cevap alanları (a: kabul edilen cevap(lar), o: seçenekler), c: çözüm.
   f yoksa açık uçlu: çözüm gösterilir, öğrenci kendini değerlendirir. */
const ACI = ['dar açı', 'dik açı', 'geniş açı'];
const OLS = ['imkânsız', 'olası', 'kesin'];
const ATOLYE = [
{ id: 'sayi', t: 'Sayılar', r: '#c0392b', b: [
  { t: 'Büyük sayılar', s: [
    { q: 'Bir LEGO deposunda <b>4.628.503</b> parça var. Bu sayıda <b>6</b> rakamının basamak değeri kaçtır?', f: [{ a: '600.000' }], c: '6 rakamı yüz binler basamağında: <b>600.000</b>.' },
    { q: '{AD:in} koleksiyonundaki parça sayısı “iki milyon otuz dört bin yüz on iki” diye okunuyor. Bu sayıyı rakamla yaz.', f: [{ a: '2.034.112' }], c: '<b>2.034.112</b>' },
    { q: 'Üç mağazanın stoku: A) 1.245.600, B) 1.245.060, C) 1.254.600. <b>Küçükten büyüğe</b> sırala.', f: [{ o: ['A < B < C', 'B < A < C', 'B < C < A', 'C < A < B'], a: 'B < A < C' }], c: 'B (1.245.060) &lt; A (1.245.600) &lt; C (1.254.600)' }] },
  { t: 'Dört işlem', s: [
    { q: '{AD:in} LEGO kumbarasına <b>350 parçalık</b> bir set eklenince toplam <b>890 parça</b> oldu. Başlangıçta kaç parça vardı?', f: [{ a: '540' }], c: '890 − 350 = <b>540 parça</b>' },
    { q: 'Bir sette 6 kutu, her kutuda 235 parça var. Sete ayrıca 78 parçalık bir poşet ekleniyor. <b>Toplam</b> kaç parça olur?', f: [{ a: '1488' }], c: '6 × 235 = 1410; 1410 + 78 = <b>1488 parça</b>' },
    { q: '482 parçayı, her kutuya <b>en fazla 25 parça</b> sığacak şekilde kutulayacağız. Kaç kutu gerekir? (Kalanı doğru yorumla.)', f: [{ a: '20' }], c: '482 ÷ 25 = 19, kalan 7. Kalan parçalar için bir kutu daha gerekir: <b>20 kutu</b>.' },
    { q: 'Bir bölme işleminde bölen <b>8</b>, bölüm <b>34</b>, kalan <b>5</b>. Bölünen sayı kaçtır?', f: [{ a: '277' }], c: '8 × 34 + 5 = 272 + 5 = <b>277</b>' }] },
  { t: 'Zaman ve karma problemler', s: [
    { q: '{AD} seti kurmaya saat <b>14:20</b>’de başladı, kurulum <b>1 saat 45 dakika</b> sürdü. Saat kaçta bitirdi?', f: [{ a: ['16:05', '16.05', '1605'] }], c: '14:20 + 1 sa 45 dk = <b>16:05</b>' },
    { q: '{AD:in} 3 kutusu var, her kutuda 148 parça bulunuyor. 2 kutuyu arkadaşına hediye ediyor, sonra 275 parçalık yeni bir kutu alıyor. Elinde kaç parça var?', f: [{ a: '423' }], c: 'Hediyeden sonra 1 kutu kalır: 148. 148 + 275 = <b>423 parça</b>' },
    { q: '{AD:in} parça sayısı, kardeşinin parça sayısının <b>3 katından 45 eksik</b>. Kardeşinin 210 parçası varsa {AD:in} kaç parçası vardır?', f: [{ a: '585' }], c: '210 × 3 − 45 = 630 − 45 = <b>585 parça</b>' }] }] },
{ id: 'kesir', t: 'Kesirler', r: '#b35c00', b: [
  { t: 'Kesirler', s: [
    { q: 'Kutudaki 9 parçadan 5’i kırmızı. Kırmızı parçaların oranını <b>kesir</b> olarak yaz. Bu bir birim kesir midir?', f: [{ l: 'Kesir', a: '5/9' }, { l: 'Birim kesir mi?', o: ['Evet', 'Hayır'], a: 'Hayır' }], c: '<b>5/9</b>. Birim kesir değildir, çünkü payı 1 değil 5’tir.' },
    { q: 'Parça poşetleri 2 tam 3/4 poşet dolduruyor. Bu tam sayılı kesri <b>bileşik kesir</b> olarak yaz.', f: [{ a: '11/4' }], c: '2 × 4 + 3 = 11, yani <b>11/4</b>' },
    { q: '3/4 kesrine denk olan, paydası <b>12</b> olan kesri yaz.', f: [{ a: '9/12' }], c: 'Pay ve payda 3 ile genişletilir: <b>9/12</b>' },
    { q: '{AD:in} kutusunun 5/8’i, arkadaşınınkinin 3/8’i dolu. Hangisi daha dolu? Aradaki fark kaçtır? (Sadeleştir.)', f: [{ l: 'Fark', a: '1/4' }, { l: 'Daha dolu olan', o: ['5/8’i dolu kutu', '3/8’i dolu kutu'], a: '5/8’i dolu kutu' }], c: '5/8 &gt; 3/8. Fark: 5/8 − 3/8 = 2/8 = <b>1/4</b>' },
    { q: 'Rafların 2/9’unda uzay, 4/9’unda şehir temalı setler var. İkisinin toplamı bütün rafların <b>kaçta kaçıdır</b>? (Sadeleştir.)', f: [{ a: '2/3' }], c: '2/9 + 4/9 = 6/9 = <b>2/3</b>' },
    { q: 'Bir kutunun 7/10’u doluyken {AD} kutunun 3/10’unu arkadaşına veriyor. Kutu şimdi kaçta kaç dolu? (Sadeleştir.)', f: [{ a: '2/5' }], c: '7/10 − 3/10 = 4/10 = <b>2/5</b>' }] },
  { t: 'Ondalık gösterim', s: [
    { q: '3/10 kesrini <b>ondalık</b> yaz. 0,45 sayısını paydası 100 olan <b>kesir</b> olarak yaz.', f: [{ l: '3/10 =', a: ['0,3', '0.3'] }, { l: '0,45 =', a: '45/100' }], c: '3/10 = <b>0,3</b>; 0,45 = <b>45/100</b>' },
    { q: 'İki setin tamamlanma oranı <b>0,6</b> ve <b>0,58</b>. Hangisi tamamlanmaya daha yakın?', f: [{ o: ['0,6', '0,58'], a: '0,6' }], c: '0,6 = 0,60 ve 0,60 &gt; 0,58, yani <b>0,6</b>' }] },
  { t: 'Yüzdeler ve karşılaştırma', s: [
    { q: 'Bir setin <b>%40</b>’ı tamamlandı. Bunu sadeleştirilmiş <b>kesir</b> ve <b>ondalık</b> olarak yaz.', f: [{ l: 'Kesir', a: '2/5' }, { l: 'Ondalık', a: ['0,4', '0.4'] }], c: '%40 = 40/100 = <b>2/5</b> = <b>0,4</b>' },
    { q: 'Üç arkadaşın setlerinin tamamlanma durumu: {AD} %75, Ali 3/4, Ayşe 0,7. Hangi ifade doğrudur?', f: [{ o: ['En çok Ayşe tamamladı', 'İlk iki kişi eşit, Ayşe en az', 'Ali tek başına birinci'], a: 'İlk iki kişi eşit, Ayşe en az' }], c: '%75 = 3/4 = 0,75. Ayşe 0,70. Yani <b>{AD} = Ali &gt; Ayşe</b>' }] }] },
{ id: 'cebir', t: 'Cebir', r: '#1f7a45', b: [
  { t: 'Eşitliğin korunumu', s: [
    { q: '8 + 5 = 13 eşitliğinin <b>sol tarafına 6 parça</b> eklenirse, eşitlik bozulmasın diye sağ tarafa kaç parça eklenmelidir?', f: [{ a: '6' }], c: 'İki tarafa aynı miktar eklenir: <b>6 parça</b>' },
    { q: '24 = 10 + 14 eşitliğinde <b>sağ taraftan 7</b> çıkarılırsa sol taraftan kaç çıkarılmalıdır?', f: [{ a: '7' }], c: 'İki taraftan aynı miktar çıkarılır: <b>7</b>' }] },
  { t: 'İşlem özellikleri', s: [
    { q: '{AD} parçalarını 36 + 27 şeklinde topluyor. <b>Değişme özelliğini</b> kullanarak toplamı farklı sırada yaz ve sonucu bul.', f: [{ l: 'Farklı sıra', a: ['27+36', '27+36=63'] }, { l: 'Sonuç', a: '63' }], c: '36 + 27 = 63 ve 27 + 36 = <b>63</b>. Sıra değişse de sonuç aynıdır.' },
    { q: '(15 + 8) + 12 işlemini <b>birleşme özelliğiyle</b> 15 + (8 + 12) şeklinde de hesapla. Sonuç kaçtır?', f: [{ a: '35' }], c: '23 + 12 = 35 ve 15 + 20 = <b>35</b>. Sonuçlar eşit.' },
    { q: '6 kutunun her birinde 20 kırmızı ve 7 mavi parça var. <b>Dağılma özelliğini</b> kullanarak toplam parça sayısını bul.', f: [{ a: '162' }], c: '(6 × 20) + (6 × 7) = 120 + 42 = 162; 6 × 27 = <b>162</b>' }] },
  { t: 'İşlem önceliği, kare ve küp', s: [
    { q: '8 + 3 × (12 − 5) − 4 işleminin sonucu kaçtır?', f: [{ a: '25' }], c: '12 − 5 = 7; 3 × 7 = 21; 8 + 21 − 4 = <b>25</b>' },
    { q: 'Her sırada 7 parça olacak şekilde <b>7 sıra</b> karo diziliyor. Kaç parça kullanılmıştır?', f: [{ a: '49' }], c: '7² = 7 × 7 = <b>49 parça</b>' },
    { q: 'Bir kenarı <b>4 birim</b> olan büyük bir LEGO küpü kaç birim küpten oluşur?', f: [{ a: '64' }], c: '4³ = 4 × 4 × 4 = <b>64 birim küp</b>' }] },
  { t: 'Örüntüler', s: [
    { q: 'Haftalık biriken parça sayısı: <b>5, 11, 17, 23, …</b> 7. hafta kaç parça birikir?', f: [{ a: '41' }], c: 'Her hafta 6 artar: 5, 11, 17, 23, 29, 35, <b>41</b>' },
    { q: 'Karo şekilleri büyüyor: 1. adımda 3, 2. adımda 5, 3. adımda 7 karo. <b>10. adımda</b> kaç karo kullanılır?', f: [{ a: '21' }], c: '3 + 2 × 9 = <b>21 karo</b>' }] }] },
{ id: 'geo', t: 'Geometri', r: '#6b3fa0', b: [
  { t: 'Açılar', s: [
    { q: 'Bir vinç kolunun açısı <b>dik açının 1,5 katı</b>. Kaç derecedir, türü nedir?', f: [{ l: 'Derece', a: '135' }, { l: 'Türü', o: ACI, a: 'geniş açı' }], c: '90° × 1,5 = <b>135°</b>, geniş açı' },
    { q: 'İki çatı parçası yan yana <b>doğru açı (180°)</b> oluşturuyor. Biri <b>68°</b> ise diğeri kaç derecedir?', f: [{ a: '112' }], c: '180° − 68° = <b>112°</b>' },
    { q: 'Kepçe kolunun açısını iletkiyi ekrana tutarak ölç. En yakın ölçüyü ve türünü seç.', svg: '<svg class="sek" viewBox="0 0 320 170" role="img" aria-label="Köşesinden sola yukarı ve sağa uzanan iki kollu açı"><path d="M150 130H290" stroke="#1a3c70" stroke-width="5" stroke-linecap="round"/><path d="M150 130 99.300 21.200" stroke="#c0392b" stroke-width="5" stroke-linecap="round"/><path d="M186 130A36 36 0 0 0 134.800 97.400" fill="none" stroke="#b35c00" stroke-width="3"/></svg>', f: [{ l: 'Ölçü', o: ['65°', '90°', '115°', '150°'], a: '115°' }, { l: 'Türü', o: ACI, a: 'geniş açı' }], c: 'Ölçü <b>115°</b>, geniş açı' }] },
  { t: 'Çokgenler', s: [
    { q: 'Bir parçanın <b>kenar sayısı ile köşe sayısının toplamı 12</b>. Bu çokgenin adı nedir?', f: [{ a: ['altıgen', '6gen'] }], c: 'Kenar ve köşe sayısı eşittir: 12 ÷ 2 = 6, yani <b>altıgen</b>' },
    { q: '1 üçgen, 1 dikdörtgen ve 1 altıgen plakanın <b>kenar sayıları toplamı</b> kaçtır?', f: [{ a: ['13', '13 kenar'] }], c: '3 + 4 + 6 = <b>13 kenar</b>' }] },
  { t: 'Çember', s: [
    { q: 'Büyük tekerleğin çapı, küçük tekerleğin çapının <b>2 katı</b>. Küçük tekerleğin yarıçapı 3 cm ise büyüğün çapı kaç cm’dir?', f: [{ l: 'cm', a: '12' }], c: 'Küçük çap 6 cm; 6 × 2 = <b>12 cm</b>' },
    { q: 'Bir merceğin <b>yarıçapı ile çapının toplamı 27 cm</b>. Yarıçapı kaç cm’dir?', f: [{ l: 'cm', a: '9' }], c: 'r + 2r = 27; 3r = 27; r = <b>9 cm</b>' }] },
  { t: 'Kâğıda çiz', s: [
    { q: 'Pergelle yarıçapı <b>3,5 cm</b> olan bir çember çiz. Merkezini O, yarıçapını r ile göster.', c: 'Çapını cetvelle ölç: 7 cm olmalı.' },
    { q: 'Cetvel ve gönyeyle kenarları <b>8 cm ve 5 cm</b> olan bir dikdörtgen çiz.', c: 'Dört köşeyi gönyeyle kontrol et: hepsi 90° olmalı.' },
    { q: 'Kenarı <b>6 cm</b> olan düzgün bir altıgen çiz: 6 cm’lik kenar, ucunda 120°’lik iç açı, 6 kez tekrar.', c: '6 kenar da 6 cm, her iç açı 120° olmalı; son kenar başlangıç noktasında birleşir.' }] }] },
{ id: 'alan', t: 'Çevre ve alan', r: '#0f6f86', b: [
  { t: 'Çevre ve alan hesaplama', s: [
    { q: 'Zemin plakası <b>32 cm × 16 cm</b>. Çevresi kaç cm’dir?', f: [{ l: 'cm', a: '96' }], c: '2 × (32 + 16) = <b>96 cm</b>' },
    { q: '32 cm × 16 cm’lik aynı plakanın <b>alanı</b> kaç cm²’dir?', f: [{ l: 'cm²', a: '512' }], c: '32 × 16 = <b>512 cm²</b>' },
    { q: 'Dikdörtgen masanın <b>çevresi 84 cm</b>, uzun kenarı 26 cm. Kısa kenarı kaç cm’dir?', f: [{ l: 'cm', a: '16' }], c: '84 ÷ 2 = 42; 42 − 26 = <b>16 cm</b>' },
    { q: 'Dikdörtgen halının <b>alanı 168 cm²</b>, bir kenarı 14 cm. Diğer kenarı kaç cm’dir?', f: [{ l: 'cm', a: '12' }], c: '168 ÷ 14 = <b>12 cm</b>' }] },
  { t: 'Çevre ile alan ilişkisi', s: [
    { q: 'Çevreleri 40 cm olan iki plaka: 12 cm × 8 cm ve 15 cm × 5 cm. Hangisinin <b>alanı daha büyük</b>?', f: [{ o: ['12 × 8', '15 × 5', 'Eşit'], a: '12 × 8' }], c: '12 × 8 = 96 cm², 15 × 5 = 75 cm². <b>Birincisi</b> daha büyük.' },
    { q: 'Alanları 36 cm² olan iki plaka: 9 cm × 4 cm ve 6 cm × 6 cm. Hangisinin <b>çevresi daha küçük</b>?', f: [{ o: ['9 × 4', '6 × 6', 'Eşit'], a: '6 × 6' }], c: '2 × (9 + 4) = 26 cm, 2 × (6 + 6) = 24 cm. <b>Kare</b> daha küçük.' }] },
  { t: 'Karma problemler', s: [
    { q: 'Kenarı <b>9 cm</b> olan kare karonun çevresini ve alanını bul.', f: [{ l: 'Çevre (cm)', a: '36' }, { l: 'Alan (cm²)', a: '81' }], c: '4 × 9 = <b>36 cm</b>; 9 × 9 = <b>81 cm²</b>' },
    { q: '<b>120 cm × 90 cm</b>’lik halı, kenarı 10 cm olan kare karolarla kaplanacak. Kaç karo gerekir?', f: [{ a: '108' }], c: '10.800 cm² ÷ 100 cm² = <b>108 karo</b>' },
    { q: 'Alanı <b>72 cm²</b> olan bir dikdörtgen için kenarları tam sayı olan en az 3 farklı boyut yaz. Hangisinin çevresi en küçük?', c: 'Örnekler: 4 × 18 (çevre 44), 6 × 12 (çevre 36), <b>8 × 9 (çevre 34, en küçük)</b>. Diğerleri: 1 × 72, 2 × 36, 3 × 24.' },
    { q: 'Dikdörtgen bahçenin uzun kenarı kısa kenarının <b>2 katı</b>, çevresi <b>60 cm</b>. Kenarlarını ve alanını bul.', f: [{ l: 'Kısa (cm)', a: '10' }, { l: 'Uzun (cm)', a: '20' }, { l: 'Alan (cm²)', a: '200' }], c: 'Çevre 6 kısa kenar eder: 60 ÷ 6 = <b>10 cm</b>, uzun <b>20 cm</b>, alan <b>200 cm²</b>' }] }] },
{ id: 'ist', t: 'İstatistik', r: '#1a5fb4', b: [
  { t: 'Araştırma ve veri toplama', s: [
    { q: '{AD} sınıfına LEGO anketi yapacak. <b>Kategorik veri</b> toplayan bir araştırma sorusu yaz.', c: 'Cevapları sayı değil <b>kategori</b> olmalı. Örnek: “En sevdiğiniz LEGO teması nedir?”' },
    { q: 'Yazdığın soruya uygun, <b>en az 4 seçenekli</b> bir anket hazırla.', c: 'En az 4 seçenek olmalı ve seçenekler sorunla tutarlı olmalı.' }] },
  { t: 'Tabloyu okuyalım', on: '<table><tr><th>LEGO teması</th><th>Kişi sayısı</th></tr><tr><td>Şehir</td><td>8</td></tr><tr><td>Uzay</td><td>5</td></tr><tr><td>Yarış arabaları</td><td>9</td></tr><tr><td>Robotlar</td><td>3</td></tr></table>', s: [
    { q: 'Tabloya göre <b>toplam kaç kişiye</b> anket yapılmıştır?', f: [{ a: '25' }], c: '8 + 5 + 9 + 3 = <b>25 kişi</b>' },
    { q: 'En çok ve en az tercih edilen tema arasındaki <b>fark</b> kaç kişidir?', f: [{ a: '6' }], c: '9 − 3 = <b>6 kişi</b>' },
    { q: 'Yarış arabalarını seçenler, robotları seçenlerin <b>kaç katıdır</b>?', f: [{ a: ['3', '3 katı'] }], c: '9 ÷ 3 = <b>3 kat</b>' }] },
  { t: 'Grafik ve yorumlama', s: [
    { q: 'Yukarıdaki tablonun <b>sütun grafiğini</b> kâğıda çiz. Dikey eksene kişi sayısını, yatay eksene temaları yaz.', c: 'Sütun yükseklikleri: Şehir 8, Uzay 5, Yarış 9, Robot 3. Dikey eksen 0’dan başlamalı.' },
    { q: 'Dikey eksen 0 yerine <b>5’ten başlarsa</b> grafik okuyucuyu nasıl yanıltır?', c: 'Sütunlar arasındaki farkları <b>olduğundan büyük gösterir</b>.' }] },
  { t: 'Problemler', s: [
    { q: 'Ankete 30 kişi katıldı. Ejderha dışındaki üç temayı toplam 24 kişi seçti. Ejderhayı kaç kişi seçti?', f: [{ a: '6' }], c: '30 − 24 = <b>6 kişi</b>' },
    { q: 'Şehir 6, Hayvanlar 4, Yarış 7, Uzay 5 oy aldı. Bu 4 temaya oy veren <b>toplam</b> kaç öğrenci var?', f: [{ a: '22' }], c: '6 + 4 + 7 + 5 = <b>22 öğrenci</b>' },
    { q: '5-A’da 25 kişiden 9’u, 5-B’de 30 kişiden 12’si yarış arabalarını seçti. Mevcuda <b>oranla</b> ilgi hangi sınıfta daha fazla?', f: [{ o: ['5-A', '5-B', 'Eşit'], a: '5-B' }], c: '9/25 = 0,36; 12/30 = 0,40. <b>5-B</b>’de daha fazla.' }] }] },
{ id: 'olas', t: 'Olasılık', r: '#a3265b', b: [
  { t: 'Olasılığı sınıflandıralım', s: [
    { q: 'Torbada sadece kırmızı parçalar var. Çekilen parçanın <b>mavi olması</b>:', f: [{ o: OLS, a: 'imkânsız' }], c: '<b>İmkânsız</b>: torbada hiç mavi parça yok.' },
    { q: 'Aynı torbadan çekilen parçanın <b>kırmızı olması</b>:', f: [{ o: OLS, a: 'kesin' }], c: '<b>Kesin</b>: bütün parçalar kırmızı.' },
    { q: 'Torbada 8 kırmızı, 2 mavi parça var. Çekilen parçanın <b>kırmızı olması</b>:', f: [{ o: ['az olasılıklı', 'çok olasılıklı'], a: 'çok olasılıklı' }], c: '<b>Çok olasılıklı</b>: 10 parçanın 8’i kırmızı.' },
    { q: 'Torba A: 3 kırmızı, 7 mavi. Torba B: 6 kırmızı, 4 mavi. <b>Kırmızı</b> çekme olasılığı hangisinde daha yüksek?', f: [{ o: ['Torba A', 'Torba B'], a: 'Torba B' }], c: '<b>Torba B</b>: 6/10, Torba A’da ise 3/10.' }] },
  { t: 'Nedenini açıkla', s: [
    { q: '1’den 6’ya kadar sayılı bir zar atıldığında <b>7 gelmesi</b>:', f: [{ o: OLS, a: 'imkânsız' }], c: '<b>İmkânsız</b>: zarın üzerinde 7 yok.' },
    { q: 'Aynı zarda <b>çift sayı gelmesi</b>:', f: [{ o: ['az olasılıklı', 'eşit olasılıklı', 'çok olasılıklı'], a: 'eşit olasılıklı' }], c: '<b>Eşit olasılıklı</b>: 3 çift (2, 4, 6) ve 3 tek (1, 3, 5) sayı var.' }] },
  { t: 'Spektrum ve kesirli ifadeler', s: [
    { q: 'Üç olayı olasılık çizgisine (0 imkânsız, 1 kesin) yerleştir.', f: [{ l: 'Bugün pazarsa yarının pazartesi olması', o: ['0', 'arada', '1'], a: '1' }, { l: 'Kırmızı ve mavi parçalı torbadan mavi çekmek', o: ['0', 'arada', '1'], a: 'arada' }, { l: 'Bir insanın yürüyerek Ay’a gitmesi', o: ['0', 'arada', '1'], a: '0' }], c: 'Pazartesi olması <b>kesin</b> (1), mavi çekmek <b>arada</b>, Ay’a yürümek <b>imkânsız</b> (0).' },
    { q: '10 parçanın 4’ü sarı. Sarı çekme olasılığını <b>kesir</b> olarak yaz (sadeleştirmeden).', f: [{ a: '4/10' }], c: '<b>4/10</b>' }] },
  { t: 'Problemler', s: [
    { q: 'Torbada 5 kırmızı, 5 mavi parça var. Kırmızı ve mavi çekme olasılıkları nasıldır?', f: [{ o: ['Kırmızı daha yüksek', 'Mavi daha yüksek', 'Eşit'], a: 'Eşit' }], c: '<b>Eşit</b>: ikisi de 5/10.' },
    { q: '{AD:in} torbasında 12 parça var: 3 kırmızı, 4 mavi, 5 sarı.', f: [{ l: 'En olası renk', o: ['kırmızı', 'mavi', 'sarı'], a: 'sarı' }, { l: 'Yeşil çekmek', o: OLS, a: 'imkânsız' }, { l: 'Kırmızı ya da mavi çekme olasılığı (sadeleştirmeden)', a: '7/12' }], c: 'En olası <b>sarı</b> (5/12); yeşil <b>imkânsız</b>; (3 + 4)/12 = <b>7/12</b>' }] }] },
];
