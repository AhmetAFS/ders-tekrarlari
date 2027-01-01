# Tekrar Üssü

Ders tekrarı oyunlarını ve proje rehberlerini tek çatı altında toplayan, kurulum gerektirmeyen web uygulaması.
Birden çok profil, telefon desteği, ana ekrana ekleme ve çevrimdışı açılma vardır.

## Yapı

- `site/` yayınlanan klasör
  - `katalog.js` uygulama listesi
  - `surumler.js` sürüm notları; her profil ilk girişinde görmediği notları bir kez görür
  - `app.js`, `app.css` ana ekran, profiller, sınav takvimi, veli özeti, yedek
  - `gunluk/` Bugünün tekrarı: `secim.js` seçim ve aralıklı tekrar kuralları, `gunluk.js` ekran, `banka.js` toplanan sorular (elle değiştirilmez)
  - `ortak/kopru.js` her uygulamanın kaydını profile göre ayırır, öğrencinin adını verir, dönüş çubuğunu koyar
  - `ortak/tank/` dört tank oyununun ortak motoru ve görünümü
  - `ortak/ada/` ada oyunlarının (Fırtına, Volkan, Buz) ortak motoru, maçı ve görünümü
  - `apps/<id>/` uygulamalar; ada oyunlarında `index.html`, `veri.js` ve `kapak.svg`, tank oyunlarında yalnızca `index.html` ve `sorular.js` vardır
- `araclar/ekle.py` yeni uygulama ekleme aracı
- `araclar/banka.py` soruları uygulamalardan toplayıp `site/gunluk/banka.js` dosyasını yazar (Google Chrome gerekir)

Profil kaydı `tu:m:<profil>` içinde durur: `son` uygulamaların son açılışı, `gun` çalışılan günler, `sinav` sınav tarihleri, `yedek` son yedek zamanı, `surum` görülen son sürüm notu.

## Yeni uygulama eklemek

1. `python3 araclar/ekle.py yeni-oyun ~/Downloads/yeni-oyun.html`
2. Aracın uyarılarını düzelt. Sabit ad yerine JavaScript'te `TU.ad` ya da `TU.ek('in')` ("Deniz’in"), HTML'de `<span data-tu-ad="in"></span>` kullan. Kişi ve okul adlarını, sayfada geçmemesi gerekenler olarak `yasakli-kelimeler.txt` dosyasına satır satır yaz; bu dosya depoya girmez.
3. Yazdırdığı kaydı `site/katalog.js` listesine ekle, `ilerleme` hesabını yaz (0 ile 1 arası).
4. Soruları günlük tekrara kat: uygulamanın sayfasına `window.TU_BANKA = () => [{ i: kimlik, k: konu, q: soru, o: [şıklar], d: doğru şık, e: açıklama }]` ekle (yazılı soruda `o` ve `d` yerine `y: [kabul edilen cevaplar]`), sonra `python3 araclar/banka.py` çalıştır. Zorlanılan soruların öne gelmesi için katalogda `durum` işlevini yaz. Soru metni değişince de aynı komutu çalıştır.
5. Yerelde dene: `python3 -m http.server 8791 --directory site`
6. `site/surumler.js` listesinin başına yeni sürümün kaydını ekle (düzeltme yayınlarında da). Kullanıcılar değişiklik özetini buradan görür.
7. `main` dalına gönder. GitHub Actions kendiliğinden yayınlar.

Yeni tank oyunu için `site/apps/gezegen-kuvvet/` klasörünü kopyala, `sorular.js` içindeki soruları, `BOL`, `CARDS` ve `AYAR` değerlerini değiştir. `AYAR.kayit` her oyunda farklı olmalı.

Yeni ada oyunu için `site/apps/buz-adasi/` klasörünü kopyala: `index.html` içindeki renkleri, `veri.js` içindeki `AYAR` (kayıt anahtarı, ders, final için bölge başına soru, harita, maç renkleri), tam beş `BOLGE` ve `YAZILI` değerlerini değiştir. Katalog kaydına `...ada(kayıt, final soru sayısı, yazılı sayısı)` ekle.

Bir çalışmada yazılılarla birlikte en çok 50 soru olsun. Katalogdaki `eklendi` tarihi kart resminin üstünde görünür. Okulun sınav tarihleri `katalog.js` içindeki `SINAV_HAFTASI` listesindedir.

Yayındaki bir uygulamanın `localStorage` anahtarını, klasör adını ya da soru kimliklerini değiştirme: öğrencilerin ilerlemesi kaybolur.
