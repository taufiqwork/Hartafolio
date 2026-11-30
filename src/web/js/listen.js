/**
 * Pendengar klik/ketik milik layar yang sedang tampil. Semua layar menggambar ke satu elemen (#app) yang tidak pernah diganti,
 * jadi pendengar yang dipasang layar lama ikut hidup dan menjalankan data lamanya (Simpan di Catat menyimpan ulang transaksi
 * sebelumnya). Layar memasang pendengar lewat `on`; `reset` dipanggil app.js sebelum layar berikutnya digambar.
 */
(function (root) {
  'use strict';
  var PROP = ['onclick', 'oninput', 'onkeydown', 'onchange', 'onfocusout'];

  /** Pasang pendengar dan catat supaya bisa dilepas oleh reset. */
  function on(el, type, fn) {
    el.addEventListener(type, fn);
    (el.__hfOff = el.__hfOff || []).push(function () { el.removeEventListener(type, fn); });
  }

  /* Pemilik #app: tiap layar mengambil tanda baru saat dipasang (own) dan memeriksanya (mine) sebelum menggambar dari timer atau
     jawaban server. reset menghapus tanda, jadi timer toast layar lama tidak menimpa layar baru (Catat saldo awal hilang setelah 4 detik). */
  var seq = 0;
  function own(el) { el.__hfOwner = ++seq; return seq; }
  function mine(el, tok) { return !!el && !!tok && el.__hfOwner === tok; }

  /** Lepas semua pendengar yang dipasang lewat `on`, dan kosongkan handler berbentuk properti (layar Setup dan Riwayat). */
  function reset(el) {
    (el.__hfOff || []).forEach(function (off) { off(); });
    el.__hfOff = [];
    el.__hfOwner = 0;
    PROP.forEach(function (p) { el[p] = null; });
  }

  var api = { on: on, reset: reset, own: own, mine: mine };
  root.HF = root.HF || {};
  root.HF.listen = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
