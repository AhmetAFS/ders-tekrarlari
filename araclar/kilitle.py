#!/usr/bin/env python3
"""Proje rehberlerini şifreler. Sitede yalnızca şifreli hâlleri durur, ana ekran ve rehber sayfası şifreyi sorar.
Kullanım: python3 araclar/kilitle.py       gizli/<id>/ klasörlerini şifreler; site/apps/<id>/index.html ile site/ortak/kasa.js dosyalarını yazar
          python3 araclar/kilitle.py ac    gizli/ klasörü kaybolduysa rehberleri sitedeki şifreli sayfalardan geri yazar
Şifre gizli/sifre.txt dosyasından okunur. gizli/ klasörü depoya girmez. Şifreyi değiştirmek için dosyayı değiştirip aracı yeniden çalıştır.
Mola düğmesinin klavyesi de bu şifreyi sorar; klavyede yalnızca rakam olduğundan şifre 4 ile 12 arası rakamdan oluşur."""
import base64, getpass, hashlib, hmac, mimetypes, os, re, shutil, subprocess, sys, unicodedata
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent
GIZLI, APPS, KASA = KOK / 'gizli', KOK / 'site/apps', KOK / 'site/ortak/kasa.js'
TUR, SINAMA = 1_000_000, b'tekrar-ussu-kasa'  # SINAMA kilit.js ile aynı olmalı
b64 = lambda b: base64.b64encode(b).decode()

# Rehber sayfasının sitede görünen hâli: şifreli metin ve onu açan betikler. Biçim kilit.js içindeki sayfa() ile tamamlanır.
SAYFA = '''<!DOCTYPE html>
<html lang="tr">
<head>
<!-- Bu sayfayı araclar/kilitle.py yazar, elle değiştirme. Rehberin içeriği şifrelidir. -->
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#10243a">
<title>Proje rehberi</title>
<link rel="icon" href="../../ikon/ikon-192.png">
<style>html{background:#e8eef5}@media(prefers-color-scheme:dark){html{background:#0b1624}}</style>
<script>/* açılırken bağlantı kopar da bir dosya gelmezse sayfa kendini yeniler, dakikada en çok bir kez */
addEventListener('error', e => { const d = e.target, a = d.tagName === 'SCRIPT' ? d.src : ''; if (document.readyState === 'complete' || !a || !a.startsWith(location.origin)) return;
  try { if (Date.now() - (sessionStorage.tuYenile || 0) < 6e4) return; sessionStorage.tuYenile = Date.now(); } catch { return; } location.reload(); }, true);</script>
</head>
<body>
<noscript>Proje rehberi için JavaScript açık olmalı.</noscript>
<script id="kasa" type="text/plain">%s</script>
<script src="../../ortak/kasa.js"></script>
<script src="../../ortak/kilit.js"></script>
<script>TU_KILIT.sayfa();</script>
</body>
</html>
'''


def anahtar(sifre, tuz, tur):
    """64 bayt: ilk yarısı şifreler (AES-256-CBC), ikinci yarısı imzalar (HMAC-SHA256)"""
    return hashlib.pbkdf2_hmac('sha512', unicodedata.normalize('NFC', sifre).encode(), tuz, tur, 64)


def imza(a, veri):
    return hmac.new(a[32:], veri, 'sha256').digest()


def aes(a, iv, veri, coz=False):
    r = subprocess.run([shutil.which('openssl') or 'openssl', 'enc', '-aes-256-cbc', *(['-d'] if coz else []), '-K', a[:32].hex(), '-iv', iv.hex()], input=veri, capture_output=True)
    if r.returncode:
        sys.exit('openssl çalışmadı: ' + r.stderr.decode(errors='replace')[:300])
    return r.stdout


def sifrele(a, duz):
    iv = imza(a, b'iv' + duz)[:16]  # aynı içerik hep aynı çıktıyı verir, değişmeyen rehber depoda değişmiş görünmez
    v = aes(a, iv, duz)
    return iv + imza(a, iv + v) + v


def coz(a, b):
    iv, im, v = b[:16], b[16:48], b[48:]
    return aes(a, iv, v, True) if hmac.compare_digest(im, imza(a, iv + v)) else None


def topla(k):
    """index.html ile yanındaki betik, stil ve resimleri tek sayfada birleştirir"""
    s = (k / 'index.html').read_text(encoding='utf-8')
    yerel = lambda y: not re.match(r'(?:[a-z]+:|//|#|\.\./)', y)

    def ic(etiket):
        def f(m):
            if not yerel(m[1]):
                return m[0]
            t = (k / m[1]).read_text(encoding='utf-8')
            if re.search(rf'</{etiket}|<!--', t, re.I):
                sys.exit(f'{k.name}/{m[1]}: içinde "</{etiket}" ya da "<!--" geçen dosya sayfaya gömülemez.')
            return f'<{etiket}>\n{t}\n</{etiket}>'
        return f
    s = re.sub(r'<script src="([^"]+)"></script>', ic('script'), s)
    s = re.sub(r'<link rel="stylesheet" href="([^"]+)">', ic('style'), s)
    s = re.sub(r'\b(src|href)="([^"]+\.(?:webp|png|jpe?g|gif|svg|mp3|woff2))"', lambda m: f'{m[1]}="data:{mimetypes.guess_type(m[2])[0]};base64,{b64((k / m[2]).read_bytes())}"' if yerel(m[2]) else m[0], s)
    if 'ortak/kopru.js' not in s:
        sys.exit(f'{k.name}/index.html: <head> içinde ortak/kopru.js satırı yok.')
    for y in re.findall(r'<(?:script|img|link|audio|source)[^>]*\b(?:src|href)="([^"]+)"', s):
        if yerel(y):
            print(f'  Uyarı: {k.name} içinde gömülmeyen dosya: {y}')
    return s


def kasa_oku():
    s = KASA.read_text(encoding='utf-8') if KASA.exists() else ''
    m = re.search(r"tur: (\d+), tuz: '([^']+)', sina: '([^']+)'", s)
    return (int(m[1]), base64.b64decode(m[2]), base64.b64decode(m[3])) if m else None


def sifre_al():
    d = GIZLI / 'sifre.txt'
    s = (d.read_text(encoding='utf-8') if d.exists() else getpass.getpass('Şifre: ')).strip()
    return s if re.fullmatch(r'[0-9]{4,12}', s) else sys.exit('Şifre 4 ile 12 arası rakamdan oluşmalı: mola düğmesinin klavyesinde yalnızca rakam var.')


def kilitle():
    L = sorted(p.parent for p in GIZLI.glob('*/index.html'))
    if not L:
        sys.exit('gizli/ içinde rehber yok. Kaybolduysa önce: python3 araclar/kilitle.py ac')
    sifre, e = sifre_al(), kasa_oku()
    a = anahtar(sifre, e[1], e[0]) if e else None
    if not a or not hmac.compare_digest(e[2], imza(a, SINAMA)):  # ilk kurulum ya da şifre değişti
        tuz = os.urandom(16)
        a, e = anahtar(sifre, tuz, TUR), (TUR, tuz, None)
        print('Yeni şifre kuruldu.')
    KASA.write_text(f"/* araclar/kilitle.py yazar, elle değiştirme. Proje rehberlerinin ve mola düğmesinin şifresi burada ya da başka bir dosyada yazmaz. sayi: şifrenin rakam sayısı */\nwindow.TU_KASA = {{ tur: {e[0]}, tuz: '{b64(e[1])}', sina: '{b64(imza(a, SINAMA))}', sayi: {len(sifre)} }};\n", encoding='utf-8')
    for k in L:
        duz = topla(k).encode()
        b = sifrele(a, duz)
        if coz(a, b) != duz:
            sys.exit(f'{k.name}: şifrelenen metin geri açılamadı.')
        h = APPS / k.name
        h.mkdir(parents=True, exist_ok=True)
        (h / 'index.html').write_text(SAYFA % b64(b), encoding='utf-8')
        acik = [f for f in k.rglob('*') if f.is_file() and f != k / 'index.html' and (h / f.relative_to(k)).exists()]
        for f in acik:  # açık hâli sitede kalmasın
            (h / f.relative_to(k)).unlink()
        print(f'{k.name}: {len(duz) // 1024} KB şifrelendi' + (f", sitedeki açık {len(acik)} dosya kaldırıldı" if acik else ''))
    for i in re.findall(r"id: '([a-z0-9-]+)'[^\n]*tur: 'proje'", (KOK / 'site/katalog.js').read_text(encoding='utf-8')):
        if 'id="kasa"' not in (APPS / i / 'index.html').read_text(encoding='utf-8'):
            print(f'DİKKAT: {i} katalogda proje rehberi ama sitede şifresiz duruyor. Dosyalarını gizli/{i}/ altına taşı, aracı yeniden çalıştır.')
    G = subprocess.run(['git', 'ls-files', '-co', '--exclude-standard', '-z'], cwd=KOK, capture_output=True).stdout.decode().split('\0')
    gecen = [f for f in G if f and (KOK / f).is_file() and sifre.encode() in (KOK / f).read_bytes()]
    print('DİKKAT, şifre şu dosyalarda geçiyor: ' + ', '.join(gecen) if gecen else 'Şifre depoya giren hiçbir dosyada geçmiyor.')


def ac():
    e = kasa_oku() or sys.exit('site/ortak/kasa.js okunamadı.')
    a = anahtar(sifre_al(), e[1], e[0])
    for f in sorted(APPS.glob('*/index.html')):
        m = re.search(r'<script id="kasa" type="text/plain">([^<]+)</script>', f.read_text(encoding='utf-8'))
        if not m:
            continue
        h, duz = GIZLI / f.parent.name, coz(a, base64.b64decode(m[1]))
        if duz is None:
            sys.exit('Şifre yanlış.')
        if h.exists():
            print(f'{h.name}: gizli/ içinde zaten var, dokunulmadı.')
            continue
        h.mkdir(parents=True)
        (h / 'index.html').write_bytes(duz)
        print(f'{h.name}: gizli/{h.name}/index.html yazıldı.')


if __name__ == '__main__':
    {(): kilitle, ('ac',): ac}.get(tuple(sys.argv[1:]), lambda: sys.exit(__doc__))()
