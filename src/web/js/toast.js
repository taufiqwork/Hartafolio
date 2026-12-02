/* Pemberitahuan (.hf-toast) yang sering tidak hilang: tiap toast kini hilang sendiri (6 detik, 12 detik bila ada tombol aksi) dan punya
   tombol silang untuk menutup manual. Satu tempat untuk semua layar: toast disembunyikan di DOM, jadi layar yang menggambar ulang toast
   dengan teks sama tidak memunculkannya lagi; begitu toast itu hilang dari layar, tandanya dilupakan dan toast berikutnya normal.
   Tombol silang tidak dipasang di mode bingkai board (alat piksel): board belum memilikinya (menunggu pembaruan mockup). */
(function (root) {
  'use strict';
  var doc = root.document, tutup = {}, lihat = {}, obs = null;
  var X = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>';
  function kunci(el) { return String(el.textContent || '').replace(/\s+/g, ' ').trim(); }
  function pasang() { if (obs && doc.body) { obs.observe(doc.body, { childList: true, subtree: true, characterData: true }); obs.observe(doc.documentElement, { attributes: true, attributeFilter: ['class'] }); } }
  function proses() {
    var ada = {}, polos = doc.documentElement.classList.contains('bingkai');
    Array.prototype.forEach.call(doc.querySelectorAll('.hf-toast'), function (el) {
      var k = kunci(el); if (!k) return; ada[k] = 1;
      if (tutup[k]) { if (el.style.display !== 'none') el.style.display = 'none'; return; }
      if (!lihat[k]) { lihat[k] = 1; var aksi = !!el.querySelector('a,button'); setTimeout(function () { tutup[k] = true; proses2(); }, aksi ? 12000 : 6000); }
      if (polos) { var x0 = el.querySelector('.hf-toast-x'); if (x0) x0.parentNode.removeChild(x0); }
      if (!polos && !el.querySelector('.hf-toast-x')) { var b = doc.createElement('button'); b.type = 'button'; b.className = 'hf-toast-x'; b.setAttribute('aria-label', 'Tutup pemberitahuan'); b.innerHTML = X; el.appendChild(b); }
    });
    Object.keys(lihat).forEach(function (k) { if (!ada[k]) { delete lihat[k]; delete tutup[k]; } });
  }
  function proses2() { if (obs) obs.disconnect(); proses(); pasang(); }
  if (doc && root.MutationObserver) {
    obs = new root.MutationObserver(function () { proses2(); });
    doc.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.hf-toast-x'); if (!b) return;
      e.preventDefault(); e.stopPropagation(); var t = b.closest('.hf-toast'); if (t) { tutup[kunci(t)] = true; proses2(); }
    }, true);
    if (doc.body) { pasang(); proses2(); } else doc.addEventListener('DOMContentLoaded', function () { pasang(); proses2(); });
  }
  root.HF = root.HF || {};
  root.HF.toast = { proses: proses2 };
})(typeof globalThis !== 'undefined' ? globalThis : this);
