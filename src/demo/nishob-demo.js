/**
 * DATA CONTOH (demo) untuk Nishob, disalin dari board 16-Nishob*. Dipakai dengan `?demo=<keadaan>#/nishob` (`&dari=zakat` mengganti tautan kembali).
 * Keadaan (prop `mulai` board): default, ubah-emas, ubah-perak, diubah. Bisa dihapus bersama src/demo/.
 */
(function (root) {
  'use strict';
  function get(mulai, dari) {
    var ch = mulai === 'diubah';
    return { pengaturan: ch ? { nisab_perak_gram: '600' } : {}, harga: { emas: 2380000, perak: 46600, kurs: 16420 }, dari: dari || 'alat',
      ui: { sheet: mulai === 'ubah-emas' ? 'emas' : (mulai === 'ubah-perak' ? 'perak' : null), val: mulai === 'ubah-perak' ? '595' : '85',
        notice: ch ? 'Nishob perak diubah dari 595 g menjadi 600 g. Perak Azlan (612 g) masih di atas nishob; haul dihitung ulang dengan angka baru.' : '', toast: ch ? 'Nishob perak disimpan' : '' } };
  }
  root.HF = root.HF || {};
  root.HF.nishobDemo = { get: get };
})(typeof globalThis !== 'undefined' ? globalThis : this);
