/**
 * DATA CONTOH (demo) untuk Aset, disalin dari board 03.a sampai 03.h. Dipakai dengan `?demo=<keadaan>#/aset`.
 * Bisa dihapus bersama src/demo/ (lihat catatan di demo.js). Keadaan: default, satu, lokasi, kosong, tersimpan, pilih-saldo (lembar 6 aset tanpa saldo), rincian (lembar BTC), rincian-satu (lembar BTC saat disaring ke Azlan).
 * Posisi = [aset, kelas, lokasi, anggota, teks jumlah, nilai (juta Rp)]; GFI belum punya harga seperti di board. HG = harga satuan untuk lembar rincian.
 */
(function (root) {
  'use strict';
  var AR = [['PAXG', 'Emas', 'Binance', 'Azlan', '0,68 token', 50.4], ['Emas fisik', 'Emas', 'Brankas', 'Azlan', '8 g', 19.0], ['BTC', 'Crypto', 'Bybit', 'Azlan', '0,02032 BTC', 29.5], ['BTC', 'Crypto', 'Binance', 'Azlan', '0,00895 BTC', 13.0], ['Perak fisik', 'Perak', 'Brankas', 'Azlan', '497 g', 15.6],
    ['GFI', 'Saham', 'Pluang', 'Azlan', '4,81 lembar', null], ['BBCA', 'Saham', 'Pluang', 'Azlan', '8 lot', 7.7], ['IDR', 'Mata uang', 'Brankas', 'Azlan', '4.300.000', 4.3], ['Reksa dana Bibit', 'Reksa dana', 'Bibit', 'Azlan', '2.000 unit', 2.9], ['Rumah Depok', 'Properti', 'Depok', 'Azlan', '1 unit', 850],
    ['PAXG', 'Emas', 'Binance', 'Al Ghafiqi', '0,1376 token', 10.2], ['BTC', 'Crypto', 'Bybit', 'Al Ghafiqi', '0,00172 BTC', 2.5], ['BBCA', 'Saham', 'Pluang', 'Al Ghafiqi', '2 lot', 1.9], ['USDT', 'Crypto', 'Binance', 'Al Ghafiqi', '140 USDT', 2.3],
    ['PAXG', 'Emas', 'Binance', 'M. Yahya', '0,1336 token', 9.9], ['BTC', 'Crypto', 'Bybit', 'M. Yahya', '0,00124 BTC', 1.8], ['Perak fisik', 'Perak', 'Brankas', 'M. Yahya', '4 g', 0.1], ['BBCA', 'Saham', 'Pluang', 'M. Yahya', '2 lot', 1.9],
    ['PAXG', 'Emas', 'Binance', 'Yumna', '0,0148 token', 1.1], ['BTC', 'Crypto', 'Bybit', 'Yumna', '0,00014 BTC', 0.2], ['USDT', 'Crypto', 'Binance', 'Yumna', '24 USDT', 0.4]]
    .map(function (r) { var q = r[4].split(' '); return [r[0], r[1], r[2], r[3], +q[0].replace(/\./g, '').replace(',', '.'), r[5], r[0], q[1] ? ' ' + q[1] : null]; });
  /* [nama lengkap, harga, per satuan, perubahan 24 jam atau tanggal diisi] */
  var HG = { PAXG: ['PAX Gold', 'Rp 74.120.000', ' /oz', '+0,4%'], 'Emas fisik': ['', 'Rp 2.380.000', ' /gram', '+0,3%'], BTC: ['Bitcoin', 'Rp 1.452.000.000', ' /BTC', '+1,8%'], USDT: ['Tether', 'Rp 16.250', ' /USDT', '0,0%'], 'Perak fisik': ['', 'Rp 31.400', ' /gram', '−0,2%'],
    BBCA: ['Bank BCA', 'Rp 960.000', ' /lot', '+0,5%'], GFI: ['Gold Fields', '', ' /lembar', ''], IDR: ['Rupiah', 'Rp 1', '', 'nilai tetap'], 'Reksa dana Bibit': ['', 'Rp 1.450', ' /unit', 'diisi 2 Nov'], 'Rumah Depok': ['', 'Rp 850.000.000', ' /unit', 'diisi 2 Nov'] };
  var harga = {}; Object.keys(HG).forEach(function (n) { var x = HG[n], pc = /%/.test(x[3]); harga[n] = { nm: x[0], p: x[1], per: x[2], perlu: !x[1], k: /^\+/.test(x[3]) ? 1 : (/^−/.test(x[3]) ? -1 : 0), ket: x[3] + (pc ? ' · 24 jam' : '') }; });
  var TANPA = [['ETH', 'Ethereum', 'Crypto'], ['SOL', 'Solana', 'Crypto'], ['BBRI', 'Bank BRI', 'Saham'], ['BMRI', 'Bank Mandiri', 'Saham'], ['USD', 'Dolar AS', 'Mata uang'], ['SGD', 'Dolar Singapura', 'Mata uang']].map(function (r) { return { n: r[0], nm: r[1], c: r[2] }; });

  function get(mulai) {
    var kosong = mulai === 'kosong';
    return { data: { MEM: ['Azlan', 'Al Ghafiqi', 'M. Yahya', 'Yumna'], LOK: ['Binance', 'Bybit', 'Pluang', 'Brankas', 'Bibit', 'Depok'], AR: kosong ? [] : AR, tanpaSaldo: TANPA, kurs: 16250, tanpaHarga: kosong ? 0 : 1, harga: harga },
      ui: { aM: mulai === 'satu' || mulai === 'rincian-satu' ? 'Azlan' : null, aL: null, lokOpen: mulai === 'lokasi', pilihSaldo: mulai === 'pilih-saldo', dt: mulai === 'rincian' || mulai === 'rincian-satu' ? 'BTC' : null }, saved: mulai === 'tersimpan' ? { text: 'Beli PAXG 0,0225 tersimpan', act: 'Lihat' } : null };
  }
  root.HF = root.HF || {};
  root.HF.asetDemo = { get: get };
})(typeof globalThis !== 'undefined' ? globalThis : this);
