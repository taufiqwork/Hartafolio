/* Gerak bersama: satu sumber untuk aplikasi dan board mockup (tools/gerak_papan.py menyalinnya ke tiap board; jangan diubah di board).
   Lama dan irama diambil dari token --gerak-* di tokens.css, jadi semua gerak seirama. Yang dikerjakan di sini hanya yang tidak bisa dengan CSS saja:
   1. Tutup: lembar, latar gelap, menu, dan toast yang dibuang dari layar bergerak keluar dulu (di lapisan .hf-keluar, tidak bisa diklik).
      Latar tidak berkedip bila satu lembar diganti lembar lain.
   2. Isi berubah sesudah klik atau pencarian: baris yang tetap ada bergeser ke tempat barunya, yang baru memudar masuk, tinggi kartu dan lembar mengalir.
   3. Pilihan bersegmen (.hf-toggle): kotak pilihannya bergeser ke pilihan baru.
   4. Pindah halaman: arah gerak (maju, mundur, sejajar) ditulis di <html data-arah>; geraknya di CSS (hfPageIn).
   Semua mati bila perangkat meminta gerak dikurangi. */
(function (root) {
  'use strict';
  var doc = root.document;
  if (!doc || doc.hfGerak || !root.MutationObserver || !root.Element || !root.Element.prototype.animate) return;
  doc.hfGerak = true;
  var LAYANG = '.hf-sheet,.hf-scrim,.hf-toast,.hf-select-menu', KOTAK = '.hf-card,.hf-sheet,.wx-panel',
    BARIS = '.hf-detail,.wx-brs,.wx-trx,.hf-ha,.hf-legend,.hf-milik,.hf-attn-item,.wx-kel,.wx-jad,.wx-kv,.wx-bagian-b,section>.label', GULIR = '.wx-db,.ct-main,.wx-main,main,.hf-sheet,[data-theme]';
  var SATU = 600, foto = null, gulir = new WeakMap(), tinggi = new WeakMap();

  function diam() { return !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function token(n, bawaan) { return root.getComputedStyle(doc.documentElement).getPropertyValue('--gerak-' + n).trim() || bawaan; }
  function lama(n, bawaan) { var v = token(n, ''); return v ? parseFloat(v) * (/[^m]s$/.test(v) ? 1000 : 1) : bawaan; }
  function opsi(tunda) { return { duration: lama('isi', 240), easing: token('kurva', 'cubic-bezier(.2,.8,.2,1)'), delay: tunda || 0, fill: 'backwards' }; }
  function tiap(sel, f) { Array.prototype.forEach.call(doc.querySelectorAll(sel), function (el) { if (!el.closest('.hf-keluar,[inert]')) f(el); }); }
  function teks(el) { return (el.textContent || '').replace(/\s+/g, ' ').trim(); }
  function wadah(el) { return (el.parentElement && el.parentElement.closest(GULIR)) || doc.body; }
  /** Letak di dalam wadah gulirnya, jadi menggulir atau lembar yang bertambah tinggi tidak dihitung sebagai pindah. */
  function letak(el) { var r = el.getBoundingClientRect(), g = wadah(el), b = g.getBoundingClientRect(); return { g: g, x: r.left - b.left, y: r.top - b.top + g.scrollTop, w: r.width, h: r.height, t: r.top }; }

  /* ---- 2 dan 3: potret sebelum, bandingkan sesudah ----
     Yang dibandingkan isinya (nama kartu, teks baris), bukan elemennya: layar yang menggambar ulang dan layar yang mengubah di tempat bergerak sama. */
  function jenisLembar(el) { return /wx-laci|wx-pop|wx-dlg|wx-cetak/.exec(el.className) || 'bawah'; }
  function kunciWadah(g) { return g.matches('.hf-sheet') ? 'lembar ' + jenisLembar(g) : g.nodeName + '.' + (g.getAttribute('aria-label') || g.className); }
  function kunciKotak(el, urut) { var k = el.matches('.hf-sheet') ? kunciWadah(el) : kunciWadah(wadah(el)) + '|' + (el.getAttribute('aria-label') || el.className); urut[k] = (urut[k] || 0) + 1; return k + '#' + urut[k]; }
  function potret(e) {
    foto = null; if (diam() || !e.target || !e.target.closest) return;
    var cari = e.type !== 'input' || e.target.type === 'search' || /^cari/i.test(e.target.id || '') || /^cari/i.test(e.target.placeholder || ''), urut = {};
    var f = { sasaran: e.target, cari: cari, kotak: new Map(), baris: new Map(), teks: new Map(), pilihan: new Map(), saat: Date.now() };
    tiap(KOTAK, function (el) { var k = kunciKotak(el, urut), p = letak(el); if (!p.h) return; p.tinggi = el.offsetHeight; f.kotak.set(k, p); });
    if (cari) {
      tiap(BARIS, function (el) { var p = letak(el), k = kunciWadah(p.g), t = teks(el), m = f.baris.get(k); if (!p.h) return; if (!m) f.baris.set(k, m = new Map()); if (!m.has(t)) m.set(t, []); m.get(t).push(p); });
      tiap(GULIR, function (el) { f.teks.set(kunciWadah(el), teks(el)); });
    }
    tiap('.hf-toggle', function (el) { var b = el.querySelector('[aria-pressed="true"]'); if (b) f.pilihan.set(el, { b: b, r: b.getBoundingClientRect() }); });
    foto = f;
  }
  function bergerak(el) { return el.getAnimations().some(function (a) { return a.animationName && a.playState !== 'finished'; }); } // sudah punya gerak masuk sendiri (CSS)
  function masuk(el, tunda) { if (!bergerak(el)) el.animate([{ opacity: 0, transform: 'translateY(6px)', offset: 0 }], opsi(tunda)); }
  function geserDari(el, x, y) { el.animate([{ transform: 'translate(' + x + 'px,' + y + 'px)', offset: 0 }], opsi()); }
  function saklar(f) {
    f.pilihan.forEach(function (p, el) {
      var b = el.isConnected && el.querySelector('[aria-pressed="true"]'); if (!b || b === p.b) return;
      var r = b.getBoundingClientRect();
      try { b.animate([{ left: p.r.left - r.left + 'px', right: r.right - p.r.right + 'px', offset: 0 }], Object.assign(opsi(), { pseudoElement: '::before' })); } catch (x) { /* peramban lama: pilihan langsung pindah */ }
    });
  }
  function isiBerubah(f, baru, berubah, ganti) {
    var segar = baru.filter(function (n) { return n !== ganti && !(ganti && n.contains(ganti)) && (n.matches(GULIR) || n.querySelector(GULIR)); }), tugas = [], pindah = new Map(), datang = new Set(), urutK = {}, urutB = new Map();
    function lewati(el) { return segar.some(function (n) { return n.contains(el); }); } // halaman atau lembar baru: sudah punya gerak masuk sendiri
    function diDatang(el) { for (var n = el; n; n = n.parentElement) if (datang.has(n)) return true; return false; }
    // 1) tinggi kartu dan lembar mengalir dari ukuran lama ke ukuran baru; ukur semua dulu, baru gerakkan
    tiap(KOTAK, function (el) {
      var a = tinggi.get(el); if (a) { a.cancel(); tinggi.delete(el); }
      var k = kunciKotak(el, urutK), p = f.kotak.get(k), atas = el.parentElement.closest(KOTAK), n = atas && pindah.get(atas) || { x: 0, y: 0 };
      if (lewati(el)) return;
      if (!p) { if (!diDatang(el) && !el.matches('.hf-sheet')) { datang.add(el); tugas.push(function () { masuk(el); }); } return; }
      var q = letak(el), y = p.y - q.y - n.y, x = Math.abs(p.w - q.w) < 1 ? p.x - q.x - n.x : 0, h = el.offsetHeight;
      if (h && Math.abs(h - p.tinggi) > 1 && Math.abs(q.w - p.w) < 1) tugas.push(function () {
        var c = root.getComputedStyle(el), b = c.boxSizing === 'border-box' ? 0 : ['paddingTop', 'paddingBottom', 'borderTopWidth', 'borderBottomWidth'].reduce(function (s, v) { return s + parseFloat(c[v]); }, 0);
        var g = el.animate([{ height: p.tinggi - b + 'px', overflow: 'hidden', alignContent: 'start' }, { height: h - b + 'px', overflow: 'hidden', alignContent: 'start' }], opsi());
        tinggi.set(el, g); g.onfinish = function () { if (tinggi.get(el) === g) tinggi.delete(el); };
      });
      if (el.matches('.hf-sheet')) return;
      if ((Math.abs(y) > 1 || Math.abs(x) > 1) && Math.abs(y) < SATU) { pindah.set(el, { x: x + n.x, y: y + n.y }); tugas.push(function () { geserDari(el, x, y); }); } else pindah.set(el, n);
    });
    // 2) baris: yang tetap ada bergeser, yang baru memudar masuk berurutan
    if (f.cari) tiap(BARIS, function (el) {
      if (lewati(el) || diDatang(el)) return;
      var q = letak(el), atas = el.parentElement.closest(KOTAK), n = atas && pindah.get(atas) || { x: 0, y: 0 }, m = f.baris.get(kunciWadah(q.g)), l = m && m.get(teks(el)), p = l && l.shift(), y = p && p.y - q.y - n.y;
      if (!q.h || q.t > root.innerHeight || q.t + q.h < 0) return;
      if (p && Math.abs(y) < SATU) { if (Math.abs(y) > 1) tugas.push(function () { geserDari(el, 0, y); }); return; }
      if (el.contains(f.sasaran)) return;
      var i = urutB.get(atas) || 0; urutB.set(atas, i + 1); datang.add(el);
      tugas.push(function () { masuk(el, Math.min(i, 6) * lama('urut', 60) / 2); });
    });
    // 3) teks lain yang berubah atau baru muncul
    function lain(el) {
      while (el.localName === 'sc-interp') el = el.parentElement; // pembungkus nilai di board
      if (!el.isConnected || el.closest('svg,.hf-chip,.hf-btn,.hf-toggle,.hf-nav,.hf-toast,.hf-select-menu,.hf-keluar,' + BARIS) || lewati(el) || diDatang(el)) return;
      if (el.matches(KOTAK) || el.querySelector(KOTAK + ',' + BARIS + ',.hf-btn,.hf-chip')) { Array.prototype.forEach.call(el.children, lain); return; }
      var polos = Array.prototype.some.call(el.childNodes, function (n) { return (n.nodeType === 3 || n.localName === 'sc-interp') && n.textContent.trim(); });
      if (!polos && el.children.length) { Array.prototype.forEach.call(el.children, lain); return; } // turun sampai potongan teks terkecil yang utuh
      var t = teks(el), lamaT = f.teks.get(kunciWadah(wadah(el))); if (!t || !el.offsetHeight || lamaT === undefined || lamaT.indexOf(t) >= 0 || el.contains(f.sasaran)) return;
      datang.add(el); tugas.push(function () { masuk(el); });
    }
    if (f.cari) baru.concat(berubah).forEach(lain);
    tugas.forEach(function (t) { t(); });
  }

  /* ---- 1: yang dibuang bergerak keluar dulu ---- */
  function keluar(daftar) {
    var app = doc.getElementById('app'), di = daftar[0].dari, bingkai = app && app.contains(di) ? app : di.closest('[data-theme]'); if (!bingkai) return;
    var b = bingkai.getBoundingClientRect(), skala = b.width / bingkai.offsetWidth || 1, lapis = doc.createElement('div'), sisa = daftar.length;
    lapis.className = bingkai.className + ' hf-keluar'; lapis.setAttribute('aria-hidden', 'true'); lapis.setAttribute('inert', '');
    lapis.style.cssText = 'display:block;padding:0;border:0;margin:0;background:none;max-width:none;' + (bingkai === app ? 'position:fixed;left:' + b.left + 'px;top:' + b.top + 'px;' : 'position:absolute;left:0;top:0;') + 'width:' + bingkai.offsetWidth + 'px;height:' + bingkai.offsetHeight + 'px';
    daftar.forEach(function (d) {
      var acuan = d.dari; while (acuan !== bingkai && root.getComputedStyle(acuan).position === 'static') acuan = acuan.parentElement;
      var r = acuan.getBoundingClientRect(), kotak = doc.createElement('div'), isi = d.el, kelas = d.kelas.slice(), x = d.dari;
      while (x && x !== bingkai) { kelas.push(x.className); x = x.parentElement; }
      kelas.forEach(function (k) { if (!k || typeof k !== 'string') return; var t = doc.createElement('div'); t.className = k; t.style.cssText = 'display:contents!important'; t.appendChild(isi); isi = t; }); // aturan CSS yang bergantung pada pembungkusnya tetap berlaku
      kotak.style.cssText = 'position:absolute;left:' + ((r.left - b.left) / skala + (acuan === bingkai ? 0 : acuan.clientLeft)) + 'px;top:' + ((r.top - b.top) / skala + (acuan === bingkai ? 0 : acuan.clientTop)) + 'px;width:' + acuan.clientWidth + 'px;height:' + acuan.clientHeight + 'px';
      d.el.classList.add('hf-pergi'); kotak.appendChild(isi); lapis.appendChild(kotak);
    });
    (bingkai === app ? doc.body : bingkai).appendChild(lapis);
    daftar.forEach(function (d) { [d.el].concat(Array.prototype.slice.call(d.el.querySelectorAll('*'))).forEach(function (n) { if (gulir.get(n)) n.scrollTop = gulir.get(n); }); });
    function buang() { if (lapis.parentNode) lapis.parentNode.removeChild(lapis); }
    lapis.addEventListener('animationend', function (e) { if (daftar.some(function (d) { return d.el === e.target; }) && --sisa <= 0) buang(); });
    setTimeout(buang, 1200);
  }

  function layang(n) { return n.matches(LAYANG) ? [n] : Array.prototype.filter.call(n.querySelectorAll(LAYANG), function (x) { return !x.parentElement.closest(LAYANG); }); }
  new root.MutationObserver(function (catatan) {
    var f = foto && Date.now() - foto.saat < 400 ? foto : null, buang = [], baru = [], berubah = [], latarBaru = [], lembarBaru = [], latarLama = false;
    if (diam()) { foto = null; return; }
    catatan = catatan.filter(function (m) { var t = m.target.nodeType === 1 ? m.target : m.target.parentElement; return t && !t.closest('.hf-keluar'); });
    catatan.forEach(function (m) {
      if (m.type === 'characterData') { if (m.target.isConnected && berubah.indexOf(m.target.parentElement) < 0) berubah.push(m.target.parentElement); return; }
      if (m.type !== 'childList') return;
      Array.prototype.forEach.call(m.removedNodes, function (n) { if (n.nodeType === 1 && !n.isConnected && m.target.isConnected && !n.matches('.hf-keluar,.hf-gulir-t,.hf-gulir-ukur')) layang(n).forEach(function (el) { if (el.matches('.hf-scrim')) latarLama = true; 
        var kelas = [], x = el.parentElement; while (x) { kelas.push(x.className); x = x.parentElement; } // pembungkus yang ikut terbuang; sisanya diambil dari tempat asalnya
        buang.push({ el: el, dari: m.target, kelas: kelas });
      }); });
      Array.prototype.forEach.call(m.addedNodes, function (n) {
        if (!n.isConnected || n.nodeType === 1 && n.matches('.hf-keluar,.hf-gulir-t,.hf-gulir-ukur')) return;
        if (n.nodeType === 3) { if (n.data.trim() && berubah.indexOf(n.parentElement) < 0) berubah.push(n.parentElement); return; }
        if (n.nodeType !== 1 || n.closest('svg')) return;
        baru.push(n); layang(n).forEach(function (el) { if (el.matches('.hf-scrim')) latarBaru.push(el); if (el.matches('.hf-sheet')) lembarBaru.push(el); });
      });
    });
    var lembarLama = buang.filter(function (d) { return d.el.matches('.hf-sheet'); })[0], ganti = lembarLama && lembarBaru.filter(function (n) { return String(jenisLembar(n)) === String(jenisLembar(lembarLama.el)); })[0]; // lembar diganti lembar sejenis: ukurannya mengalir, isinya memudar
    if (ganti) { ganti.getAnimations().forEach(function (a) { a.finish(); }); buang.splice(buang.indexOf(lembarLama), 1); }
    if (latarBaru.length && latarLama) latarBaru.forEach(function (n) { n.getAnimations().forEach(function (a) { a.finish(); }); }); // latar tetap, tidak berkedip
    buang = buang.filter(function (d) {
      if (d.el.matches('.wx-scrim-bening') || d.el.style.transform || d.el.style.opacity === '0' || d.el.style.display === 'none') return false; // tidak terlihat, atau sudah digeser keluar dengan jari
      return !(d.el.matches('.hf-scrim') && latarBaru.length);
    });
    if (buang.length) keluar(buang);
    if (!f || !catatan.length) return;
    foto = null; saklar(f);
    isiBerubah(f, baru.filter(function (n) { return n.isConnected && !baru.some(function (l) { return l !== n && l.contains(n); }); }), berubah, ganti);
  }).observe(doc.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['aria-pressed', 'aria-label'] });

  /* ---- 4: arah pindah halaman ----
     Tautan di menu = sejajar, tautan dengan panah kiri = mundur, tautan lain = maju. Tanpa klik tautan (tombol kembali HP, sesudah menyimpan): ke tab = mundur, ke layar lain = maju.
     Di board tiap halaman satu berkas, jadi arahnya dititipkan ke halaman berikutnya. */
  var akar = doc.documentElement, saatArah = 0, hapusArah;
  function arah(a, tahan) { saatArah = Date.now(); akar.setAttribute('data-arah', a); clearTimeout(hapusArah); hapusArah = setTimeout(function () { akar.removeAttribute('data-arah'); }, tahan || 700); }
  doc.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href]'); if (!a || a.target === '_blank') return;
    var k = a.closest('nav') ? 'sejajar' : a.matches('[data-back]') || a.querySelector('path[d^="m15 18"]') ? 'mundur' : 'maju';
    arah(k); if (/\.dc\.html/.test(a.getAttribute('href'))) try { root.sessionStorage.setItem('hfArah', k + '|' + Date.now()); } catch (x) { /* penyimpanan ditolak: halaman berikutnya naik sedikit seperti biasa */ }
  }, true);
  root.addEventListener('hashchange', function () { if (Date.now() - saatArah > 700) arah(/^#?\/?(beranda|aset|riwayat|alat)?$/.test(root.location.hash) ? 'mundur' : 'maju'); });
  try { var titip = (root.sessionStorage.getItem('hfArah') || '').split('|'); root.sessionStorage.removeItem('hfArah'); if (titip[1] && Date.now() - titip[1] < 8000) arah(titip[0], 2000); } catch (x) { /* sama */ }

  ['click', 'input', 'change'].forEach(function (n) { doc.addEventListener(n, potret, true); });
  doc.addEventListener('scroll', function (e) { if (e.target && e.target.nodeType === 1) gulir.set(e.target, e.target.scrollTop); }, true);
})(typeof globalThis !== 'undefined' ? globalThis : this);
