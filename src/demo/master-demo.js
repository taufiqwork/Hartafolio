/**
 * DATA CONTOH (demo) untuk Anggota dan Lokasi, disalin dari board 12-Anggota* dan 13-Lokasi*. Dipakai dengan `?demo=<keadaan>#/anggota` atau `#/lokasi`.
 * Keadaan (prop `mulai` board): default, tambah, ubah, hapus-ditolak, hapus-konfirmasi, tambah-selesai. Bisa dihapus bersama src/demo/.
 */
(function (root) {
  'use strict';
  // anggota: [nama, hubungan, n aset, ringkasan]; lokasi: [nama, jenis, n aset]
  var AG = [['Azlan', 'Diri sendiri', 8, 'Rp 141,7 jt'], ['Al Ghafiqi', 'Anak', 4, 'Rp 17,0 jt'], ['M. Yahya', 'Anak', 4, 'Rp 13,8 jt'], ['Yumna', 'Anak', 3, 'Rp 1,7 jt']];
  var LK = [['Brankas', 'Simpanan fisik', 2], ['Binance', 'Exchange crypto', 6], ['Bybit', 'Exchange crypto', 3], ['Pluang', 'Aplikasi investasi', 3]];
  function get(kind, mulai) {
    var ang = kind === 'anggota', baru = mulai === 'tambah-selesai' || mulai === 'hapus-konfirmasi', rows;
    var cfg = ang ? AG.concat(baru ? [['Hanif', 'Anak', 0, '']] : []) : LK.concat(baru ? [['Bank BRI', 'Bank atau deposito', 0]] : []);
    rows = cfg.map(function (x, i) {
      var rec = ang ? { anggota_id: 'PM-00' + (i + 1), nama: x[0], hubungan: x[1], is_pengelola: i === 0, aktif: true } : { lokasi_id: 'LK-00' + (i + 1), nama: x[0], jenis: x[1], aktif: true };
      return { id: ang ? rec.anggota_id : rec.lokasi_id, a: x[0], n: x[2], riwayat: x[2] > 0, rec: rec,
        sub: ang ? x[1] + ' · ' + (x[2] ? x[2] + ' aset · ' + x[3] : 'Belum ada aset') : x[1] + ' · ' + (x[2] ? x[2] + ' aset' : 'belum dipakai') };
    });
    var ui = {}, nama = ang ? 'Hanif' : 'Bank BRI';
    if (mulai === 'tambah') ui = { form: { mode: 'tambah', v: ang ? { nama: nama, rel: 'Anak' } : { nama: nama, jenis: 'Bank atau deposito' } } };
    else if (mulai === 'ubah') ui = { form: { mode: 'ubah', at: 0 } };
    else if (mulai === 'hapus-ditolak') ui = { hapus: 0 };
    else if (mulai === 'hapus-konfirmasi') ui = { hapus: 4 };
    else if (mulai === 'tambah-selesai') ui = { toast: nama + ' ditambahkan' };
    return { data: { kind: kind, rows: rows, pre: ang ? { nama: nama, rel: 'Anak' } : { nama: nama, jenis: 'Bank atau deposito' } }, ui: ui }; // pre: board mengisi form Tambah dengan contoh; aplikasi nyata mulai kosong
  }
  root.HF = root.HF || {};
  root.HF.masterDemo = { get: get };
})(typeof globalThis !== 'undefined' ? globalThis : this);
