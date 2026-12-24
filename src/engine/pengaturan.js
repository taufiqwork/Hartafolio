/**
 * Pengaturan perhitungan (Alat › Nishob, Mata uang, Pasang di layar HP; board 16-Nishob*, 09-Lainnya-2a/2c): nilai, teks lembar, pemeriksaan isian.
 * Kunci di tab Pengaturan: nisab_emas_gram, nisab_perak_gram, mata_uang_kedua. Salinan teks persis dari board.
 */
(function (root) {
  'use strict';
  var STANDAR = { emas: 85, perak: 595 };
  var KEY = { emas: 'nisab_emas_gram', perak: 'nisab_perak_gram' };
  var MU = [['USD', 'USD · Dolar AS'], ['SGD', 'SGD · Dolar Singapura'], ['EUR', 'EUR · Euro'], ['GBP', 'GBP · Poundsterling'], ['JPY', 'JPY · Yen Jepang'], ['', 'Tanpa mata uang kedua']];

  function gram(n) { return String(n).replace('.', ',') + ' g'; }
  /** "600", "85,5" atau "85.5" menjadi angka; selain itu atau di luar 1 sampai 100.000 = null. */
  function parseGram(t) {
    var s = String(t == null ? '' : t).trim().replace(/\s/g, '');
    if (!/^\d+([.,]\d{1,3})?$/.test(s)) return null;
    var n = parseFloat(s.replace(',', '.'));
    return n >= 1 && n <= 100000 ? n : null;
  }
  function nilai(P, logam) { var n = parseFloat(String((P || {})[KEY[logam]] || '').replace(',', '.')); return n > 0 ? n : STANDAR[logam]; }

  /** Baris layar Nishob: { logam, a, sub, eq, b, bcls, ubah }. harga = { emas, perak (Rp per gram), kurs }; eq = nilai nishob hari ini, kosong tanpa harga. */
  function rows(P, harga) {
    var F = root.HF.format, h = harga || {};
    return ['emas', 'perak'].map(function (l) {
      var v = nilai(P, l), ubah = v !== STANDAR[l];
      return { logam: l, a: 'Nishob ' + l, sub: 'Standar ' + gram(STANDAR[l]) + (ubah ? ' · diubah' : ''), eq: h[l] > 0 ? 'Setara ' + [F.rupiahShort(v * h[l]), F.dolar(v * h[l], h.kurs)].filter(Boolean).join(' · ') : '', b: gram(v), bcls: ubah ? 'hf-badge hf-badge-gold' : 'hf-share', ubah: ubah };
    });
  }
  /** Lembar ubah nishob (board 16-Nishob-2a, 2b). cur = isi kolom. */
  function nishobSheet(logam, cur) {
    var L = 'Nishob ' + logam;
    return { id: 'nishob-' + logam, title: L, desc: 'Ubah hanya bila lembaga zakat yang Anda ikuti memakai angka lain.',
      fields: [{ l: L + ' (gram)', v: cur, hint: 'Standar: ' + STANDAR[logam] + ' g', key: 'v' }],
      lines: ['Haul yang sedang berjalan dihitung ulang dengan nishob baru.', 'Bila saldo anggota turun di bawah nishob, hitungan haul diulang dari awal.'],
      primary: 'Simpan nishob', secondary: 'Kembalikan ke standar' };
  }
  /** Catatan emas di atas daftar setelah nishob diubah (board 16-Nishob-2c). */
  function notice(logam, dari, ke) { return 'Nishob ' + logam + ' diubah dari ' + gram(dari) + ' menjadi ' + gram(ke) + '. Haul yang sedang berjalan dihitung ulang dengan angka baru.'; }

  function muKedua(P) { var v = (P || {}).mata_uang_kedua; return v === undefined || v === null ? 'USD' : String(v); }
  function muLabel(P) { var k = muKedua(P); return 'IDR' + (k ? ' / ' + k : ''); }
  function muSheet(cur) {
    return { id: 'mata-uang', title: 'Mata uang', desc: 'Mata uang utama dipakai untuk semua total. Mata uang kedua muncul pada tombol "Tampilkan dalam USD".',
      fields: [{ l: 'Mata uang utama', v: 'IDR · Rupiah', ro: true, hint: 'Mengganti mata uang utama menghitung ulang semua nilai bulanan.' }],
      optLabel: 'Mata uang kedua', opts: MU.map(function (m) { return m[1]; }), opt: Math.max(0, MU.map(function (m) { return m[0]; }).indexOf(cur)), primary: 'Simpan' };
  }
  function pwaSheet() {
    return { id: 'pwa', title: 'Pasang di layar HP', desc: 'Buka Hartafolio langsung dari layar utama, tanpa mengetik alamat.',
      lines: [['iPhone (Safari)', 'Buka alamat Hartafolio di Safari, ketuk Bagikan di bilah bawah, gulir, lalu pilih "Tambahkan ke Layar Utama".'],
        ['Android (Chrome)', 'Buka alamat Hartafolio di Chrome, ketuk menu ⋮ di pojok kanan atas, lalu pilih "Instal aplikasi".'], ['Data Anda', 'Tetap di Google Sheet Anda. Memasang tidak mengubah apa pun.']], primary: 'Mengerti' };
  }

  var api = { STANDAR: STANDAR, KEY: KEY, MU: MU, gram: gram, parseGram: parseGram, nilai: nilai, rows: rows, nishobSheet: nishobSheet, notice: notice, muKedua: muKedua, muLabel: muLabel, muSheet: muSheet, pwaSheet: pwaSheet };
  root.HF = root.HF || {};
  root.HF.pengaturan = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
