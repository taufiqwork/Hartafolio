/**
 * DATA CONTOH (demo) untuk Harga aset, disalin dari board Harga aset A sampai L. Dipakai dengan `?demo=<keadaan>&dari=<alat|aset|beranda|zakat>#/harga`.
 * Bisa dihapus bersama src/demo/ (lihat catatan di demo.js). Keadaan = prop `mulai` board: default, semua-crypto, properti, offline, ubah-otomatis, ubah-belum,
 * ubah-emas, ubah-crypto, harga-tersimpan, ubah-manual, isi-harga, tambah, tambah-manual, tambah-digital, tanya-saldo, hapus-ditolak, hapus-sembunyikan, hapus-konfirmasi,
 * tersembunyi, ditampilkan, saldo-tersimpan; pencarian (board 14-Aset-2q sampai 2y): tambah-teratas, cari-crypto, cari-saham, cari-gagal, cari-mencari, cari-token, cari-lain, nama-lengkap.
 */
(function (root) {
  'use strict';
  var OWN = ['PAXG', 'Emas fisik', 'BTC', 'USDT', 'Perak fisik', 'BBCA', 'GFI', 'IDR', 'Reksa dana Bibit', 'Rumah Depok'], KURS = 16250;
  var SOLD = { 'ETH': 'terjual habis Agu 2026' };
  /* Perubahan 24 jam (%) dan 8 titik garis, sama dengan TR di board */
  var TR = { PAXG: [0.4, [8, 8, 7, 8, 7, 6, 6, 5]], 'Emas fisik': [0.3, [9, 9, 8, 8, 7, 7, 6, 6]], BTC: [1.8, [9, 8, 10, 7, 8, 5, 6, 3]], ETH: [-0.6, [4, 5, 4, 6, 5, 7, 8, 9]], USDT: [0, [6, 6, 6, 6, 6, 6, 6, 6]], SOL: [2.1, [9, 9, 8, 8, 6, 7, 4, 4]],
    'Perak fisik': [-0.2, [5, 6, 6, 5, 7, 7, 8, 8]], BBCA: [0.5, [7, 8, 7, 6, 7, 6, 5, 5]], BBRI: [1.2, [9, 8, 9, 7, 6, 6, 4, 3]], BMRI: [-0.4, [5, 5, 6, 5, 6, 7, 6, 7]], USD: [0.1, [7, 7, 6, 7, 6, 6, 5, 5]], SGD: [0, [6, 6, 5, 6, 6, 6, 6, 6]] };
  /* [nama, kelas, per, otomatis, harga, keterangan harga manual] sama dengan array A di board */
  function base(saved) {
    return [['PAXG', 'Emas', 'per oz', 1, 'Rp 74.120.000'], ['Emas fisik', 'Emas', 'per gram', 1, 'Rp 2.380.000'], ['BTC', 'Crypto', 'per BTC', 1, 'Rp 1.452.000.000'], ['ETH', 'Crypto', 'per ETH', 1, 'Rp 52.300.000'],
      ['USDT', 'Crypto', 'per USDT', 1, 'Rp 16.250'], ['SOL', 'Crypto', 'per SOL', 1, 'Rp 2.890.000'], ['Perak fisik', 'Perak', 'per gram', 1, 'Rp 31.400'], ['BBCA', 'Saham', 'per lot', 1, 'Rp 960.000'],
      ['BBRI', 'Saham', 'per lot', 1, 'Rp 420.000'], ['BMRI', 'Saham', 'per lot', 1, 'Rp 580.000'],
      ['GFI', 'Saham', 'per lembar · US$', 0, saved ? 'US$ 33,10' : 'Perlu diisi', saved ? 'diisi 10 Nov' : 'harga kemarin US$ 32,92'],
      ['Reksa dana Bibit', 'Reksa dana', 'per unit', 0, 'Rp 1.450', 'diisi 2 Nov'], ['IDR', 'Mata uang', 'Rupiah', 1, ''], ['USD', 'Mata uang', 'Dolar AS', 1, 'Rp 16.250'], ['SGD', 'Mata uang', 'Dolar Singapura', 1, 'Rp 12.180'], ['Rumah Depok', 'Properti', 'per unit', 0, 'Rp 850.000.000', 'diisi 2 Nov']];
  }
  function mk(x, shown) {
    var IA = root.HF.demoInfo.IA[x[0]], sbr = IA[1], man = sbr.replace(/ · (harga|kurs) .*$/, ' · harga manual'), gfi = x[0] === 'GFI', kosong = x[4] === 'Perlu diisi', H = root.HF.hargaTerkini, t = TR[x[0]], c = t ? H.chText(t[0]) : null;
    var h = kosong ? null : (x[0] === 'IDR' ? 1 : (gfi ? root.HF.kelola.num(x[4].slice(4)) * KURS : root.HF.kelola.num(x[4].slice(3))));
    return { id: 'AS-' + x[0], a: x[0], info: { nm: IA[0], f: sbr, fM: man }, kelas: x[1], per: x[2], auto: !!x[3], canAuto: !!x[3] && x[0] !== 'IDR', tetap: x[0] === 'IDR', b: x[4], h: h, u: gfi ? (kosong ? '' : '$ ' + x[4].slice(4)) : (x[0] === 'USD' || x[0] === 'IDR' ? '' : H.dolar({}, h, KURS)), lama: gfi && kosong ? '$ 32,92' : '', tr: t ? { t: c.t, k: c.k, pts: t[1] } : null, diisi: x[3] ? '' : (x[5] || ''),
      own: OWN.indexOf(x[0]) >= 0, sold: OWN.indexOf(x[0]) >= 0 ? '' : (SOLD[x[0]] || (x[0] === 'DOGE' && shown ? 'terjual habis Jun 2026' : '')), perlu: kosong, n: x[0] === 'ETH' ? 7 : (x[0] === 'PAXG' ? 12 : (x[0] === 'DOGE' ? 4 : 0)),
      unit: x[2].replace('per ', ''), saldo: x[0] === 'PAXG' ? '0,966 token · 4 anggota' : '', upd: '14.32', mataMan: gfi ? 'USD' : 'IDR', punyaHarga: !kosong,
      jenisBisa: ['PAXG', 'BTC', 'ETH', 'USDT', 'SOL'].indexOf(x[0]) >= 0, kelasAset: x[1], gramTeks: x[0] === 'PAXG' ? '31,1035' : '',
      hargaIsi: gfi ? (x[4] === 'US$ 33,10' ? '33,10' : '32,92') : x[4].replace('Rp ', ''), perluNote: gfi ? 'Harga otomatis GFI gagal diambil. Isi harga hari ini.' : '' };
  }

  /* Pilihan Tambah aset yang dibekukan, persis isi board 2q sampai 2t (perbandingan piksel); aplikasi nyata menghitungnya dari HF.kelola.picker. */
  var CH = ['Semua', 'Crypto', 'Saham', 'Emas', 'Perak', 'Mata uang'], PH = 'Nama atau kode aset', LINK = 'Tambah aset baru';
  var D = root.HF.demoInfo, it = D.it, HASIL = 'Hasil pencarian · harga otomatis', NOTE = 'Tidak ada yang cocok? Tambahkan dengan harga sendiri.';
  function cry(l) { return l.map(function (n) { return it(n, 'Crypto'); }); }
  function fix(q, cat, x) { return Object.assign({ ph: PH, q: q, chips: CH, cat: cat, link: LINK, note: NOTE, sections: [] }, x); }
  var FIX = {
    'tambah-teratas': fix('', 'Semua', { note: 'Ketik nama atau kode untuk mencari semua aset di sumber harga. Tidak ada? Tambahkan dengan harga sendiri.', sections: [
      { t: 'Katalog harga otomatis', items: [it('ANTM', 'Saham'), it('XAUT', 'Emas'), it('Emas Antam', 'Emas'), it('TLKM', 'Saham')] },
      { t: 'Crypto populer', items: cry(['BNB', 'USDC', 'XRP', 'TRX', 'DOGE', 'ADA', 'LINK', 'XLM', 'AVAX', 'SHIB', 'TON', 'DOT', 'LTC', 'BCH', 'XMR']) }] }),
    'cari-crypto': fix('gold', 'Semua', { note: 'PAXG dan XAUT sudah ada di daftar. ' + NOTE, sections: [{ t: HASIL, items: [it('KAU', 'Emas'), it('GGBR', 'Crypto'), it('PGOLD', 'Crypto'), it('XAUM', 'Emas'), it('GPT', 'Crypto'), it('AGLD', 'Crypto')] }] }),
    'cari-saham': fix('telkom', 'Saham', { note: 'Saham Bursa Efek Indonesia dan bursa Amerika. ' + NOTE, sections: [{ t: HASIL, items: [
      { key: 'demo:TLKM', n: 'TLKM', nm: 'Telkom Indonesia (Persero) Tbk', f: D.IA.TLKM[1], c: 'Saham' }, { key: 'demo:TLK', n: 'TLK', nm: 'Telkom Indonesia ADR', f: D.IA.GFI[1], c: 'Saham' }] }] }),
    'cari-token': fix('slv', 'Crypto', { sections: [{ t: HASIL, items: D.slv().filter(function (k) { return k.c === 'Crypto'; }) }], lainDari: D.slv() }),
    'nama-lengkap': fix('slv', 'Semua', { sections: [{ t: HASIL, items: D.slv(true) }] }),
    'cari-lain': fix('kinesis', 'Saham', { lainDari: D.kinesis() }),
    'cari-mencari': fix('xrp', 'Semua', { notice: { t: 'Mencari di sumber harga...' } }),
    'cari-gagal': fix('pepe', 'Crypto', { notice: { t: 'Pencarian belum tersambung ke sumber harga. Periksa internet, lalu coba lagi.', act: 'Coba lagi' } })
  };

  function get(mulai) {
    var saved = mulai === 'harga-tersimpan', shown = mulai === 'ditampilkan', rows = base(saved);
    if (shown) rows.splice(6, 0, ['DOGE', 'Crypto', 'per DOGE', 1, 'Rp 2.100']);
    if (mulai === 'tanya-saldo') rows.splice(10, 0, ['ANTM', 'Saham', 'per lot', 1, 'Rp 158.000']);
    var A = rows.map(function (x) { return mk(x, shown); });
    var HID = [{ id: 'AS-DOGE', a: 'DOGE', kelas: 'Crypto', hidNote: 'Terjual habis Jun 2026 · 4 transaksi' }, { id: 'AS-UBS', a: 'Emas UBS', kelas: 'Emas', hidNote: 'Terjual habis Mar 2026 · 2 transaksi · harga manual' }];
    if (shown) HID.shift();
    var KAT = [['ANTM', 'Saham'], ['BNB', 'Crypto'], ['XAUT', 'Emas'], ['Emas Antam', 'Emas'], ['TLKM', 'Saham']]
      .map(function (k) { return Object.assign(it(k[0], k[1]), { key: undefined, id: 'AS-' + k[0], auto: true }); });
    var idx = function (n) { for (var i = 0; i < A.length; i++) if (A[i].a === n) return i; return 0; };
    var ui = { sheet: null, sel: 0, toast: '', pk: 'Semua', q: '', hid: 0, added: null, opt: null };
    var S = { 'ubah-otomatis': ['ubah', 'Emas fisik'], 'ubah-manual': ['ubah', 'Emas fisik'], 'ubah-belum': ['ubah', 'SOL'], 'ubah-emas': ['ubah', 'SOL'], 'ubah-crypto': ['ubah', 'PAXG'], 'isi-harga': ['ubah', 'GFI'], 'hapus-ditolak': ['hapus', 'PAXG'], 'hapus-sembunyikan': ['hapus', 'ETH'], 'hapus-konfirmasi': ['hapus', 'SOL'],
      'tambah': ['tambah'], 'tambah-teratas': ['tambah'], 'cari-crypto': ['tambah'], 'cari-saham': ['tambah'], 'cari-gagal': ['tambah'], 'cari-token': ['tambah'], 'nama-lengkap': ['tambah'], 'cari-lain': ['tambah'], 'cari-mencari': ['tambah'], 'tambah-manual': ['manual'], 'tambah-digital': ['manual'], 'tanya-saldo': ['saldo'], 'tersembunyi': ['tersembunyi'] }[mulai];
    if (S) { ui.sheet = S[0]; if (S[1]) ui.sel = idx(S[1]); }
    if (mulai === 'ubah-otomatis' || mulai === 'ubah-manual') ui.sel = idx('BTC'); // board: T[mulai] = 2
    if (mulai === 'ubah-manual') ui.opt = 1;
    if (mulai === 'ubah-emas') ui.kelas = 'Emas';
    if (mulai === 'ubah-crypto') ui.kelas = 'Crypto';
    ui.grp = { 'semua-crypto': 'Crypto', properti: 'Properti', 'harga-tersimpan': 'Saham' }[mulai] || 'Semua';
    ui.own = ['semua-crypto', 'ubah-belum', 'ubah-emas'].indexOf(mulai) < 0;
    if (mulai === 'tanya-saldo') ui.added = { n: 'ANTM', harga: 'Otomatis · Rp 158.000 per lot', c: 'Saham' };
    if (FIX[mulai]) ui.fix = FIX[mulai];
    ui.manual = mulai === 'tambah-digital' ? { nama: 'GLD · ETF emas', jenis: 'Emas', sat: 'lembar', gram: '2,88', harga: '6.950.000' } : { nama: 'Emas perhiasan', jenis: 'Emas', sat: 'gram', gram: '31,1035', harga: '1.900.000' };
    var toast = saved ? 'Harga GFI disimpan' : (shown ? 'DOGE tampil lagi di daftar' : '');
    return { data: { A: A, HID: HID, KAT: KAT, kurs: KURS, live: mulai !== 'offline', jam: '14.32', sejak: '14.10' }, ui: ui, toast: toast, hariIni: '2026-11-10', simpan: mulai === 'saldo-tersimpan' ? { text: 'Saldo awal ANTM tersimpan', act: 'Lihat' } : null };
  }
  root.HF = root.HF || {};
  root.HF.hargaAsetDemo = { get: get };
})(typeof globalThis !== 'undefined' ? globalThis : this);
