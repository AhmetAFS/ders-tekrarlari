/* Bugünün tekrarı: ekran. Seçim kuralları secim.js içinde.
   En dıştaki işlev { } bloğuna çevrilmesin: eski Safari bloktaki sabitleri işlevlere göstermez. */
(() => {
  const $ = s => document.querySelector(s), kac = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const oku = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const ad = t => String(t).replace(/\{AD(?::(\w+))?\}/g, (_, e) => kac(TU.ek(e)));
  const yalniz = TU.gorev.startsWith('u-') ? TU.gorev.slice(2).split('.') : null; // programdaki yanlış turu
  let T, sira, n, ilk, tekrar, cevap;

  function basla() { T = turSec(oku, TU.meta(), TU.sinif, yalniz); sira = T.slice(); n = 0; ilk = new Map(); tekrar = false; soru(); }
  function yaz(x, ok) {
    if (ilk.has(x.id)) return; ilk.set(x.id, ok);
    const S = gunlukOku(oku), e = S.k[x.id] || [0, 0, 0], kutu = ok ? Math.min(5, (e[0] || (x.yeni ? 0 : 1)) + 1) : 0, b = gunYaz(new Date());
    S.k[x.id] = [kutu, gunNo() + ARALIK[kutu], e[2] + (ok ? 0 : 1)];
    let g = S.g[S.g.length - 1]; if (g?.t !== b) S.g.push(g = { t: b, d: 0, n: 0 }); g.n++; if (ok) g.d++; S.g = S.g.slice(-120);
    localStorage.setItem(GUNLUK_KAYIT, JSON.stringify(S));
  }
  function soru() {
    if (!sira.length) return son();
    const x = sira[0], q = x.q, sr = q.o ? (q.s ? q.o.map((_, i) => i) : karistir(q.o.map((_, i) => i))) : null; cevap = false;
    $('#g').innerHTML = `<div class="gb"><div class="cub" role="img" aria-label="${T.length} sorudan ${ilk.size} tanesi cevaplandı">${T.map(t => `<i class="${ilk.has(t.id) ? (ilk.get(t.id) ? 'd' : 'y') : t === x ? 's' : ''}"></i>`).join('')}</div>
    <p class="nr"><b>${x.u.ders}</b> ${kac(q.k)}${tekrar ? ' <span class="et">Bir daha dene</span>' : x.yeni ? ' <span class="et">Yeni konu</span>' : ''}</p>
    ${q.x ? `<div class="mt">${ad(q.x)}</div>` : ''}<h1 class="so" tabindex="-1">${ad(q.q)}</h1>
    ${sr ? `<div class="sk${q.o.every(o => o.length < 18) ? ' iki' : ''}">${sr.map(i => `<button type="button" data-i="${i}">${ad(q.o[i])}</button>`).join('')}</div>`
        : `<form id="yf" autocomplete="off"><label>Cevabın${q.b ? ` <span>(${kac(q.b)})</span>` : ''}<input type="text" name="c" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="done"></label><button class="btn s">Kontrol et</button></form>`}
    <div id="sn" aria-live="polite"></div></div>`;
    scrollTo(0, 0); $('.so').focus({ preventScroll: true });
  }
  function bitir(ok, verilen) {
    if (cevap) return; cevap = true; const x = sira.shift(), q = x.q; yaz(x, ok); if (!ok) sira.push(x);
    if (!sira.some(y => !ilk.has(y.id))) tekrar = true;
    document.querySelectorAll('.sk button').forEach(b => { b.disabled = true; const i = +b.dataset.i; if (i === q.d) b.classList.add('d'); else if (i === verilen) b.classList.add('y'); });
    const f = $('#yf'); if (f) { f.elements.c.disabled = true; f.querySelector('button').remove(); }
    $('#sn').innerHTML = `<div class="sn ${ok ? 'd' : 'y'}"><p><b>${ok ? 'Doğru.' : 'Olmadı.'}</b>${ok || q.o ? '' : ` Doğrusu: <b>${ad(q.y[0])}</b>`}</p>${q.e ? `<p>${ad(q.e)}</p>` : ''}${ok ? '' : '<p class="k">Bu soru turun sonunda bir daha gelecek.</p>'}</div><button class="btn s ilr2" data-a="ileri">${sira.length ? 'Sıradaki' : 'Turu bitir'}</button>`;
    const b = $('[data-a=ileri]'); b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest' });
  }
  function son() {
    const d = [...ilk.values()].filter(Boolean).length, Y = T.filter(t => !ilk.get(t.id)), U = [...new Map(Y.map(t => [t.u.id + t.q.k, t])).values()];
    if (yalniz) { const S = gunlukOku(oku), b = gunYaz(new Date()); yalniz.forEach(u => { S.y[u] = b; }); localStorage.setItem(GUNLUK_KAYIT, JSON.stringify(S)); }
    $('#g').innerHTML = `<div class="gb"><h1 class="bt">${T.length} soruda ${d} doğru</h1><p class="ac">${Y.length ? 'Yanlışların yarın yeniden gelecek. Bugün şu konulara bir göz at:' : 'Hepsini bildin. Bu sorular birkaç gün sonra seni yeniden yoklayacak.'}</p>
    ${U.length ? `<ul class="yk">${U.map(t => `<li><a href="../apps/${t.u.id}/"><b>${kac(t.q.k)}</b><span>${kac(t.u.ad)}</span></a></li>`).join('')}</ul>` : ''}
    <div class="sr"><a class="btn s" href="${TU.kok}">${yalniz ? 'Programa dön' : 'Ana ekrana dön'}</a><button class="btn" data-a="yeni">Bir tur daha</button></div></div>`; scrollTo(0, 0);
  }
  document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.i !== undefined) bitir(+b.dataset.i === sira[0].q.d, +b.dataset.i); else if (b.dataset.a === 'ileri') soru(); else if (b.dataset.a === 'yeni') basla(); });
  document.addEventListener('submit', e => { e.preventDefault(); const v = e.target.elements.c.value; if (!v.trim()) return; bitir(sira[0].q.y.some(a => sadeYaz(a) === sadeYaz(v))); });
  document.addEventListener('keydown', e => { const n = +e.key, b = !cevap && n && !e.target.matches('input') && document.querySelectorAll('.sk button')[n - 1]; if (b) b.click(); });
  basla();
})();
