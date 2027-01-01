/* Sürüm notları, en yeni en üstte. Yeni sürüm yayınlarken buraya bir kayıt ekle: her profil ilk girişinde görmediği notları bir kez görür.
   no: bir önceki sayının bir fazlası, t: yayın tarihi, m: [başlık, kısa açıklama]. Çocuğun fark edeceği değişiklikleri yaz, en çok altı madde.
   sw.js önbellek adını da buradaki sayıdan alır. */
const SURUMLER = [
  { no: 7, t: '2027-01-01', m: [
    ['Titanyum kapılı mola düğmesi', 'Fareyi üzerine getir, telefonda dokun: kapı açılır. Şifreyi bir büyüğünden iste. Enter ile anahtarı çağır, tıklayıp çevir, sonra kırmızı düğmeye bas.'],
    ['Proje rehberleri artık şifreli', 'Bölümü açmak için bir büyüğünden şifreyi iste. Eski ilerlemen olduğu gibi duruyor.'],
    ['iPhone ve iPad düzeltmesi', 'Bazı cihazlarda açılmayan Bugünün tekrarı, Pilot Akademisi ve proje rehberleri artık açılıyor.'],
  ] },
  { no: 6, t: '2027-01-01', m: [
    ['Yeni: Bugünün programı', 'Sınav tarihlerine göre her gün ne çalışacağın hazır. Göreve dokun, doğru bölüm açılır, bitince kendi işaretlenir.'],
    ['Süreyi sen ayarla', 'Eksi ve artı ile bugünün süresini değiştir. Program sayfasında her günü ayrı ayarlayabilir, görevi başka güne alabilirsin.'],
    ['Kırmızı mola düğmesi', 'Ekranın köşesinde. Bas, 15 dakika 59 saniyelik geri sayım başlasın. Alarm çalınca Enter ile kaldığın yere dön.'],
    ['Çalışma saati uyarısı', 'Hafta içi saat 17.00’de her gün başka bir mesajla haber verir. Saati program sayfasından değiştirebilirsin.'],
    ['Veli özetinde program', 'Planlanan ve biten görevler, geride kalan ders.'],
  ] },
  { no: 5, t: '2027-01-01', m: [
    ['Yeni: Buz Adası', 'İngilizce sınavı için. Flag Square’den Mirror Mall’a beş bölge; maçta yer buz, kayarsın.'],
    ['Yeni: Volkan Adası', 'Fen sınavı için. Kuvvet, tohumlar, sinir sistemi ve yansıma; maçta lav göllerine dikkat.'],
    ['Sınav takvimin hazır', 'Yedi sınavı tek dokunuşla ekle. Sıradaki sınavın çalışması kendiliğinden öne geçer.'],
    ['Ne zaman eklendi?', 'Her çalışmanın tarihi artık resminin üstünde yazıyor.'],
    ['Daha kısa Fırtına Adası', 'Benzer sorular çıktı. Bir bölgeyi 8 soruda bitirebilirsin.'],
  ] },
  { no: 4, t: '2027-01-01', m: [
    ['Yeni: Canavar Laboratuvarı', 'Almanca sınavı için. Altı istasyonu kazandıkça kendi canavarını kurarsın.'],
    ['Sınav kâğıdıyla aynı düzen', 'A’dan F’ye: vücut, ağrılar, cümle sırası, sein ve ihr, okuma, tanıtma. Sonunda 30 puanlık deneme var.'],
    ['Yazma provası', 'Steckbrief’ten 5 cümle yaz. Hangi cümlen doğru, hangisi eksik hemen gör.'],
    ['Almanca dinle', 'Cihazında Almanca ses varsa kelime ve cümlelerin okunuşunu dinleyebilirsin.'],
    ['Canavar siparişi', 'Müşterinin Almanca tarifini oku, istediği canavarı kur.'],
  ] },
  { no: 3, t: '2027-01-01', m: [
    ['Yeni: Fırtına Adası', 'Din Kültürü sınavı için bir ada macerası. Bölge kazandıkça fırtına geri çekilir.'],
    ['Beş bölge, bir final', 'Vahiy, Felak suresi, ramazan, orucun kazandırdıkları ve iftar duası. Sonunda Son Çember var.'],
    ['Yazılı provası', 'Cevabını kendin yaz, örnek cevapla karşılaştır, kendini puanla.'],
    ['Maç bileti', 'Her soru turu bir bilet kazandırır. Bölge ödüllerin maçta işine yarar.'],
  ] },
  { no: 2, t: '2026-12-31', m: [
    ['Bugünün tekrarı', 'Her gün bütün derslerden 10 karışık soru. Yanlış yaptıkların ertesi gün yeniden gelir.'],
    ['Sınav takvimi', 'Sınav tarihini ekle, kaç gün kaldığını gör. Sınav yaklaşınca o ders öne geçer.'],
    ['Veli özeti', 'Zorlandığın konular, çalıştığın günler ve sınav sonuçların tek sayfada.'],
    ['Yedek hatırlatması', 'İlerlemen kaybolmasın diye arada bir yedek almanı hatırlatırız.'],
    ['Daha rahat tank oyunları', 'Savaş alanı yan tutulan telefona sığıyor. Finalde yanlış yaptıklarını artık görebilirsin.'],
    ['Daha okunaklı ekranlar', 'Yazılar ve düğmeler büyüdü, ilerleme yüzdesi sınavları da sayıyor.'],
  ] },
];
