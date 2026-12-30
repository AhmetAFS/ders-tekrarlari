/* TEKRAR ÜSSÜ KATALOĞU — yeni uygulama eklemek için bu listeye bir kayıt ekle (ayrıntı: README.md).
   id       site/apps/ altındaki klasör adı
   ad, konu, ders, sinif
   tur      'tekrar' | 'proje'
   renk     kart rengi (üstünde beyaz yazı okunmalı)
   simge    app.js içindeki SIMGE adlarından biri (yoksa ilk harf görünür)
   yeni     eklendiği tarih; 21 gün "Yeni" etiketi görünür
   ilerleme oku(anahtar) ile uygulamanın kendi kaydını alır, 0-1 arası sayı döndürür */
const tank = k => oku => { const n = Object.values(oku(k)?.need || {}); return n.length ? n.filter(x => x === 0).length / n.length : 0; };
const KATALOG = [
  { id: 'haritasiz-gun', ad: 'Haritasız Gün', konu: 'Evimiz Dünya: koordinat, iklim, nüfus, Türk dünyası', ders: 'Sosyal', sinif: 6, tur: 'tekrar', renk: '#0b1a33', simge: 'dunya', resim: 'apps/haritasiz-gun/g/sh_k.webp', yeni: '2026-12-27',
    ilerleme: oku => { const d = oku('haritasiz-gun-2'), s = d?.ogr?.[d.akt]; return s ? (s.sek.filter(x => x.y > 0).length * 12 + (s.fin ? 16 : 0)) / 100 : 0; } },
  { id: 'birlikte-tekrar', ad: 'Birlikte Yaşamak Tekrarı', konu: '6.1 ünite tekrarı, yazılı soruları', ders: 'Sosyal', sinif: 6, tur: 'tekrar', renk: '#9c3d10', simge: 'tank', ilerleme: tank('sb6-birlikte-yasamak-tekrar-v1') },
  { id: 'birlikte-tanklari', ad: 'Birlikte Yaşamak Tankları', konu: 'Gruplar, roller, kültür, toplumsal birlik', ders: 'Sosyal', sinif: 6, tur: 'tekrar', renk: '#b3301f', simge: 'tank', ilerleme: tank('sb6-birlikte-tanks-v1') },
  { id: 'gezegen-kuvvet', ad: 'Gezegen ve Kuvvet Tankları', konu: 'Güneş sistemi, kuvvet ve hareket', ders: 'Fen', sinif: 6, tur: 'tekrar', renk: '#4b3aa8', simge: 'gezegen', ilerleme: tank('fen6-gezegen-kuvvet-tanks-v2') },
  { id: 'lego-matematik', ad: 'LEGO Matematik Atölyesi', konu: 'Sayılar, kesirler, cebir, geometri, alan, istatistik, olasılık', ders: 'Matematik', sinif: 5, tur: 'tekrar', renk: '#1a5fb4', simge: 'tugla', yeni: '2026-12-30',
    ilerleme: oku => Object.values(oku('lego-matematik-v1') || {}).filter(x => x === 1).length / 70 },
  { id: 'pilot-akademisi', ad: 'Pilot Akademisi', konu: 'Üç zaman, düzensiz fiiller, okuma ve dinleme', ders: 'İngilizce', sinif: 6, tur: 'tekrar', renk: '#0f5e78', simge: 'jet',
    ilerleme: oku => { const p = oku('pilot-akademisi-en-v1'); return p ? (Object.keys(p.done || {}).filter(k => k !== 'v3' && k !== 'final').length + (p.final ? 1 : 0)) / 12 : 0; } },
  { id: 'kelime-tanklari', ad: 'Kelime Tankları', konu: 'PA1 kelimeleri: anlam, cümle, yazım', ders: 'İngilizce', sinif: 6, tur: 'tekrar', renk: '#1f6b3b', simge: 'tank', ilerleme: tank('pa1-lego-tanks-v1') },
  { id: 'deutsch-mission', ad: 'Deutsch-Mission', konu: 'Selamlaşma, sayılar, okul, ülkeler', ders: 'Almanca', sinif: 6, tur: 'tekrar', renk: '#8a1538', simge: 'konusma',
    ilerleme: oku => Object.values(oku('deutsch-mission-v1')?.mods || {}).filter(m => m.passed).length / 5 },
  { id: 'sushi-din', ad: 'Sushi Ustası', konu: 'Din Kültürü 1. sınav hazırlığı, 25 soru', ders: 'Din Kültürü', sinif: 6, tur: 'tekrar', renk: '#b02a4c', simge: 'sushi', ilerleme: oku => (oku('din6_sushi_v1')?.done || []).length / 25 },
  { id: 'mars-kolonisi', ad: 'Görev: Mars Kolonisi', konu: '3B maket planı, ölçüler, malzeme listesi', ders: 'Fen', sinif: 6, tur: 'proje', renk: '#a83a14', simge: 'kubbe',
    ilerleme: oku => Object.values(oku('marsKoloni.v1')?.done || {}).filter(Boolean).length / 24 },
  { id: 'strafor-dunya', ad: 'Strafordan Dünya', konu: '12 adımda küre maketi ve matematiği', ders: 'Fen', sinif: 6, tur: 'proje', renk: '#17695f', simge: 'dunya', ilerleme: oku => (oku('strafo-done') || []).length / 12 },
];
