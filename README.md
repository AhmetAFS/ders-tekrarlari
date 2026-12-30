# Tekrar Üssü

Ders tekrarı oyunlarını ve proje rehberlerini tek çatı altında toplayan, kurulum gerektirmeyen web uygulaması.
Birden çok profil, telefon desteği, ana ekrana ekleme ve çevrimdışı açılma vardır.

## Yapı

- `site/` yayınlanan klasör
  - `katalog.js` uygulama listesi
  - `app.js`, `app.css` ana ekran, profiller, yedek
  - `ortak/kopru.js` her uygulamanın kaydını profile göre ayırır, öğrencinin adını verir, dönüş çubuğunu koyar
  - `apps/<id>/` uygulamalar
- `araclar/ekle.py` yeni uygulama ekleme aracı

## Yeni uygulama eklemek

1. `python3 araclar/ekle.py yeni-oyun ~/Downloads/yeni-oyun.html`
2. Aracın uyarılarını düzelt. Sabit ad yerine JavaScript'te `TU.ad` ya da `TU.ek('in')` ("Deniz’in"), HTML'de `<span data-tu-ad="in"></span>` kullan. Kişi ve okul adlarını, sayfada geçmemesi gerekenler olarak `yasakli-kelimeler.txt` dosyasına satır satır yaz; bu dosya depoya girmez.
3. Yazdırdığı kaydı `site/katalog.js` listesine ekle, `ilerleme` hesabını yaz (0 ile 1 arası).
4. Yerelde dene: `python3 -m http.server 8765 --directory site`
5. `main` dalına gönder. GitHub Actions kendiliğinden yayınlar.

Yayındaki bir uygulamanın `localStorage` anahtarını ya da klasör adını değiştirme: öğrencilerin ilerlemesi kaybolur.
