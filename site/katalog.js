/* TEKRAR ÜSSÜ KATALOĞU — yeni uygulama eklemek için bu listeye bir kayıt ekle (ayrıntı: README.md).
   id       site/apps/ altındaki klasör adı
   ad, konu, ders, sinif
   tur      'tekrar' | 'proje' (proje rehberi şifreyle açılır ve ayrı eklenir: README, Proje rehberleri)
   renk     kart rengi (üstünde beyaz yazı okunmalı)
   simge    app.js içindeki SIMGE adlarından biri (yoksa ilk harf görünür)
   sinav    (isteğe bağlı) bu çalışmanın hazırladığı sınavın tarihi; ana ekran aynı sınıftaki profillere takvime eklemeyi önerir
   eklendi  ilk hazırlandığı tarih; kart resminin üstünde yazar, 21 gün "Yeni" etiketi de görünür
   ilerleme oku(anahtar) ile uygulamanın kendi kaydını alır, 0-1 arası sayı döndürür
   durum    (isteğe bağlı) oku alır; soru kimliğini 'z' (zorlandı), 'g' (gördü) ya da '' yapan işlev döndürür. Günlük tekrar ve veli özeti kullanır.
   sonuc    (isteğe bağlı) oku alır; veli özetinde görünen kısa sınav sonucu metnini döndürür
   gorev    (isteğe bağlı) oku alır; çalışma programının kullandığı görevleri sırayla döndürür:
            { k: kısa kimlik (uygulama #g=k ile o bölümü açar), ad, ack, dk: tahmini dakika, s: 1 ise sınavdan önceki akşama bırakılır, hep: 1 ise ancak bütün bölümler bitince açılır, ok: bitti mi, z: denendi ama geçilemedi mi } */
/* soru sayısıyla ilerleyen uygulamalarda görev: toplam n sorunun her dilimi bir görev */
const dilim = (bit, n, adet) => Array.from({ length: adet }, (_, i) => { const a = Math.round(n * i / adet), b = Math.round(n * (i + 1) / adet); return { k: 'n' + b, ad: `${a + 1}–${b}. sorular`, ack: `${b - a} soru çöz`, dk: 10, ok: bit >= b }; });
/* tank oyunları: öğren %25, sınav %50, final %25 */
const tank = k => ({
  gorev: oku => { const s = oku(k) || {}, L = s.learned || [], sv = !!(s.testDone || s.finalPassed); return [...[0, 1, 2, 3].map(i => ({ k: 'ogren' + i, ad: `${i + 1}. bölüm`, ack: 'Kartlar ve kontrol soruları', dk: 10, ok: !!L[i] })), { k: 'sinav', ad: 'Sınav', ack: 'Bütün soruları doğru bil', dk: 20, ok: sv }, { k: 'final', ad: 'Final', ack: 'Karışık final soruları', dk: 15, s: 1, hep: 1, ok: !!s.finalPassed }]; },
  ilerleme: oku => { const s = oku(k); if (!s) return 0; if (s.finalPassed) return 1; const n = Object.values(s.need || {}); return (s.learned || []).filter(Boolean).length / 4 * .25 + (n.length ? n.filter(x => x === 0).length / n.length * .5 : 0); },
  durum: oku => { const n = oku(k)?.need || {}; return i => n[i] === 2 ? 'z' : n[i] === 0 ? 'g' : ''; },
  sonuc: oku => { const s = oku(k); return s?.finalPassed ? 'Final geçildi' : s?.finalBest ? `Finalde en iyi ${s.finalBest} doğru` : s?.testDone ? 'Sınav bitti, final bekliyor' : ''; },
});
/* ada oyunları (ortak/ada): kartlar %15, bölgeler %50, yazılı %10, final %25; fn final soru sayısı, yn yazılı sayısı, B bölgelerin [kimlik, ad] listesi */
const ada = (k, fn, yn, B) => ({
  gorev: oku => { const s = oku(k) || {}, y = Object.keys(s.yz || {}).length, yn2 = yn > 5 ? [Math.ceil(yn / 2), yn] : [yn];
    return [...B.map(([id, ad]) => ({ k: 'b-' + id, ad, ack: 'Kartlar ve sandıklar', dk: 10, ok: (s.bol?.[id] || 0) >= 75, z: s.bol?.[id] !== undefined && s.bol[id] < 75 })),
      { k: 'final', ad: 'Son Çember', ack: `Final, ${fn} soru`, dk: fn > 15 ? 15 : 10, s: 1, hep: 1, ok: !!s.fin?.ok, z: s.fin?.en > 0 && !s.fin.ok },
      ...yn2.map((n, i) => ({ k: 'yazili' + (i ? i + 1 : ''), ad: 'Yazılı provası' + (yn2.length > 1 ? ' ' + (i + 1) : ''), ack: yn2.length > 1 ? `${i ? yn2[0] + 1 : 1}–${n}. sorular` : `${n} yazma sorusu`, dk: yn2.length > 1 ? 10 : 15, s: 1, ok: y >= n }))]; },
  ilerleme: oku => { const s = oku(k); return s ? Math.min(1, Object.keys(s.kart || {}).length * .03 + Object.values(s.bol || {}).filter(y => y >= 75).length * .1 + Object.keys(s.yz || {}).length * .1 / yn + (s.fin?.ok ? .25 : 0)) : 0; },
  durum: oku => { const q = oku(k)?.q || {}; return i => !q[i] ? '' : q[i][2] === 0 ? 'z' : 'g'; },
  sonuc: oku => { const s = oku(k); if (!s) return ''; const n = Object.values(s.bol || {}).filter(y => y >= 75).length, y = Object.keys(s.yz || {}).length; return [s.fin?.ok ? `Final geçildi (${s.fin.en}/${fn})` : s.fin?.en ? `Finalde en iyi ${s.fin.en}/${fn}` : `${n}/5 bölge kazanıldı`, y ? `${y} yazılı sorusu çalışıldı` : ''].filter(Boolean).join(', '); },
});
/* okulun sınav haftası; ana ekran bu sınıflardaki profillere tek dokunuşla takvime eklemeyi önerir. Yeni dönemde id'yi değiştir. */
const SINAV_HAFTASI = { id: 'hafta-2027-01', L: [
  { d: 'Matematik', t: '2027-01-04', s: [5, 6, 7] }, { d: 'Almanca', t: '2027-01-05', s: [6] }, { d: 'Din Kültürü', t: '2027-01-06', s: [5, 6, 7] }, { d: 'Fen', t: '2027-01-07', s: [5, 6, 7] },
  { d: 'Türkçe', t: '2027-01-08', s: [5, 6] }, { d: 'İngilizce', t: '2027-01-11', s: [5, 6] }, { d: 'Sosyal', t: '2027-01-12', s: [5, 6, 7] },
] };
const KATALOG = [
  { id: 'canavar-lab', ad: 'Canavar Laboratuvarı', konu: 'Vücut, ağrılar, sein/ihr, cümle kurma, okuma, tanıtma', ders: 'Almanca', sinif: 6, tur: 'tekrar', renk: '#3d1a7c', simge: 'konusma', resim: 'apps/canavar-lab/kapak.svg', sinav: '2027-01-05', eklendi: '2027-01-01',
    gorev: oku => { const s = oku('canavar-lab-v1') || {}, y = Object.values(s.yz || {}).filter(x => x >= 5).length;
      return [...[['koerper', 'Parça Deposu'], ['schmerz', 'Tamir Masası'], ['satz', 'Cümle Makinesi'], ['seinihr', 'Etiket Odası'], ['lesen', 'Mesaj Odası'], ['vorstellen', 'Tanıtım Kürsüsü']].map(([id, ad], i) => ({ k: 'b-' + id, ad: 'ABCDEF'[i] + ': ' + ad, ack: 'Kartlar ve sorular', dk: 10, ok: (s.bol?.[id] || 0) >= 80, z: s.bol?.[id] !== undefined && s.bol[id] < 80 })),
        { k: 'final', ad: 'Deneme sınavı', ack: '30 puan, hedef 24', dk: 15, s: 1, ok: !!s.fin?.ok, z: s.fin?.en > 0 && !s.fin.ok }, { k: 'yazili', ad: 'Yazma provası', ack: 'İki tanıtımı beşer cümleyle yaz', dk: 10, s: 1, ok: y >= 2 }]; },
    durum: oku => { const q = oku('canavar-lab-v1')?.q || {}; return i => { const x = q[i.split(':')[0]]; return !x ? '' : x[2] === 0 ? 'z' : 'g'; }; },
    sonuc: oku => { const s = oku('canavar-lab-v1'); if (!s) return ''; const n = Object.values(s.bol || {}).filter(y => y >= 80).length, y = Object.values(s.yz || {}).filter(x => x >= 5).length; return [s.fin?.en ? `Denemede en iyi ${s.fin.en}/30` : `${n}/6 istasyon kazanıldı`, y ? `${y} yazma görevi tamamlandı` : ''].filter(Boolean).join(', '); },
    ilerleme: oku => { const s = oku('canavar-lab-v1'); return s ? Math.min(1, Object.keys(s.kart || {}).length * .02 + Object.values(s.bol || {}).filter(y => y >= 80).length * .09 + Object.values(s.yz || {}).filter(x => x >= 5).length * .02 + (s.fin?.ok ? .24 : 0)) : 0; } },
  { id: 'firtina-adasi', ad: 'Fırtına Adası', konu: 'Vahiy, Felak suresi, ramazan, oruç, iftar duası', ders: 'Din Kültürü', sinif: 6, tur: 'tekrar', renk: '#4a1f9e', simge: 'ada', resim: 'apps/firtina-adasi/kapak.svg', sinav: '2027-01-06', eklendi: '2027-01-01', ...ada('firtina-adasi-v1', 20, 8, [['vahiy', 'Vahiy Vadisi'], ['felak', 'Felak Feneri'], ['ramazan', 'Ramazan Meydanı'], ['kazanim', 'Kazanım Kalesi'], ['iftar', 'İftar İskelesi']]) },
  { id: 'volkan-adasi', ad: 'Volkan Adası', konu: 'Bileşke kuvvet, üreme ve çimlenme, sinir sistemi, ergenlik, yansıma', ders: 'Fen', sinif: 6, tur: 'tekrar', renk: '#8a2d17', simge: 'ada', resim: 'apps/volkan-adasi/kapak.svg', sinav: '2027-01-07', eklendi: '2027-01-01', ...ada('volkan-adasi-v1', 15, 8, [['kuvvet', 'Kuvvet Köprüsü'], ['tohum', 'Tohum Vadisi'], ['yumurta', 'Yumurta Körfezi'], ['sinir', 'Sinir Kulesi'], ['isik', 'Ayna Gölü']]) },
  { id: 'buz-adasi', ad: 'Buz Adası', konu: 'School, classroom ve personal life, sayılar, question tags, zamirler, karşılaştırma', ders: 'İngilizce', sinif: 6, tur: 'tekrar', renk: '#155a86', simge: 'ada', resim: 'apps/buz-adasi/kapak.svg', sinav: '2027-01-11', eklendi: '2027-01-01', ...ada('buz-adasi-v1', 15, 4, [['okul', 'Flag Square'], ['sinif', 'Study Station'], ['sayi', 'Number Peak'], ['dil', 'Grammar Gate'], ['kisi', 'Mirror Mall']]) },
  { id: 'haritasiz-gun', ad: 'Haritasız Gün', konu: 'Evimiz Dünya: koordinat, iklim, nüfus, Türk dünyası', ders: 'Sosyal', sinif: 6, tur: 'tekrar', renk: '#0b1a33', simge: 'dunya', resim: 'apps/haritasiz-gun/g/sh_k.webp', eklendi: '2026-12-27',
    gorev: oku => { const d = oku('haritasiz-gun-2'), s = d?.ogr?.[d.akt] || {}, r = Object.values(s.rap || {}).filter(x => x === 2).length;
      return [...['Koordinat Ağı', 'Türkiye Kilidi', 'Okyanus Devriyesi', 'Fırtına Laboratuvarı', 'Dağ, Ova, Boğaz', 'Kayıp Şehirler', 'Gök Köprü'].map((ad, i) => ({ k: 'b-' + i, ad, ack: 'Brifing ve görev', dk: 15, ok: s.sek?.[i]?.y > 0 })),
        { k: 'final', ad: 'Kara Silgi savaşı', ack: 'Final, 20 soru', dk: 15, s: 1, hep: 1, ok: !!s.fin }, { k: 'yazili', ad: 'Görev raporları', ack: 'En az dört rapor yaz', dk: 15, s: 1, ok: r >= 4 }]; },
    durum: oku => { const d = oku('haritasiz-gun-2'), q = d?.ogr?.[d.akt]?.q || {}; return i => { const x = q[i.split('/')[0]]; return !x ? '' : x[2] === 0 ? 'z' : 'g'; }; },
    sonuc: oku => { const d = oku('haritasiz-gun-2'), s = d?.ogr?.[d.akt]; return s?.fin ? 'Final savaşı kazanıldı' : s ? `${s.sek.filter(x => x.y > 0).length} sektör kurtarıldı` : ''; },
    ilerleme: oku => { const d = oku('haritasiz-gun-2'), s = d?.ogr?.[d.akt]; return s ? (s.sek.filter(x => x.y > 0).length * 12 + (s.fin ? 16 : 0)) / 100 : 0; } },
  { id: 'birlikte-tekrar', ad: 'Birlikte Yaşamak Tekrarı', konu: '6.1 ünite tekrarı, yazılı soruları', ders: 'Sosyal', sinif: 6, tur: 'tekrar', renk: '#9c3d10', simge: 'tank', eklendi: '2026-11-05', ...tank('sb6-birlikte-yasamak-tekrar-v1') },
  { id: 'birlikte-tanklari', ad: 'Birlikte Yaşamak Tankları', konu: 'Gruplar, roller, kültür, toplumsal birlik', ders: 'Sosyal', sinif: 6, tur: 'tekrar', renk: '#b3301f', simge: 'tank', eklendi: '2026-10-18', ...tank('sb6-birlikte-tanks-v1') },
  { id: 'gezegen-kuvvet', ad: 'Gezegen ve Kuvvet Tankları', konu: 'Güneş sistemi, kuvvet ve hareket', ders: 'Fen', sinif: 6, tur: 'tekrar', renk: '#4b3aa8', simge: 'gezegen', eklendi: '2026-11-01', ...tank('fen6-gezegen-kuvvet-tanks-v2') },
  { id: 'lego-matematik', ad: 'LEGO Matematik Atölyesi', konu: 'Sayılar, kesirler, cebir, geometri, alan, istatistik, olasılık', ders: 'Matematik', sinif: 5, tur: 'tekrar', renk: '#1a5fb4', simge: 'tugla', eklendi: '2026-12-30',
    gorev: oku => dilim(Object.values(oku('lego-matematik-v1') || {}).filter(x => x === 1).length, 70, 7),
    durum: oku => { const s = oku('lego-matematik-v1') || {}; return i => s[i] === 2 ? 'z' : s[i] === 1 ? 'g' : ''; },
    ilerleme: oku => Object.values(oku('lego-matematik-v1') || {}).filter(x => x === 1).length / 70 },
  { id: 'pilot-akademisi', ad: 'Pilot Akademisi', konu: 'Üç zaman, düzensiz fiiller, okuma ve dinleme', ders: 'İngilizce', sinif: 6, tur: 'tekrar', renk: '#0f5e78', simge: 'jet', eklendi: '2026-12-05',
    gorev: oku => { const p = oku('pilot-akademisi-en-v1') || {}; return [...[['be', 'To be'], ['ten', 'Üç zaman'], ['time', 'Zaman ifadeleri'], ['reg', 'Düzenli fiiller'], ['irr1', 'Düzensiz fiiller I'], ['irr2', 'Düzensiz fiiller II'], ['v1', 'Kelimeler: tanıma'], ['v2', 'Kelimeler: boşluk'], ['tm', 'Teach Me Sentence'], ['read', 'Reading'], ['lis', 'Listening']].map(([id, ad]) => ({ k: 'b-' + id, ad, ack: 'Uçuş görevi', dk: 10, ok: !!p.done?.[id] })), { k: 'final', ad: 'Final Uçuş Kontrolü', ack: '40 karışık soru', dk: 20, s: 1, hep: 1, ok: !!p.final }]; },
    durum: oku => { const p = oku('pilot-akademisi-en-v1') || {}; return i => p.miss?.[i] > 0 ? 'z' : p.done?.[i.split(':')[0]] ? 'g' : ''; },
    sonuc: oku => oku('pilot-akademisi-en-v1')?.final ? 'Final geçildi' : '',
    ilerleme: oku => { const p = oku('pilot-akademisi-en-v1'); return p ? (Object.keys(p.done || {}).filter(k => k !== 'v3' && k !== 'final').length + (p.final ? 1 : 0)) / 12 : 0; } },
  { id: 'kelime-tanklari', ad: 'Kelime Tankları', konu: 'PA1 kelimeleri: anlam, cümle, yazım', ders: 'İngilizce', sinif: 6, tur: 'tekrar', renk: '#1f6b3b', simge: 'tank', eklendi: '2026-10-11', ...tank('pa1-lego-tanks-v1') },
  { id: 'deutsch-mission', ad: 'Deutsch-Mission', konu: 'Selamlaşma, sayılar, okul, ülkeler', ders: 'Almanca', sinif: 6, tur: 'tekrar', renk: '#8a1538', simge: 'konusma', eklendi: '2026-10-03',
    gorev: oku => { const m = oku('deutsch-mission-v1')?.mods || {}; return [['greet', 'Selamlaşma'], ['num', 'Sayılar'], ['school', 'Okul eşyaları'], ['flags', 'Ülke bayrakları'], ['final', 'Genel Prova']].map(([id, ad], i) => ({ k: 'b-' + id, ad, ack: i < 4 ? 'Öğren, çalış, sınava gir' : 'Dört konudan karışık sınav', dk: 15, s: i === 4 ? 1 : 0, ok: !!m[id]?.passed })); },
    durum: oku => { const m = oku('deutsch-mission-v1')?.mods || {}; return i => { const [a, b] = i.split(':'); return m[a]?.weak?.[b] > 0 ? 'z' : m[a]?.attempts?.length ? 'g' : ''; }; },
    sonuc: oku => { const a = Object.values(oku('deutsch-mission-v1')?.mods || {}).flatMap(m => m.attempts || []).sort((x, y) => x.d < y.d ? 1 : -1)[0]; return a ? `Son sınav: test %${+a.mc}, yazılı %${+a.wr}` : ''; },
    ilerleme: oku => Object.values(oku('deutsch-mission-v1')?.mods || {}).filter(m => m.passed).length / 5 },
  { id: 'sushi-din', ad: 'Sushi Ustası', konu: 'Din Kültürü 1. sınav hazırlığı, 25 soru', ders: 'Din Kültürü', sinif: 6, tur: 'tekrar', renk: '#b02a4c', simge: 'sushi', eklendi: '2026-11-12',
    gorev: oku => dilim((oku('din6_sushi_v1')?.done || []).length, 25, 3),
    durum: oku => { const s = oku('din6_sushi_v1') || {}, d = new Set((s.done || []).map(String)), t = new Set((s.tried || []).map(String)); return i => d.has(i) ? 'g' : t.has(i) ? 'z' : ''; },
    ilerleme: oku => (oku('din6_sushi_v1')?.done || []).length / 25 },
  { id: 'mars-kolonisi', ad: 'Görev: Mars Kolonisi', konu: '3B maket planı, ölçüler, malzeme listesi', ders: 'Fen', sinif: 6, tur: 'proje', renk: '#a83a14', simge: 'kubbe', eklendi: '2026-12-27',
    ilerleme: oku => Object.values(oku('marsKoloni.v1')?.done || {}).filter(Boolean).length / 24 },
  { id: 'strafor-dunya', ad: 'Strafordan Dünya', konu: '12 adımda küre maketi ve matematiği', ders: 'Fen', sinif: 6, tur: 'proje', renk: '#17695f', simge: 'dunya', eklendi: '2026-12-05', ilerleme: oku => (oku('strafo-done') || []).length / 12 },
];
