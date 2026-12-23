/* Satu baris pilihan aset, dipakai Catat › Tambah aset, Harga aset › Tambah aset, dan pilihan saldo awal di tab Aset (board 05.aj dan 04.z): kode, nama lengkap,
   jenis dan sumber harga, lalu pill bila ada. k = { n, nm, f, c, w: token tiruan, h: "Tersembunyi" }. Hanya HTML; klik ditangani layarnya. */
(function (root) {
  'use strict';
  var esc = root.HF.setupForm.esc;
  var ALERT = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"></path><path d="M12 9v4"></path><path d="M12 17h.01"></path></svg>';
  function baris(k, act, v) {
    var nm = root.HF.asetInfo.beda(k.nm, k.n);
    return '<button type="button" class="ct-sr" data-act="' + act + '" data-v="' + esc(v) + '"><span class="ct-sr-t"><span class="ct-sr-n">' + esc(k.n) + '</span>' + (nm ? '<span class="ct-sr-nm">' + esc(nm) + '</span>' : '') + (k.f ? '<span class="caption ct-m">' + esc(k.f) + '</span>' : '') +
      (k.w || k.h ? '<span class="ct-sr-p">' + (k.w ? '<span class="hf-badge hf-badge-gold hf-badge-warn">' + ALERT + esc(k.w) + '</span>' : '') + (k.h ? '<span class="hf-badge">' + esc(k.h) + '</span>' : '') + '</span>' : '') +
      '</span><span class="hf-badge">' + esc(k.c) + '</span></button>';
  }
  root.HF.asetBaris = baris;
})(typeof globalThis !== 'undefined' ? globalThis : this);
