/* Umpan balik saat menunggu server (Apps Script + Google Sheet butuh 1 sampai beberapa detik per panggilan, itu bawaan platformnya).
   1. Tombol atau tautan yang memicu panggilan tampil "sibuk" (redup + putaran kecil) sampai jawaban datang.
   2. Ketukan ulang pada tombol yang sama selama menunggu ditelan, jadi tidak ada transaksi ganda atau panggilan berlipat.
   3. Garis tipis di tepi atas layar muncul bila menunggu lebih dari 0,2 detik, paling lama 30 detik (lalu dilepas walau belum dijawab).
   Dipasang oleh HF.api.call (bungkus). Tombol yang digambar ulang saat menunggu ditandai lagi lewat MutationObserver. */
(function (root) {
  'use strict';
  var MAKS = 30, doc = root.document, pending = {}, total = 0, last = { key: null, t: 0 }, barT = null, bar = null, obs = null, ras = false;

  function kunci(el) {
    var t = el && el.closest && el.closest('[data-act],a[href],button'); if (!t) return null;
    return (t.getAttribute('data-act') || '') + '|' + (t.getAttribute('data-v') || t.getAttribute('data-i') || t.getAttribute('data-mode') || t.getAttribute('data-key') || '') + '|' + (t.getAttribute('href') || '');
  }
  function tandai() {
    ras = false;
    var ada = Object.keys(pending).filter(function (k) { return pending[k] > 0; });
    Array.prototype.forEach.call(doc.querySelectorAll('[aria-busy="true"]'), function (n) { var k = kunci(n); if (ada.indexOf(k) < 0) n.removeAttribute('aria-busy'); });
    if (!ada.length) return;
    Array.prototype.forEach.call(doc.querySelectorAll('[data-act],a[href],button'), function (n) { if (ada.indexOf(kunci(n)) >= 0 && n.getAttribute('aria-busy') !== 'true') n.setAttribute('aria-busy', 'true'); });
  }
  function jadwal() { if (!ras) { ras = true; root.requestAnimationFrame ? root.requestAnimationFrame(tandai) : setTimeout(tandai, 16); } }
  function garis(on) {
    if (on) {
      if (barT || (bar && bar.parentNode)) return;
      barT = setTimeout(function () { barT = null; if (!bar) { bar = doc.createElement('div'); bar.className = 'hf-tunggu'; bar.setAttribute('role', 'progressbar'); bar.setAttribute('aria-label', 'Memproses'); bar.innerHTML = '<span></span>'; } if (total > 0) doc.body.appendChild(bar); }, 200);
    } else { clearTimeout(barT); barT = null; if (bar && bar.parentNode) bar.parentNode.removeChild(bar); }
  }
  /** Bungkus janji panggilan server; kunci = tombol yang baru diketuk (dalam 0,6 detik terakhir). */
  function bungkus(p) {
    var k = last.key && Date.now() - last.t < 600 ? last.key : null, sudah = false;
    total++; garis(true); if (k) { pending[k] = (pending[k] || 0) + 1; tandai(); }
    var beres = function () { if (sudah) return; sudah = true; clearTimeout(lepas); total--; if (!total) garis(false); if (k) { pending[k]--; tandai(); } };
    // Panggilan menulis tidak punya batas waktu (api.js), jadi setelah 30 detik garis dan tanda sibuk dilepas saja: garis tidak bergerak selamanya.
    var lepas = setTimeout(beres, MAKS * 1000);
    p.then(beres, beres);
    return p;
  }
  if (doc) {
    doc.addEventListener('click', function (e) {
      var k = kunci(e.target);
      if (k && pending[k] > 0) { e.preventDefault(); e.stopImmediatePropagation(); return; } // sudah diketuk, masih menunggu
      last = { key: k, t: Date.now() };
    }, true);
    var app = doc.getElementById('app');
    if (app && root.MutationObserver) { obs = new root.MutationObserver(function () { if (total) jadwal(); }); obs.observe(app, { childList: true, subtree: true }); }
  }
  root.HF = root.HF || {};
  root.HF.sibuk = { bungkus: bungkus, jumlah: function () { return total; } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
