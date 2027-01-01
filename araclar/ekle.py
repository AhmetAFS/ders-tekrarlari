#!/usr/bin/env python3
"""Yeni çalışma uygulamasını Tekrar Üssü'ne ekler.
Kullanım: python3 araclar/ekle.py <uygulama-id> <dosya.html | klasör>
Dosyaları site/apps/<id>/ altına koyar, köprü betiğini takar, kontrol eder ve katalog taslağını yazar."""
import re, shutil, sys, datetime
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent
ETIKET = '<meta name="robots" content="noindex">\n<script src="../../ortak/kopru.js"></script>\n'

def main():
    if len(sys.argv) != 3 or not re.fullmatch(r'[a-z0-9-]+', sys.argv[1]):
        sys.exit(__doc__)
    uid, kaynak = sys.argv[1], Path(sys.argv[2]).expanduser()
    hedef = KOK / 'site/apps' / uid
    if hedef.exists():
        sys.exit(f'{hedef} zaten var. Güncellemek için dosyayı elle değiştir ya da klasörü önce kaldır.')
    if kaynak.is_dir():
        if not (kaynak / 'index.html').exists():
            sys.exit('Klasörde index.html yok.')
        shutil.copytree(kaynak, hedef, ignore=shutil.ignore_patterns('.*'))
    elif kaynak.is_file():
        hedef.mkdir(parents=True)
        shutil.copyfile(kaynak, hedef / 'index.html')
    else:
        sys.exit(f'Bulunamadı: {kaynak}')

    sayfa = hedef / 'index.html'
    s = sayfa.read_text(encoding='utf-8')
    if 'ortak/kopru.js' not in s:
        m = re.search(r'<title|<script|<link|</head>', s, re.I)
        i = m.start() if m else 0
        sayfa.write_text(s[:i] + ETIKET + s[i:], encoding='utf-8')

    yasak_dosya = KOK / 'yasakli-kelimeler.txt'
    yasak = [k.strip() for k in yasak_dosya.read_text(encoding='utf-8').splitlines() if k.strip()] if yasak_dosya.exists() else []
    anahtarlar = set()
    for f in hedef.rglob('*'):
        if f.suffix not in ('.html', '.js', '.css', '.json'):
            continue
        t = f.read_text(encoding='utf-8')
        for k in yasak:
            for m in re.finditer(rf'\b{re.escape(k)}', t):
                print(f'DİKKAT {f.relative_to(KOK)}:{t.count(chr(10), 0, m.start()) + 1}: "{k}" geçiyor')
        if re.search(r'(?:<script>|\A)\s*(?:/\*(?:(?!\*/).)*\*/\s*)*\{\s', t, re.S) and f.suffix != '.css' and f.suffix != '.json':
            print(f'DİKKAT {f.relative_to(KOK)}: betik {{ }} bloğuyla başlıyor, Safari 16 açamaz; (() => {{ … }})() içine al')
        if 'claude.use' in t:
            print(f'DİKKAT {f.relative_to(KOK)}: claude.use yalnızca Claude içinde çalışır, web için yedeği olmalı')
        anahtarlar |= set(re.findall(r"""KEY\s*=\s*['"]([^'"]+)|setItem\(['"]([^'"]+)""", t))
    if not re.search(r'name=["\']?viewport', sayfa.read_text(encoding='utf-8')):
        print('DİKKAT: viewport etiketi yok, telefonda küçük görünür')
    print('Kayıt anahtarları:', ', '.join(a or b for a, b in anahtarlar) or 'bulunamadı')
    print('\nsite/katalog.js içindeki KATALOG listesine ekle ve ilerleme hesabını uygulamanın kaydına göre yaz:\n')
    print(f"""  {{ id: '{uid}', ad: 'AD', konu: 'KONU', ders: 'DERS', sinif: 6, tur: 'tekrar', renk: '#1a5fb4', simge: 'tugla', eklendi: '{datetime.date.today()}',
    ilerleme: oku => 0 }},""")
    print('\nBu bir proje rehberiyse site/ altında bırakma, şifrelenmesi gerekir: README, Proje rehberleri.')
    print('Soruları günlük tekrara katmak için sayfaya window.TU_BANKA ekle ve araclar/banka.py çalıştır (README, 4. adım).')
    print('Yayınlamadan önce site/surumler.js başına yeni sürüm notunu ekle.')

main()
