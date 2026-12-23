/* Bottom sheet (.hf-sheet) bisa ditutup dengan dua cara selain tombolnya:
   1. Geser ke bawah: dari mana saja di lembar, selama isi yang bisa digulir sudah di paling atas. Lewat seperempat tinggi atau cepat = tutup,
      kurang dari itu = kembali ke tempat. Penutupan memakai ketukan pada scrim, jadi aturan tiap layar (simpan draf, dan seterusnya) tetap jalan.
   2. Tombol Kembali di HP: tiap lembar yang terbuka mendorong satu entri riwayat; Kembali menutup lembar, bukan pindah layar.
      Bila lembar ditutup dengan cara lain, entri itu dibuang lagi (kecuali halaman sudah berpindah). */
(function (root) {
  'use strict';
  var doc = root.document, ras = false, aktif = false, didorong = false, abaikan = false, hash0 = '';
  var geser = null, LEMBAR = '.hf-sheet:not(.hf-keluar *)', LATAR = '.hf-scrim:not(.hf-keluar *)'; // .hf-keluar = yang sedang bergerak keluar (gerak.js), sudah dianggap tertutup

  function lembar() { var n = doc.querySelectorAll(LEMBAR); return n.length ? n[n.length - 1] : null; }
  /** Tutup lewat scrim; bila tidak ada, lewat tombol tutup di dalam lembar. */
  function tutup() {
    var s = doc.querySelectorAll(LATAR), sc = s.length ? s[s.length - 1] : null;
    if (sc) { sc.click(); return true; }
    var l = lembar(), b = l && l.querySelector('[data-act*="close"],[data-act*="tutup"],[data-act*="batal"]');
    if (b) { b.click(); return true; }
    return false;
  }

  /* ---- riwayat (tombol Kembali HP) ---- */
  function periksa() {
    ras = false;
    var ada = !!lembar();
    if (ada && !aktif) { aktif = true; hash0 = root.location.hash; try { root.history.pushState({ hfLembar: 1 }, '', root.location.href); didorong = true; } catch (e) { didorong = false; } }
    else if (!ada && aktif) {
      aktif = false;
      if (didorong && root.history.state && root.history.state.hfLembar && root.location.hash === hash0) { abaikan = true; root.history.back(); } // dibuang; popstate-nya diabaikan
      didorong = false;
    }
  }
  function jadwal() { if (!ras) { ras = true; root.requestAnimationFrame ? root.requestAnimationFrame(periksa) : setTimeout(periksa, 16); } }
  root.addEventListener('popstate', function () {
    if (abaikan) { abaikan = false; return; }
    if (aktif) { aktif = false; didorong = false; tutup(); } // Kembali ditekan saat lembar terbuka: tutup lembar saja
  });

  /* ---- geser ke bawah ---- */
  function penggulir(el, l) {
    for (var n = el; n && n !== l.parentNode; n = n.parentNode) {
      if (n.nodeType !== 1) continue;
      var cs = root.getComputedStyle(n);
      if (cs.scrollSnapType && cs.scrollSnapType !== 'none') return { snap: true }; // roda tanggal/jam: jangan ditangkap
      if (/(auto|scroll)/.test(cs.overflowY) && n.scrollHeight > n.clientHeight + 1) return { el: n };
      if (n === l) break;
    }
    return null;
  }
  function reset(l) { if (!l) return; l.style.transition = ''; l.style.transform = ''; var sc = doc.querySelector(LATAR); if (sc) { sc.style.transition = ''; sc.style.opacity = ''; } }
  doc.addEventListener('touchstart', function (e) {
    geser = null; if (e.touches.length !== 1) return;
    var l = e.target.closest && e.target.closest(LEMBAR); if (!l) return;
    if (e.target.closest('input,textarea,select,[contenteditable]')) return;
    var p = penggulir(e.target, l); if (p && (p.snap || p.el.scrollTop > 0)) return;
    var t = e.touches[0]; geser = { l: l, x: t.clientX, y: t.clientY, t: Date.now(), on: false, dy: 0 };
  }, { passive: true, capture: true });
  doc.addEventListener('touchmove', function (e) {
    var g = geser; if (!g) return;
    var t = e.touches[0], dy = t.clientY - g.y, dx = t.clientX - g.x;
    if (!g.on) { if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy)) { geser = null; return; } if (dy > 10 && dy > Math.abs(dx) * 1.3) { g.on = true; g.l.style.transition = 'none'; } else return; }
    g.dy = Math.max(0, dy); g.l.style.transform = 'translateY(' + g.dy + 'px)';
    var sc = doc.querySelector(LATAR); if (sc) { sc.style.animation = 'none'; sc.style.opacity = String(Math.max(0, 1 - g.dy / (g.l.offsetHeight || 400))); }
    if (e.cancelable) e.preventDefault();
  }, { passive: false, capture: true });
  function akhir() {
    var g = geser; geser = null; if (!g || !g.on) return;
    var h = g.l.offsetHeight || 400, v = g.dy / Math.max(1, Date.now() - g.t);
    if (g.dy > h * 0.25 || (v > 0.6 && g.dy > 40)) {
      g.l.style.transition = 'transform var(--gerak-cepat) ease-out'; g.l.style.transform = 'translateY(100%)';
      var sc = doc.querySelector(LATAR); if (sc) { sc.style.transition = 'opacity var(--gerak-cepat) ease-out'; sc.style.opacity = '0'; }
      setTimeout(function () { if (!tutup()) reset(g.l); }, 200);
    } else { g.l.style.transition = 'transform var(--gerak-cepat) var(--gerak-kurva)'; g.l.style.transform = ''; var s2 = doc.querySelector(LATAR); if (s2) { s2.style.transition = 'opacity var(--gerak-cepat) ease-out'; s2.style.opacity = ''; } setTimeout(function () { reset(g.l); var s3 = doc.querySelector(LATAR); if (s3) s3.style.animation = ''; }, 220); }
  }
  doc.addEventListener('touchend', akhir, { passive: true, capture: true });
  doc.addEventListener('touchcancel', akhir, { passive: true, capture: true });

  var app = doc.getElementById('app');
  if (app && root.MutationObserver) { new root.MutationObserver(jadwal).observe(app, { childList: true, subtree: true }); jadwal(); }
  root.HF = root.HF || {};
  root.HF.lembarGerak = { tutup: tutup, ada: function () { return !!lembar(); } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
