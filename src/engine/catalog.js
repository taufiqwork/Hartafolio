/**
 * Katalog aset bawaan (harga otomatis). Diisi ke tab Aset saat setup; pengelola bisa menambah manual.
 * Zakat hanya Emas dan Perak (keputusan klien 11 Nov 2026); gram_per_unit wajib bila satuan bukan gram.
 */
(function (root) {
  'use strict';
  var OZ = 31.1035;

  // [aset_id, simbol, nama, kelas, bentuk, satuan, gram_per_unit, mata_uang_harga, sumber_harga, kode_sumber]
  var SEED = [
    ['AS-EMAS', 'EMAS', 'Emas', 'Emas', 'Fisik', 'gram', 1, 'IDR', 'logam', 'XAU'],
    ['AS-PERAK', 'PERAK', 'Perak', 'Perak', 'Fisik', 'gram', 1, 'IDR', 'logam', 'XAG'],
    ['AS-PAXG', 'PAXG', 'PAX Gold', 'Emas', 'Token', 'token', OZ, 'USD', 'coingecko', 'pax-gold'],
    ['AS-XAUT', 'XAUT', 'Tether Gold', 'Emas', 'Token', 'token', OZ, 'USD', 'coingecko', 'tether-gold'],
    ['AS-BTC', 'BTC', 'Bitcoin', 'Crypto', 'Token', 'koin', null, 'USD', 'coingecko', 'bitcoin'],
    ['AS-ETH', 'ETH', 'Ethereum', 'Crypto', 'Token', 'koin', null, 'USD', 'coingecko', 'ethereum'],
    ['AS-USDT', 'USDT', 'Tether', 'Crypto', 'Token', 'koin', null, 'USD', 'coingecko', 'tether'],
    ['AS-USD', 'USD', 'Dolar AS', 'Mata uang', 'Digital', 'nominal', null, 'IDR', 'kurs', 'USD'],
    ['AS-IDR', 'IDR', 'Rupiah', 'Mata uang', 'Digital', 'nominal', null, 'IDR', 'tetap', 'IDR'],
    ['AS-BBRI', 'BBRI', 'Bank BRI', 'Saham', 'Digital', 'lot', null, 'IDR', 'saham', 'BBRI'],
    ['AS-BBCA', 'BBCA', 'Bank BCA', 'Saham', 'Digital', 'lot', null, 'IDR', 'saham', 'BBCA'],
    ['AS-ANTM', 'ANTM', 'Aneka Tambang', 'Saham', 'Digital', 'lot', null, 'IDR', 'saham', 'ANTM'],
    ['AS-GFI', 'GFI', 'Gold Fields', 'Saham', 'Digital', 'lembar', null, 'USD', 'saham', 'GFI']
  ];

  /** Katalog tambahan: tidak ikut ditanam di Setup; baru masuk daftar keluarga lewat Kelola aset › Tambah aset. */
  var EXTRA = [
    ['AS-BNB', 'BNB', 'BNB', 'Crypto', 'Token', 'koin', null, 'USD', 'coingecko', 'binancecoin']
  ];

  /** Kunci USD/IDR yang disimpan di tab Harga (bukan aset). */
  var KURS_ID = 'USDIDR';

  function toObj(r) {
    return { aset_id: r[0], simbol: r[1], nama: r[2], kelas: r[3], bentuk: r[4], satuan: r[5], gram_per_unit: r[6],
      mata_uang_harga: r[7], sumber_harga: r[8], kode_sumber: r[9], kunci_manual: false,
      kategori_zakat: zakatKategori({ kelas: r[3] }), status: 'aktif' };
  }

  /** Hanya kelas Emas dan Perak yang dihitung zakat; lainnya kosong. */
  function zakatKategori(aset) {
    return aset.kelas === 'Emas' ? 'emas' : aset.kelas === 'Perak' ? 'perak' : '';
  }

  /**
   * ETF berisi emas/perak fisik: kode Yahoo -> [kelas, gram per satuan pada tanggal acuan, biaya per tahun, nama, penerbit]. Masuk Emas/Perak, jadi dihitung zakat.
   * Bursa AS (per lembar): logam per lembar turun pelan karena biaya dibayar dengan menjual logam (persis sebesar biaya itu); gramEtf menghitung nilai hari ini.
   *   GLD, IAU, SLV, PHYS, PSLV: ons di trust ÷ lembar beredar dari penerbit. YSAU, YSAG: isi awal 1/100 dan 1 ons dikurangi biaya. Lainnya: rasio harga
   *   sebulan terhadap GLD/SLV (cara ini memberi IAU 0,5842, sama dengan data penerbit).
   * BEI (.JK, per lot = 100 unit): miligram emas ÷ unit per basket di Portfolio Composition File harian BEI, 21 Des 2026. Isinya tetap dan berubah bertahap
   *   (biaya dibayar dari kas), jadi biaya 0; cocokkan lagi dengan PCF tiap rilis.
   * Sengaja tidak masuk (tetap Saham): dana saham tambang (GDX, SLVP, RING), produk opsi/utang (SLVO, GLDI, IGLD), campuran beberapa logam (GLTR, CEF).
   */
  var ETF_ACUAN = Date.UTC(2026, 10, 25);
  var ETF = {
    GLD: ['Emas', 2.849, 0.004, 'SPDR Gold Shares', 'State Street'], IAU: ['Emas', 0.5844, 0.0025, 'iShares Gold Trust', 'BlackRock'],
    SLV: ['Perak', 28.076, 0.005, 'iShares Silver Trust', 'BlackRock'],
    'XGLD.JK': ['Emas', 0.01, 0, 'Premier ETF Gold Sharia Indonesia', 'Indo Premier'], 'XTRA.JK': ['Emas', 0.01, 0, 'Trimegah Syariah ETF Emas', 'Trimegah'],
    'XMES.JK': ['Emas', 0.03, 0, 'Mandiri ETF Emas', 'Mandiri'], 'XDES.JK': ['Emas', 0.039, 0, 'BRI MI Gold ETF Syariah', 'BRI-MI'],
    'XSGO.JK': ['Emas', 0.04, 0, 'Syailendra ETF Sharia Gold', 'Syailendra'], 'XBGS.JK': ['Emas', 0.05, 0, 'Batavia Gold Sharia ETF', 'Batavia'],
    'XKGS.JK': ['Emas', 0.0125, 0, 'KIM Gold ETF Sharia', 'KIM'],
    GLDM: ['Emas', 0.615, 0.001, 'SPDR Gold MiniShares', 'State Street'], IAUM: ['Emas', 0.3098, 0.0009, 'iShares Gold Trust Micro', 'BlackRock'],
    SGOL: ['Emas', 0.2959, 0.0017, 'abrdn Physical Gold Shares ETF', 'abrdn'], AAAU: ['Emas', 0.3063, 0.0018, 'Goldman Sachs Physical Gold ETF', 'Goldman Sachs'],
    BAR: ['Emas', 0.3059, 0.0017, 'GraniteShares Gold Trust', 'GraniteShares'], OUNZ: ['Emas', 0.2986, 0.0025, 'VanEck Merk Gold Trust', 'VanEck'],
    FGDL: ['Emas', 0.4134, 0.0015, 'Franklin Responsibly Sourced Gold ETF', 'Franklin'], PHYS: ['Emas', 0.2399, 0.0041, 'Sprott Physical Gold Trust', 'Sprott'],
    YSAU: ['Emas', 0.3107, 0.0024, "Y'all Street Physical Gold ETF", "Y'all Street"],
    SIVR: ['Perak', 29.53, 0.003, 'abrdn Physical Silver Shares ETF', 'abrdn'], PSLV: ['Perak', 10.59, 0.0053, 'Sprott Physical Silver Trust', 'Sprott'],
    YSAG: ['Perak', 31.06, 0.0039, "Y'all Street Physical Silver ETF", "Y'all Street"]
  };
  /** Gram logam per satuan ETF (lembar di bursa AS, lot di BEI) pada waktu `ms` (bawaan: sekarang); null bila bukan ETF logam yang dikenal. */
  function gramEtf(kode, ms) {
    var e = ETF[kode]; if (!e) return null;
    var tahun = ((ms == null ? Date.now() : ms) - ETF_ACUAN) / (365.25 * 864e5);
    return Math.round(e[1] * Math.pow(1 - e[2], tahun) * 1e4) / 1e4;
  }
  /** Kode ETF logam sebuah baris Aset (apa pun jenis yang tersimpan), atau null. Saham BEI disimpan tanpa .JK dan berharga Rupiah. */
  function kodeEtf(aset) {
    if (!aset || aset.sumber_harga !== 'saham') return null;
    var k = aset.kode_sumber + (aset.mata_uang_harga === 'IDR' ? '.JK' : '');
    return ETF[k] ? k : null;
  }
  function etfDari(aset) { var k = kodeEtf(aset); return k && ETF[k][0] === aset.kelas ? k : null; }

  /** Gram per satuan efektif: gram=1, oz=31,1035, ETF logam = nilai hari ini (gramEtf), selain itu nilai di aset. */
  function gramPerUnit(aset) {
    if (aset.satuan === 'gram') return 1;
    if (aset.satuan === 'oz') return OZ;
    var etf = etfDari(aset);
    if (etf) return gramEtf(etf);
    return aset.gram_per_unit || 0;
  }

  /** Cari katalog menurut nama atau simbol (huruf besar kecil diabaikan). */
  function search(q) {
    var s = String(q || '').trim().toLowerCase();
    return SEED.map(toObj).filter(function (a) {
      return !s || a.simbol.toLowerCase().indexOf(s) >= 0 || a.nama.toLowerCase().indexOf(s) >= 0;
    });
  }

  var api = { OZ: OZ, SEED: SEED, EXTRA: EXTRA, KURS_ID: KURS_ID, all: function () { return SEED.map(toObj); }, katalog: function () { return SEED.concat(EXTRA).map(toObj); },
    search: search, zakatKategori: zakatKategori, gramPerUnit: gramPerUnit, ETF: ETF, gramEtf: gramEtf, kodeEtf: kodeEtf };
  root.HF = root.HF || {};
  root.HF.catalog = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
