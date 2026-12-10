/**
 * DATA CONTOH (demo) untuk Harga terkini, disalin dari board 11-Harga. Dipakai dengan `?demo=<keadaan>#/harga`.
 * Bisa dihapus bersama src/demo/ (lihat catatan di demo.js). Keadaan (prop `mulai` board): default, crypto, dimiliki, offline;
 * `dari` = beranda atau zakat mengganti tautan kembali (board 11-Harga-2d, 2e). Bentuk baris sama dengan HF.hargaTerkini.fromState.
 */
(function (root) {
  'use strict';
  // nama, keterangan, harga, perubahan 24 jam (%), kelompok, dimiliki, titik garis (1 sampai 9, kecil = tinggi)
  var D = [
    ['Bitcoin', 'BTC', 'Rp 1.482.300.000', 1.8, 'Crypto', true, [9, 8, 10, 7, 8, 5, 6, 3]],
    ['Ethereum', 'ETH', 'Rp 52.140.000', -0.6, 'Crypto', false, [4, 5, 4, 6, 5, 7, 8, 9]],
    ['PAX Gold', 'PAXG · per oz', 'Rp 74.350.000', 0.4, 'Emas & perak', true, [8, 8, 7, 8, 7, 6, 6, 5]],
    ['Tether', 'USDT', 'Rp 16.420', 0, 'Crypto', true, [6, 6, 6, 6, 6, 6, 6, 6]],
    ['Emas', 'per gram', 'Rp 2.380.000', 0.3, 'Emas & perak', true, [9, 9, 8, 8, 7, 7, 6, 6]],
    ['Perak', 'per gram', 'Rp 46.600', -0.2, 'Emas & perak', true, [5, 6, 6, 5, 7, 7, 8, 8]],
    ['BBRI', 'Bank BRI', 'Rp 4.120', 1.2, 'Saham', false, [9, 8, 9, 7, 6, 6, 4, 3]],
    ['GFI', 'per lot', 'Rp 70.000', -1.1, 'Saham', true, [3, 4, 4, 5, 6, 7, 7, 9]],
    ['USD', 'Dolar AS', 'Rp 16.420', 0.1, 'Kurs', true, [7, 7, 6, 7, 6, 6, 5, 5]]
  ];
  function get(mulai, dari) {
    var H = root.HF.hargaTerkini, off = mulai === 'offline';
    var rows = D.map(function (d) { var c = H.chText(d[3]); var rp = +d[2].replace(/[^0-9]/g, ''); return { id: d[0], n: d[0], s: d[1], p: d[2], u: d[0] === 'USD' ? '' : H.dolar({}, rp, 16420), ch: c.t, k: c.k, pts: d[6], own: d[5], grp: d[4] }; });
    return { data: { rows: rows, live: !off, jam: off ? '14.10' : '14.32.08', sejak: '14.10', chips: H.CHIPS, kosong: false },
      ui: { grp: mulai === 'crypto' ? 'Crypto' : 'Semua', own: mulai === 'dimiliki' }, dari: dari || 'alat' };
  }
  root.HF = root.HF || {};
  root.HF.hargaDemo = { get: get };
})(typeof globalThis !== 'undefined' ? globalThis : this);
