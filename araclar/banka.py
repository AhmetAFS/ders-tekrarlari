#!/usr/bin/env python3
"""Günlük tekrarın soru bankasını uygulamalardan toplar: site/gunluk/banka.js
Kullanım: python3 araclar/banka.py   (bilgisayarda Google Chrome ya da Chromium gerekir)
Bir uygulamanın soruları değişince ya da yeni uygulama eklenince yeniden çalıştır."""
import functools, http.server, json, os, shutil, subprocess, sys, tempfile, threading
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent
CH = next((c for c in [os.environ.get('CHROME', ''), '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
                       shutil.which('google-chrome') or '', shutil.which('chromium') or ''] if c and Path(c).exists()), None)
if not CH: sys.exit('Chrome bulunamadı. CHROME ortam değişkenine yolunu yaz.')

gelen, bitti = [], threading.Event()

class Sunucu(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, p):
        return str(KOK / 'araclar/banka.html') if p.split('?')[0] == '/__banka.html' else super().translate_path(p)
    def do_POST(self):
        gelen.append(self.rfile.read(int(self.headers['Content-Length']))); self.send_response(204); self.end_headers(); bitti.set()
    def log_message(self, *a): pass

s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Sunucu, directory=str(KOK / 'site')))
threading.Thread(target=s.serve_forever, daemon=True).start()
d = tempfile.mkdtemp()
p = subprocess.Popen([CH, '--headless=new', '--disable-gpu', '--no-first-run', '--remote-debugging-port=0', f'--user-data-dir={d}',
                      f'http://127.0.0.1:{s.server_port}/__banka.html'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
tamam = bitti.wait(50)
p.terminate(); p.wait(); shutil.rmtree(d, ignore_errors=True)
if not tamam: sys.exit('Sorular 50 saniyede toplanamadı.')
r = json.loads(gelen[0])
for h in r['hata']: print('UYARI', h)
for k, v in r['cik'].items(): print(f'{k:20}{len(v):4} soru')
if r['hata']: sys.exit('Uyarılar giderilmeden banka yazılmadı.')
f = KOK / 'site/gunluk/banka.js'
f.write_text('/* araclar/banka.py üretir; elle değiştirme. */\nconst BANKA = ' + json.dumps(r['cik'], ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
print(f'{f.relative_to(KOK)} yazıldı, {f.stat().st_size // 1024} KB')
