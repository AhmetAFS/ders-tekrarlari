/* Proje rehberlerinin kilidi. Rehberlerin içeriği sitede yalnızca şifrelenmiş durur; onu açan anahtar yazılan şifreden burada hesaplanır.
   Şifre ve açık içerik depoda yoktur: kasa.js ile rehber sayfalarını araclar/kilitle.py yazar.
   Kilit yalnızca açıldığı sekmede ve açan profil için açık kalır: sessionStorage 'tu:kilit' = { p: profil, a: anahtar }.
   Sekme kapanınca, başka profile geçilince ya da "Kilitle" denince yeniden kapanır. */
window.TU_KILIT = (() => {
  const AD = 'tu:kilit', yazi = new TextEncoder(), C = window.crypto?.subtle;
  const ikili = s => Uint8Array.from(atob(s), h => h.charCodeAt(0)), metin = b => btoa(String.fromCharCode(...b));
  const kayit = () => { try { return JSON.parse(sessionStorage.getItem(AD)); } catch { return null; } };
  const acik = p => !!p && kayit()?.p === p, kilitle = () => { try { sessionStorage.removeItem(AD); } catch { } };

  /* 64 baytlık anahtarın ilk yarısı içeriği açar (AES-CBC), ikinci yarısı imzayı sınar (HMAC-SHA256) */
  const sina = async (a, imza, veri) => C.verify('HMAC', await C.importKey('raw', a.slice(32), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']), imza, veri);
  /* şifre yanlışsa null döner. Hesap bilerek ağırdır (kasa.js: tur); şifreyi deneyerek bulmayı yavaşlatır */
  async function anahtar(sifre) {
    const k = await C.importKey('raw', yazi.encode(sifre.normalize('NFC')), 'PBKDF2', false, ['deriveBits']);
    const a = new Uint8Array(await C.deriveBits({ name: 'PBKDF2', hash: 'SHA-512', salt: ikili(TU_KASA.tuz), iterations: TU_KASA.tur }, k, 512));
    return await sina(a, ikili(TU_KASA.sina), yazi.encode('tekrar-ussu-kasa')) ? a : null;
  }
  async function ac(sifre, p) { const a = await anahtar(sifre); if (a) sessionStorage.setItem(AD, JSON.stringify({ p, a: metin(a) })); return !!a; }
  /* yalnızca sınar, rehberleri açmaz: mola düğmesinin klavyesi bunu kullanır */
  const dogru = async sifre => !!await anahtar(sifre);
  /* veri: base64( iv 16 + imza 32 + şifreli metin ). Kilit kapalıysa ya da şifre bu arada değiştiyse null döner */
  async function icerik(veri, p) {
    if (!acik(p)) return null;
    const a = ikili(kayit().a), b = ikili(veri), iv = b.slice(0, 16), v = b.slice(48), iv_v = new Uint8Array(16 + v.length); iv_v.set(iv); iv_v.set(v, 16);
    if (!await sina(a, b.slice(16, 48), iv_v)) { kilitle(); return null; }
    return new TextDecoder().decode(await C.decrypt({ name: 'AES-CBC', iv }, await C.importKey('raw', a.slice(0, 32), 'AES-CBC', false, ['decrypt']), v));
  }

  const SIMGE = '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="11" y="28" width="42" height="28" rx="6" fill="currentColor" fill-opacity=".22"/><path d="M20 28v-8a12 12 0 0 1 24 0v8M32 39v6"/></svg>';
  /* şifre kutusu, ana ekranda ve rehber sayfasında aynıdır; şifre doğruysa acilinca() çağrılır */
  function kutu(e, p, acilinca) {
    e.innerHTML = `<form class="klt" autocomplete="off">${SIMGE}<div><b>Bu bölüm şifreyle açılır</b><p>Şifreyi bilmiyorsan bir büyüğüne sor.</p></div><label for="klts">Şifre</label><div class="gir"><input id="klts" type="text" inputmode="${TU_KASA.sayi ? 'numeric' : 'text'}" maxlength="64" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" aria-describedby="klth"><button class="btn s">Aç</button></div><p class="uy" id="klth" role="alert"></p></form>`;
    const f = e.firstChild, g = f.querySelector('input'), d = f.querySelector('button'), h = f.querySelector('.uy');
    /* kutu parola türünde değildir: tarayıcı "şifreyi kaydet" diye sorup aynı cihazdaki herkese açmasın. Yazılanı stil noktalar */
    if (!CSS.supports('-webkit-text-security', 'disc')) g.type = 'password';
    f.addEventListener('submit', async o => {
      o.preventDefault(); const s = g.value.trim(); if (d.disabled) return; if (!s) { h.textContent = 'Önce şifreyi yaz.'; return g.focus(); }
      d.disabled = true; d.textContent = 'Açılıyor…'; h.textContent = ''; let ok = false, n = 'Şifre yanlış, yeniden dene.';
      if (C) try { ok = await ac(s, p); } catch { n = 'Kilit açılamadı. Sayfayı yenileyip yeniden dene.'; } else n = 'Kilit yalnızca güvenli bağlantıda (https) açılır.';
      g.value = ''; d.disabled = false; d.textContent = 'Aç'; if (ok) return acilinca(); h.textContent = n; g.focus();
    });
    return g;
  }

  /* rehber sayfası: kilit açıksa içerik sayfanın yerine yazılır, değilse şifre sorulur */
  async function sayfa() {
    const kok = new URL('../../', location.href).href, oku = (k, y) => { try { return JSON.parse(localStorage.getItem(k)) ?? y; } catch { return y; } };
    const id = new URLSearchParams(location.search).get('p') || localStorage.getItem('tu:aktif'), p = oku('tu:profiller', []).find(x => x.id === id);
    if (!p) return location.replace(kok);
    /* içerik bu sayfa yüklenirken yazılırsa yerine geçmez, içine eklenir; o yüzden önce sayfanın bitmesi beklenir */
    const bitti = new Promise(o => document.readyState === 'loading' ? addEventListener('DOMContentLoaded', () => setTimeout(o)) : setTimeout(o)), veri = document.getElementById('kasa').textContent;
    const goster = async () => { let t = null; try { t = await icerik(veri, id); } catch { } if (t === null) return false; await bitti; document.open(); document.write(t); document.close(); return true; };
    if (await goster()) return;
    const stil = (u, sonra) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.onload = l.onerror = sonra; l.href = u; document.head.append(l); };
    stil('https://fonts.googleapis.com/css2?family=Lexend:wght@400;600;800&display=swap');
    stil(kok + 'app.css', () => {
      document.body.insertAdjacentHTML('afterbegin', `<header id="ust"><div class="ic"><a class="marka" href="${kok}"><img src="${kok}ikon/ikon-192.png" alt="">Tekrar Üssü</a></div></header><main id="ana"><div class="kapi"><h1>Proje rehberi</h1><div id="klt"></div><a class="geri" href="${kok}">Ana ekrana dön</a></div></main>`);
      kutu(document.getElementById('klt'), id, goster).focus();
    });
  }
  return { ac, acik, dogru, icerik, kilitle, kutu, sayfa };
})();
