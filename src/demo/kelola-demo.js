/**
 * DATA CONTOH (demo) untuk Kelola aset, disalin dari board 14-Aset. Dipakai dengan `?demo=<keadaan>#/kelola`.
 * Bisa dihapus bersama src/demo/ (lihat catatan di demo.js). Keadaan = prop `mulai` board: default, ubah-otomatis, ubah-manual, isi-harga,
 * harga-tersimpan, tambah, tambah-manual, tambah-digital, tanya-saldo, isi-harga-beranda, hapus-ditolak, hapus-sembunyikan, hapus-konfirmasi,
 * tersembunyi, ditampilkan, saldo-tersimpan, tambah-teratas, cari-crypto, cari-saham, cari-gagal, ubah-jenis, cari-mencari, cari-token, cari-lain (board 14-Aset-2q sampai 2x); `dari` = alat atau beranda mengganti tautan kembali.
 */
(function (root) {
  'use strict';
  var OWN = ['PAXG', 'Emas fisik', 'BTC', 'USDT', 'Perak fisik', 'BBCA', 'GFI', 'IDR'];
  var SOLD = { 'ETH': 'terjual habis Agu 2026' };
  /* [nama, kelas, per, otomatis, harga, keterangan harga manual] sama dengan array A di board */
  function base(saved) {
    return [['PAXG', 'Emas', 'per oz', 1, 'Rp 74.120.000'], ['Emas fisik', 'Emas', 'per gram', 1, 'Rp 2.380.000'], ['BTC', 'Crypto', 'per BTC', 1, 'Rp 1.452.000.000'], ['ETH', 'Crypto', 'per ETH', 1, 'Rp 52.300.000'],
      ['USDT', 'Crypto', 'per USDT', 1, 'Rp 16.250'], ['SOL', 'Crypto', 'per SOL', 1, 'Rp 2.890.000'], ['Perak fisik', 'Perak', 'per gram', 1, 'Rp 31.400'], ['BBCA', 'Saham', 'per lot', 1, 'Rp 960.000'],
      ['BBRI', 'Saham', 'per lot', 1, 'Rp 420.000'], ['BMRI', 'Saham', 'per lot', 1, 'Rp 580.000'],
      ['GFI', 'Saham', 'per lembar · US$', 0, saved ? 'US$ 33,10' : 'Perlu diisi', saved ? 'diisi 10 Nov' : 'harga kemarin US$ 32,92'],
      ['Reksa dana Bibit', 'Saham', 'per unit', 0, 'Rp 1.450', 'diisi 2 Nov'], ['IDR', 'Mata uang', 'Rupiah', 1, ''], ['USD', 'Mata uang', 'Dolar AS', 1, 'Rp 16.250'], ['SGD', 'Mata uang', 'Dolar Singapura', 1, 'Rp 12.180']];
  }
  /* Kurs contoh board 14: Rp 16.250 per dolar. Sama dengan HF.hargaTerkini.dolar: 0 desimal dari $ 100, 2 dari $ 1, 4 di bawahnya. */
  function usdB(b) {
    var m = /^Rp ([\d.]+)$/.exec(b || ''); if (!m) return '';
    var d = +m[1].replace(/\./g, '') / 16250; return root.HF.format.usd(d, d >= 100 ? 0 : d >= 1 ? 2 : 4);
  }
  function mk(x, shown) {
    var gfi = x[0] === 'GFI', kosong = x[4] === 'Perlu diisi';
    return { id: 'AS-' + x[0], a: x[0], kelas: x[1], per: x[2], auto: !!x[3], canAuto: !!x[3] && x[0] !== 'IDR', tetap: x[0] === 'IDR', b: x[4], u: x[0] === 'USD' ? '' : usdB(x[4]), diisi: x[3] ? '' : (x[5] || ''),
      own: OWN.indexOf(x[0]) >= 0, sold: OWN.indexOf(x[0]) >= 0 ? '' : (SOLD[x[0]] || (x[0] === 'DOGE' && shown ? 'terjual habis Jun 2026' : '')), perlu: kosong, n: x[0] === 'ETH' ? 7 : (x[0] === 'PAXG' ? 12 : (OWN.indexOf(x[0]) >= 0 ? 4 : (x[0] === 'DOGE' ? 4 : 0))),
      unit: x[2].replace('per ', ''), saldo: x[0] === 'PAXG' ? '0,74 token · 4 anggota' : '', upd: '14.32', mataMan: gfi ? 'USD' : 'IDR', punyaHarga: !kosong,
      jenisBisa: ['PAXG', 'BTC', 'ETH', 'USDT', 'SOL', 'DGLD'].indexOf(x[0]) >= 0, kelasAset: x[1], gramTeks: x[0] === 'PAXG' ? '31,1035' : (x[0] === 'DGLD' ? '1' : ''),
      hargaIsi: gfi ? (x[4] === 'US$ 33,10' ? '33,10' : '32,92') : x[4].replace('Rp ', ''), perluNote: gfi ? 'Harga otomatis GFI gagal diambil. Isi harga hari ini.' : '' };
  }

  /* Pilihan Tambah aset yang dibekukan, persis isi board 2q sampai 2t (perbandingan piksel); aplikasi nyata menghitungnya dari HF.kelola.picker. */
  var CH = ['Semua', 'Crypto', 'Saham', 'Emas', 'Perak', 'Mata uang'], PH = 'Nama atau kode aset', LINK = 'Tambah aset baru';
  function it(n, f, c) { return { n: n, f: f, c: c, key: 'demo:' + n }; }
  function itw(n, f) { return Object.assign(it(n, f, 'Crypto'), { w: 'Bukan saham/ETF asli' }); }
  var FIX = {
    'tambah-teratas': { ph: PH, q: '', chips: CH, cat: 'Semua', link: LINK, note: 'Ketik nama atau kode untuk mencari semua aset di sumber harga. Tidak ada? Tambahkan dengan harga sendiri.', sections: [
      { t: 'Katalog harga otomatis', items: [it('ANTM', 'Aneka Tambang', 'Saham'), it('XAUT', 'Tether Gold', 'Emas'), it('Emas Antam', 'Logam mulia', 'Emas'), it('TLKM', 'Telkom Indonesia', 'Saham')] },
      { t: 'Crypto populer', items: [['BNB', 'BNB'], ['USDC', 'USD Coin'], ['XRP', 'XRP'], ['TRX', 'TRON'], ['DOGE', 'Dogecoin'], ['ADA', 'Cardano'], ['LINK', 'Chainlink'], ['XLM', 'Stellar'], ['AVAX', 'Avalanche'], ['SHIB', 'Shiba Inu'], ['TON', 'Toncoin'], ['DOT', 'Polkadot'], ['LTC', 'Litecoin'], ['BCH', 'Bitcoin Cash'], ['XMR', 'Monero']].map(function (x) { return it(x[0], x[1], 'Crypto'); }) }] },
    'cari-crypto': { ph: PH, q: 'gold', chips: CH, cat: 'Semua', link: LINK, note: 'PAXG dan XAUT sudah ada di daftar. Tidak ada yang cocok? Tambahkan dengan harga sendiri.', sections: [{ t: 'Hasil pencarian · harga otomatis', items: [
      it('KAU', 'Kinesis Gold · peringkat 120 · 1 token = 1 gram', 'Emas'), it('GGBR', 'Goldfish Gold · peringkat 291', 'Crypto'), it('PGOLD', 'Pleasing Gold · peringkat 310', 'Crypto'), it('XAUM', 'Matrixdock Gold · peringkat 334 · 1 token = 31,1 gram', 'Emas'),
      it('GPT', 'Gold Park · peringkat 555', 'Crypto'), it('AGLD', 'Adventure Gold · peringkat 984', 'Crypto')] }] },
    'cari-saham': { ph: PH, q: 'telkom', chips: CH, cat: 'Saham', link: LINK, note: 'Saham Bursa Efek Indonesia dan bursa Amerika. Tidak ada yang cocok? Tambahkan dengan harga sendiri.', sections: [{ t: 'Hasil pencarian · harga otomatis', items: [
      it('TLKM', 'Telkom Indonesia (Persero) Tbk · BEI · per lot', 'Saham'), it('TLK', 'Telkom Indonesia ADR · NYSE · per lembar · US$', 'Saham')] }] },
    'cari-token': { ph: PH, q: 'slv', chips: CH, cat: 'Crypto', link: LINK, note: 'Tidak ada yang cocok? Tambahkan dengan harga sendiri.', sections: [{ t: 'Hasil pencarian · harga otomatis', items: [
      itw('SLVON', 'iShares Silver Trust (Ondo Tokenized Stock) · peringkat 672'), itw('SLVX', 'iShares Silver Trust xStock · peringkat 2182'), itw('SLV', 'iShares Silver Trust Robinhood Token · peringkat 2296')] }],
      lainDari: [it('SLV', '', 'Perak'), it('SLVP', '', 'Saham'), it('SLVON', '', 'Crypto')] },
    'cari-lain': { ph: PH, q: 'kinesis', chips: CH, cat: 'Saham', link: LINK, note: 'Tidak ada yang cocok? Tambahkan dengan harga sendiri.', sections: [], lainDari: [it('KAU', '', 'Emas'), it('KAG', '', 'Perak')] },
    'cari-mencari': { ph: PH, q: 'xrp', chips: CH, cat: 'Semua', link: LINK, note: 'Tidak ada yang cocok? Tambahkan dengan harga sendiri.', sections: [], notice: { t: 'Mencari di sumber harga...' } },
    'cari-gagal': { ph: PH, q: 'pepe', chips: CH, cat: 'Crypto', link: LINK, note: 'Tidak ada yang cocok? Tambahkan dengan harga sendiri.', sections: [], notice: { t: 'Pencarian belum tersambung ke sumber harga. Periksa internet, lalu coba lagi.', act: 'Coba lagi' } }
  };

  function get(mulai) {
    var saved = mulai === 'harga-tersimpan', shown = mulai === 'ditampilkan', rows = base(saved);
    if (shown) rows.splice(6, 0, ['DOGE', 'Crypto', 'per DOGE', 1, 'Rp 2.100']);
    if (mulai === 'ubah-jenis') rows.push(['DGLD', 'Emas', 'per token', 1, 'Rp 2.140.000']);
    if (mulai === 'tanya-saldo') rows.splice(10, 0, ['ANTM', 'Saham', 'per lot', 1, 'Rp 158.000']);
    var A = rows.map(function (x) { return mk(x, shown); });
    var HID = [{ id: 'AS-DOGE', a: 'DOGE', kelas: 'Crypto', hidNote: 'Terjual habis Jun 2026 · 4 transaksi' }, { id: 'AS-UBS', a: 'Emas UBS', kelas: 'Emas', hidNote: 'Terjual habis Mar 2026 · 2 transaksi · harga manual' }];
    if (shown) HID.shift();
    var KAT = [['ANTM', 'Aneka Tambang', 'Saham'], ['BNB', 'BNB', 'Crypto'], ['XAUT', 'Tether Gold', 'Emas'], ['Emas Antam', 'Logam mulia', 'Emas'], ['TLKM', 'Telkom Indonesia', 'Saham']]
      .map(function (k) { return { n: k[0], f: k[1], c: k[2], id: 'AS-' + k[0], auto: true }; });
    var idx = function (n) { for (var i = 0; i < A.length; i++) if (A[i].a === n) return i; return 0; };
    var ui = { sheet: null, sel: 0, toast: '', pk: 'Semua', q: '', hid: 0, added: null, opt: null };
    var S = { 'ubah-otomatis': ['ubah', 'Emas fisik'], 'ubah-manual': ['ubah', 'Emas fisik'], 'isi-harga': ['ubah', 'GFI'], 'isi-harga-beranda': ['ubah', 'GFI'], 'hapus-ditolak': ['hapus', 'PAXG'], 'hapus-sembunyikan': ['hapus', 'ETH'], 'hapus-konfirmasi': ['hapus', 'SOL'],
      'tambah': ['tambah'], 'tambah-teratas': ['tambah'], 'cari-crypto': ['tambah'], 'cari-saham': ['tambah'], 'cari-gagal': ['tambah'], 'cari-token': ['tambah'], 'cari-lain': ['tambah'], 'cari-mencari': ['tambah'], 'ubah-jenis': ['ubah', 'DGLD'], 'tambah-manual': ['manual'], 'tambah-digital': ['manual'], 'tanya-saldo': ['saldo'], 'tersembunyi': ['tersembunyi'] }[mulai];
    if (S) { ui.sheet = S[0]; if (S[1]) ui.sel = idx(S[1]); }
    if (mulai === 'ubah-otomatis' || mulai === 'ubah-manual') ui.sel = idx('BTC'); // board: T[mulai] = 2
    if (mulai === 'ubah-manual') ui.opt = 1;
    if (mulai === 'isi-harga' || mulai === 'isi-harga-beranda') ui.sel = idx('GFI');
    if (mulai === 'tanya-saldo') ui.added = { n: 'ANTM', harga: 'Otomatis · Rp 158.000 per lot', c: 'Saham' };
    if (FIX[mulai]) ui.fix = FIX[mulai];
    ui.manual = mulai === 'tambah-digital' ? { nama: 'GLD · ETF emas', jenis: 'Emas', sat: 'lembar', gram: '2,88', harga: '6.950.000' } : { nama: 'Emas perhiasan', jenis: 'Emas', sat: 'gram', gram: '31,1035', harga: '1.900.000' };
    var toast = saved ? 'Harga GFI disimpan' : (shown ? 'DOGE tampil lagi di daftar' : '');
    return { data: { A: A, HID: HID, KAT: KAT, order: ['Emas', 'Crypto', 'Perak', 'Saham', 'Mata uang'] }, ui: ui, toast: toast, notice: !saved, simpan: mulai === 'saldo-tersimpan' ? { text: 'Saldo awal ANTM tersimpan', act: 'Lihat' } : null,
      dari: mulai === 'dari-lainnya' ? 'alat' : (mulai === 'isi-harga-beranda' ? 'beranda' : 'aset') };
  }
  root.HF = root.HF || {};
  root.HF.kelolaDemo = { get: get };
})(typeof globalThis !== 'undefined' ? globalThis : this);
