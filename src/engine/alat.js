/**
 * Alat (tab, board 09-Lainnya): kartu Laporan dan Zakat mal, lalu baris menurut kelompok dengan lencana ringkas.
 * Baris yang layarnya belum dibangun ditandai `href: null` (tampil sama, tidak bisa diketuk) sampai layarnya ada.
 * Bentuk sama untuk data contoh (src/demo/alat-demo.js) dan data nyata (fromState).
 */
(function (root) {
  'use strict';
  var BAD = { brand: 'hf-badge hf-badge-brand', loss: 'hf-badge hf-badge-loss', share: 'hf-share' };

  /** Baris: { a, b, bcls, href }. href: tautan hash bila layarnya ada, null bila belum. */
  function groups(o) {
    return [
      { t: 'Pasar', rows: [{ a: 'Harga terkini', b: o.hargaLive ? 'Live' : 'Tertunda', bcls: o.hargaLive ? BAD.brand : BAD.loss, href: '#/harga' }] },
      { t: 'Catatan', rows: [{ a: 'Piutang', b: o.piutang + ' aktif', bcls: BAD.share, href: '#/piutang' }] },
      { t: 'Data', rows: [
        { a: 'Kelola aset', b: o.perluHarga ? o.perluHarga + ' perlu harga' : '', bcls: o.perluHarga ? BAD.loss : BAD.share, href: '#/kelola' },
        { a: 'Anggota', b: String(o.anggota), bcls: BAD.share, href: '#/anggota' }, { a: 'Lokasi', b: String(o.lokasi), bcls: BAD.share, href: '#/lokasi' }] },
      { t: 'Perhitungan', rows: [
        { a: 'Mata uang utama / kedua', b: o.mataUang || 'IDR / USD', bcls: BAD.share, href: null, sheet: 'mata-uang' },
        { a: 'Nishob emas / perak', b: o.nishob, bcls: BAD.share, href: '#/nishob' },
        { a: 'Pengingat zakat', b: o.pengingat ? 'Aktif' : 'Mati', bcls: o.pengingat ? BAD.brand : BAD.share, href: '#/pengingat' }] },
      { t: 'Data & akun', rows: [
        { a: 'Import / Export', b: '', bcls: BAD.share, href: '#/impor' },
        { a: 'Google Sheet', b: 'Terhubung', bcls: BAD.brand, href: '#/gsheet' },
        { a: 'Pasang di layar HP', b: '', bcls: BAD.share, href: null, sheet: 'pwa' },
        { a: 'Pembaruan aplikasi', b: o.baru ? 'Versi ' + o.baru + ' tersedia' : (o.versi ? 'Versi ' + o.versi : ''), bcls: o.baru ? BAD.brand : BAD.share, href: '#/pembaruan' }] }
    ];
  }

  /** v = { versi: versi pustaka terpasang, baru: versi lebih baru yang sudah diketahui (0 = belum ada) }. */
  function fromState(s, v) {
    v = v || {};
    var K = root.HF.kelola, H = root.HF.hargaTerkini, P = s.pengaturan || {};
    var aktif = function (x) { return x.aktif !== false; };
    var perlu = K.fromState(s).A.filter(function (r) { return r.perlu; }).length;
    var live = H.fromState(s, {}).live;
    return { groups: groups({ hargaLive: live, piutang: (s.piutang || []).filter(function (p) { return (p.status || 'aktif') === 'aktif'; }).length, perluHarga: perlu,
      anggota: (s.anggota || []).filter(aktif).length, lokasi: (s.lokasi || []).filter(aktif).length,
      nishob: root.HF.pengaturan.nilai(P, 'emas') + ' / ' + root.HF.pengaturan.nilai(P, 'perak') + ' g', mataUang: root.HF.pengaturan.muLabel(P), pengingat: P.pengingat_zakat !== 'tidak' && P.pengingat_zakat !== '00000', versi: v.versi || 0, baru: v.baru || 0 }) };
  }

  var api = { fromState: fromState, groups: groups };
  root.HF = root.HF || {};
  root.HF.alat = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
