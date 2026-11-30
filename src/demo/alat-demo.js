/**
 * DATA CONTOH (demo) untuk Alat, disalin dari board 09-Lainnya. Dipakai dengan `?demo=default#/alat`.
 * Bisa dihapus bersama src/demo/ (lihat catatan di demo.js).
 */
(function (root) {
  'use strict';
  function get() {
    return { groups: root.HF.alat.groups({ hargaLive: true, piutang: 4, perluHarga: 1, anggota: 4, lokasi: 4, nishob: '85 / 595 g', pengingat: true, versi: 4 }) };
  }
  root.HF = root.HF || {};
  root.HF.alatDemo = { get: get };
})(typeof globalThis !== 'undefined' ? globalThis : this);
