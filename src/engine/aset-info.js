/**
 * Nama lengkap dan sumber harga sebuah aset, untuk baris daftar aset (Catat dan Harga aset › Tambah aset) dan lembar Ubah. Murni.
 * Tiga baris yang sama di semua tempat (disetujui Ticon 22 Des 2026, board 05.aj, 04.z, 04.aa):
 *   kode (SLV) · nama lengkap (iShares Silver Trust) · jenis dan sumber harga (ETF BlackRock · bursa AS · harga Yahoo Finance).
 * Berkas ini harus dimuat sebelum populer.js (abjadnya lebih awal di Apps Script).
 */
(function (root) {
  'use strict';
  var SUMBER = { coingecko: 'harga CoinGecko', saham: 'harga Yahoo Finance', logam: 'harga Gold-API', kurs: 'kurs ExchangeRate-API', reksa: 'harga Cermati Invest', manual: 'harga manual' };
  /** Penerbit ETF logam yang dikenal (HF.catalog.ETF, dibaca saat dipakai karena katalog dimuat sesudah berkas ini), atau ''. */
  function penerbit(o) { var E = root.HF && root.HF.catalog && root.HF.catalog.ETF, e = E && E[String(o.kode).replace(/\.JK$/, '') + (o.idx ? '.JK' : '')]; return e ? e[4] : ''; }
  /** Token kripto yang meniru saham atau ETF. */
  var TOKEN_SAHAM = /tokeni[sz]ed|xstock|\bastock\b|\brstock\b|robinhood token|dinari|backed[- ]finance/i;

  /** Nama dari sumber harga dirapikan: "iShares Silver Trust (Ondo Tokenized Stock)" dan "… • Robinhood Token" menjadi "iShares Silver Trust · …". */
  function rapi(n) {
    return String(n || '').replace(/\s*•\s*/g, ' · ').replace(/\s*\(([^()]*tokeni[sz]ed[^()]*)\)\s*$/i, ' · $1').replace(/([^·\s])\s+([xra]Stock)$/i, '$1 · $2').replace(/\s+/g, ' ').trim();
  }

  /** Baris ketiga. o = { tipe: coingecko|saham|logam|kurs|tetap|reksa|manual, kelas, kode, idx (bursa Indonesia), etf, tiruan, manual }. */
  function sumber(o) {
    var s = SUMBER[o.manual ? 'manual' : o.tipe] || SUMBER.manual;
    if (o.tipe === 'coingecko') return (o.kelas === 'Emas' ? 'Token emas' : o.kelas === 'Perak' ? 'Token perak' : o.tiruan ? 'Token crypto' : 'Crypto') + ' · ' + s;
    if (o.tipe === 'saham') return (penerbit(o) ? 'ETF ' + penerbit(o) : o.etf ? 'ETF' : 'Saham') + ' · ' + (o.idx ? 'BEI' : 'bursa AS') + ' · ' + s;
    if (o.tipe === 'logam') return 'Logam fisik · ' + s;
    if (o.tipe === 'tetap') return 'Mata uang · selalu 1 Rupiah';
    return (o.kelas || 'Aset') + ' · ' + s;
  }

  /**
   * Baris Aset (Sheet) → { nm, f, fM, fA }: nama lengkap, baris sumber harga sekarang, baris sumber bila memakai harga manual, dan bila memakai harga otomatis.
   * nm kosong bila sama dengan nama yang sudah tampil. Nama yang pernah tertimpa kodenya dicari lagi dari daftar tetap (HF.populer.namaTetap).
   */
  function dariAset(a, label) {
    var nama = rapi(a.nama), P = root.HF && root.HF.populer, fisik = a.bentuk === 'Fisik', kunci = a.kunci_manual === true || /^true$/i.test(a.kunci_manual || '');
    if (nama === rapi(a.simbol) && P && a.sumber_harga !== 'manual') nama = P.namaTetap(P.kunci(a)) || nama;
    var o = { tipe: a.sumber_harga, kelas: a.kelas, kode: a.kode_sumber, idx: a.mata_uang_harga === 'IDR', etf: /\bETF\b/i.test(nama), tiruan: TOKEN_SAHAM.test(nama + ' ' + a.kode_sumber) };
    return { nm: fisik || beda(nama, label) === '' ? '' : nama, f: sumber(Object.assign({ manual: kunci }, o)), fM: sumber(Object.assign({ manual: true }, o)), fA: sumber(o) };
  }
  /** Nama lengkap yang ditampilkan: kosong bila sama dengan baris pertama (BNB · BNB). */
  function beda(nm, n) { return String(nm || '').trim().toLowerCase() === String(n || '').trim().toLowerCase() ? '' : nm; }

  var api = { rapi: rapi, sumber: sumber, dariAset: dariAset, beda: beda, TOKEN_SAHAM: TOKEN_SAHAM };
  root.HF = root.HF || {};
  root.HF.asetInfo = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
