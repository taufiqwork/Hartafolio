const test = require('node:test');
const assert = require('node:assert/strict');
global.HF = {};
['format', 'schema', 'catalog', 'aset-info', 'ledger', 'valuation', 'piutang', 'zakat', 'beranda', 'aset'].forEach((f) => require('../src/engine/' + f + '.js'));
require('../src/demo/aset-demo.js');
const A = globalThis.HF.aset, D = globalThis.HF.asetDemo;

test('demo default = board 03.a: 11 posisi, Rp 1,02 M; kategori urut nilai; Milik N anggota digabung dengan jumlahnya', () => {
  const g = D.get('default'), v = A.view(g.data, g.ui);
  assert.equal(v.count, 11); assert.equal(v.total, 'Rp 1,02 M');
  assert.deepEqual(v.groups.map((x) => x.k + ' ' + x.share), ['Properti 83% dari total', 'Emas 9% dari total', 'Crypto 5% dari total', 'Perak 2% dari total', 'Saham 1% dari total', 'Mata uang < 1% dari total', 'Reksa dana < 1% dari total']);
  const paxg = v.groups[1].rows[0]; assert.equal(paxg.a, 'PAXG'); assert.equal(paxg.p, 'Milik 4 anggota'); assert.equal(paxg.q, '0,966 token · '); assert.equal(paxg.v, 'Rp 71,6 jt');
  assert.equal(v.groups[4].rows[0].a, 'GFI', 'aset tanpa harga paling atas di kartunya');
  assert.equal(v.pills.map((p) => p.l).join(','), 'Semua,Azlan,Al Ghafiqi,M. Yahya,Yumna');
});

test('demo satu anggota dan filter lokasi: jumlah tampil, total mengikuti, pilihan lokasi memuat nilai', () => {
  const g = D.get('satu'), v = A.view(g.data, g.ui), paxg = v.groups.find((x) => x.k === 'Emas').rows[0];
  assert.equal(paxg.q, '0,68 token'); assert.equal(paxg.p, '');
  const bin = A.view(g.data, { aM: 'Azlan', aL: 'Binance' });
  assert.deepEqual(bin.groups.map((x) => x.k), ['Emas', 'Crypto']); assert.equal(bin.lokLabel, 'Binance');
  assert.ok(v.lokOpts.every((o) => !('v' in o)), 'menu Lokasi tanpa angka nominal');
  assert.equal(A.view(D.get('kosong').data, {}).empty, true); assert.equal(A.view(D.get('kosong').data, {}).totalU, '', 'kosong: tanpa $ 0,00');
});

test('rincian satu aset (board 03.d): sekeluarga saat daftar tidak disaring, satu kartu per anggota, lokasi dengan jumlahnya bila lebih dari satu', () => {
  const g = D.get('rincian'), r = A.view(g.data, g.ui).rincian;
  assert.deepEqual([r.t, r.s, r.v, r.q, r.p + r.per, r.ket, r.k, r.judul], ['BTC', 'Bitcoin · Crypto', 'Rp 47,0 jt', '0,03237 BTC', 'Rp 1.452.000.000 /BTC', '+1,8% · 24 jam', 1, 'Dimiliki 4 anggota']);
  assert.equal(r.bagian, null, 'tidak disaring: tanpa pilihan bagian'); assert.equal(r.dari, '');
  assert.deepEqual(r.milik.map((m) => m.in + ' ' + m.s), ['Az 90% · 0,02927 BTC', 'AG 5% · 0,00172 BTC', 'MY 4% · 0,00124 BTC', 'Yu < 1% · 0,00014 BTC']);
  assert.deepEqual(r.milik[0].lok, [{ l: 'Bybit', q: '0,02032 BTC' }, { l: 'Binance', q: '0,00895 BTC' }]); assert.deepEqual(r.milik[1].lok, [{ l: 'Bybit', q: '' }]);
  assert.deepEqual(r.milik.map((m) => m.w), [1, 2, 3, 4], 'warna = urutan anggota, sama dengan Beranda');
  const gfi = A.view(g.data, { dt: 'GFI' }).rincian; assert.equal(gfi.v, 'Belum dihitung'); assert.equal(gfi.u, ''); assert.equal(gfi.perlu, true); assert.equal(gfi.milik[0].v, '—'); assert.equal(gfi.milik[0].s, '4,81 lembar'); assert.equal(gfi.judul, 'Pemilik dan lokasi');
  assert.equal(A.view(g.data, { dt: 'IDR' }).rincian.q, 'Rp 4.300.000 tunai'); assert.equal(A.view(g.data, { dt: 'tidak ada' }).rincian, null);
});

test('rincian mengikuti saringan (board 03.e): bagian yang disaring dulu, "Semua anggota" membuka sekeluarga; pilihan hilang bila saringan tidak mengurangi apa pun', () => {
  const g = D.get('rincian-satu'), r = A.view(g.data, g.ui).rincian, L = (x) => x.bagian.map((b) => b.l + ' ' + b.pressed);
  assert.deepEqual([r.v, r.q, r.dari, r.judul, r.panjang], ['Rp 42,5 jt', '0,02927 BTC', '90% dari seluruh BTC', 'Pemilik dan lokasi', false]);
  assert.deepEqual(L(r), ['Milik Azlan true', 'Semua anggota false']); assert.deepEqual(r.milik.map((m) => m.n + ' ' + m.s), ['Azlan 0,02927 BTC']);
  const s = A.view(g.data, Object.assign({}, g.ui, { semua: true })).rincian;
  assert.deepEqual([s.v, s.q, s.dari, s.milik.length], ['Rp 47,0 jt', '0,03237 BTC', '', 4]); assert.deepEqual(L(s), ['Milik Azlan false', 'Semua anggota true']);
  const lok = A.view(g.data, { dt: 'BTC', aL: 'Bybit' }).rincian; assert.deepEqual(L(lok), ['Di Bybit true', 'Semua lokasi false']); assert.equal(lok.dari, '72% dari seluruh BTC'); assert.equal(lok.milik.length, 4);
  const dua = A.view(g.data, { dt: 'BTC', aM: 'Al Ghafiqi', aL: 'Bybit' }).rincian; assert.deepEqual(L(dua), ['Milik Al Ghafiqi di Bybit true', 'Semua false']); assert.equal(dua.panjang, true);
  assert.equal(A.view(g.data, { dt: 'BTC', aM: 'Yumna' }).rincian.dari, '< 1% dari seluruh BTC');
  assert.equal(A.view(g.data, { dt: 'GFI', aM: 'Azlan' }).rincian.bagian, null, 'GFI hanya milik Azlan: tidak ada yang perlu dipilih');
});

test('fromState: saldo x harga (harga transaksi terakhir sebagai perkiraan), satuan, aset tanpa harga dihitung terpisah', () => {
  const T = (o) => Object.assign({ status: 'aktif', anggota_id: 'PM-001', lokasi_id: 'LK-001', jam: '09:00', sumber: 'manual' }, o);
  const state = { aset: HF.catalog.all(), anggota: [{ anggota_id: 'PM-001', nama: 'Azlan', aktif: true }], lokasi: [{ lokasi_id: 'LK-001', nama: 'Brankas' }], harga: {},
    transaksi: [T({ trx_id: 'a', tanggal: '2026-11-01', jenis: 'Saldo awal', aset_id: 'AS-EMAS', jumlah: 8 }), T({ trx_id: 'b', tanggal: '2026-11-02', jenis: 'Beli', aset_id: 'AS-EMAS', jumlah: 2, harga_per_unit: 2400000, harga_mata_uang: 'IDR' }),
      T({ trx_id: 'c', tanggal: '2026-11-03', jenis: 'Saldo awal', aset_id: 'AS-IDR', jumlah: 4300000 }), T({ trx_id: 'd', tanggal: '2026-11-03', jenis: 'Saldo awal', aset_id: 'AS-BTC', jumlah: 0.01 })] };
  const d = A.fromState(state, {}), v = A.view(d, {});
  assert.equal(d.tanpaHarga, 1); // BTC tanpa harga
  assert.equal(v.count, 3); assert.equal(v.total, 'Rp 28,3 jt'); // BTC tampil tanpa nilai, total tidak berubah
  const emas = v.groups.find((g) => g.k === 'Emas').rows[0]; assert.equal(emas.a, 'Emas fisik'); assert.equal(emas.p, 'Azlan'); assert.equal(emas.q, '10 g · '); assert.equal(emas.v, 'Rp 24,0 jt');
  assert.equal(v.groups.find((g) => g.k === 'Mata uang').rows[0].q, 'tunai · ');
  assert.equal(v.perluHarga, 1);
  assert.equal(v.groups.find((g) => g.k === 'Crypto').rows[0].q, '0,01 BTC · ', 'koin memakai kodenya, bukan "koin"');
});

test('nilai dolar: baris dan header kelas memakai kurs; tanpa kurs tidak ada teks dolar', () => {
  const v = A.view(D.get('default').data, {});
  const emas = v.groups.find((g) => g.k === 'Emas'); assert.match(emas.u, /^\$ [\d.]+$/); assert.match(emas.rows[0].u, /^\$ [\d.]+$/);
  assert.equal(v.groups.find((g) => g.k === 'Emas').rows.find((r) => r.a === 'PAXG').u, '$ 4.406'); // 71,6 jt (4 anggota digabung) / 16.250
  const tanpa = A.view(Object.assign({}, D.get('default').data, { kurs: undefined }), {});
  assert.equal(tanpa.groups[0].u, ''); assert.equal(tanpa.groups[0].rows[0].u, '');
});

test('total di atas daftar punya baris dolar', () => {
  assert.equal(A.view(D.get('default').data, {}).totalU, '$ 63.058'); // 1.024,7 jt / 16.250
  assert.equal(A.view(D.get('kosong').data, {}).totalU, '');
});

test('semua jenis di skema tampil di Aset; total Aset = total Beranda (Reksa dana, Properti, Lainnya dulu hilang)', () => {
  const KELAS = HF.schema.ENUM.kelas, SAT = { 'Reksa dana': 'unit', Properti: 'm²' };
  assert.deepEqual(A.CLS.slice().sort(), KELAS.slice().sort());
  const aset = KELAS.map((k, i) => ({ aset_id: 'T' + i, simbol: 'T' + i, nama: 'Tes ' + k, kelas: k, bentuk: 'Fisik', satuan: SAT[k] || 'unit', gram_per_unit: 1, mata_uang_harga: 'IDR', sumber_harga: 'manual', kunci_manual: true, status: 'aktif' }));
  const terakhir = {}; aset.forEach((a) => { terakhir[a.aset_id] = { harga: 1000000, mata_uang: 'IDR', status: 'manual', waktu: '2026-12-20 10:00' }; });
  const state = { aset, anggota: [{ anggota_id: 'PM-001', nama: 'Azlan', aktif: true }], lokasi: [{ lokasi_id: 'LK-001', nama: 'Rumah' }], harga: { terakhir },
    transaksi: aset.map((a, i) => ({ trx_id: 'x' + i, status: 'aktif', tanggal: '2026-12-01', jam: '09:00', sumber: 'manual', jenis: 'Saldo awal', anggota_id: 'PM-001', lokasi_id: 'LK-001', aset_id: a.aset_id, jumlah: 10 })) };
  const v = A.view(A.fromState(state, {}), {}), b = HF.beranda.fromState(state, { hariIni: '2026-12-22' });
  assert.equal(v.count, 8); assert.equal(v.total, 'Rp 80,0 jt');
  assert.equal(b.MX[0].reduce((x, y) => x + y, 0), 80, 'total Beranda');
  v.groups.forEach((g) => { assert.equal(g.rows.length, 1, g.k); assert.ok(g.paths && g.paths.length, 'ikon ' + g.k); });
  assert.equal(v.groups.find((g) => g.k === 'Reksa dana').rows[0].q, '10 unit · ');
  assert.equal(v.groups.find((g) => g.k === 'Properti').rows[0].q, '10 m² · ');
});

test('dimiliki tetapi tanpa harga: tetap tampil "Perlu diisi", tidak masuk total; jenis yang isinya hanya itu tidak menulis Rp 0', () => {
  const T = (o) => Object.assign({ status: 'aktif', anggota_id: 'PM-001', lokasi_id: 'LK-001', jam: '09:00', sumber: 'manual', tanggal: '2026-12-01', jenis: 'Saldo awal' }, o);
  const motor = { aset_id: 'M', simbol: 'Motor', nama: 'Motor', kelas: 'Lainnya', satuan: 'unit', sumber_harga: 'manual', status: 'aktif' };
  const state = { aset: HF.catalog.all().concat([motor, { ...motor, aset_id: 'H', nama: 'Lama', status: 'dihapus' }]), anggota: [{ anggota_id: 'PM-001', nama: 'Azlan', aktif: true }], lokasi: [{ lokasi_id: 'LK-001', nama: 'Rumah' }], harga: {},
    transaksi: [T({ trx_id: 'a', aset_id: 'AS-IDR', jumlah: 5000000 }), T({ trx_id: 'b', aset_id: 'M', jumlah: 1 })] };
  const v = A.view(A.fromState(state, {}), {}), g = v.groups.find((x) => x.k === 'Lainnya');
  assert.equal(v.total, 'Rp 5,0 jt'); assert.equal(v.count, 2); assert.equal(v.perlu, 'Motor belum punya harga, jadi belum masuk total.');
  assert.equal(g.v, '—'); assert.equal(g.share, 'belum dihitung'); assert.equal(g.rows[0].perlu, true); assert.equal(g.rows[0].v, '');
});

test('aset di daftar tanpa saldo disebut di bawah daftar, jenis yang belum tampil lebih dulu; hilang saat difilter atau semua dimiliki', () => {
  const state = { aset: HF.catalog.all(), anggota: [{ anggota_id: 'PM-001', nama: 'Azlan', aktif: true }], lokasi: [{ lokasi_id: 'LK-001', nama: 'Rumah' }], harga: {},
    transaksi: [{ trx_id: 'a', status: 'aktif', tanggal: '2026-12-01', jam: '09:00', jenis: 'Saldo awal', anggota_id: 'PM-001', lokasi_id: 'LK-001', aset_id: 'AS-BTC', jumlah: 1 }] };
  const d = A.fromState(state, {}), v = A.view(d, {});
  assert.equal(d.tanpaSaldo.length, state.aset.filter((a) => a.status === 'aktif').length - 1); const nama = d.tanpaSaldo.map((x) => x.n); assert.ok(!nama.includes('BTC'));
  assert.ok(nama.indexOf('BBRI') < nama.indexOf('ETH'), 'Saham (belum tampil) sebelum Crypto (sudah tampil)');
  assert.match(v.saldo.t, /^\d+ aset belum punya saldo$/); assert.match(v.saldo.s, /, dan \d+ lainnya\.$/);
  assert.equal(A.view(d, { aM: 'Azlan' }).saldo, null); assert.equal(A.view(Object.assign({}, d, { tanpaSaldo: [] }), {}).saldo, null);
  assert.equal(A.view(Object.assign({}, d, { tanpaSaldo: ['A', 'B', 'C', 'D'].map((n) => ({ n })) }), {}).saldo.s, 'A, B, C, D.', 'bukan "dan 1 lainnya"');
});

test('kartu belum punya saldo: pilihannya bisa dipilih di Catat (nama sama), satu aset langsung tanpa lembar', () => {
  require('../src/engine/catat-ctx.js');
  const state = { aset: HF.catalog.all().concat([{ aset_id: 'R', simbol: 'RUMAH', nama: 'Rumah Depok', kelas: 'Properti', satuan: 'unit', sumber_harga: 'manual', status: 'aktif' }]), anggota: [{ anggota_id: 'PM-001', nama: 'Azlan', aktif: true }], lokasi: [{ lokasi_id: 'LK-001', nama: 'Rumah' }], harga: {},
    transaksi: [{ trx_id: 'a', status: 'aktif', tanggal: '2026-12-01', jam: '09:00', jenis: 'Saldo awal', anggota_id: 'PM-001', lokasi_id: 'LK-001', aset_id: 'AS-BTC', jumlah: 1 }] };
  const d = A.fromState(state, {}), ctx = HF.catatCtx.fromState(state, HF.catatCtx.nowOf());
  d.tanpaSaldo.forEach((x) => assert.ok(ctx.assets[x.n], x.n + ' dikenal Catat'));
  assert.deepEqual(d.tanpaSaldo.find((x) => x.n === 'Rumah Depok'), { n: 'Rumah Depok', nm: '', c: 'Properti' });
  assert.equal(d.tanpaSaldo.find((x) => x.n === 'BBRI').c, 'Saham');
  assert.equal(A.view(d, {}).pilihSaldo, false); assert.equal(A.view(d, { pilihSaldo: true }).pilihSaldo, true);
  const satu = A.view(Object.assign({}, d, { tanpaSaldo: [{ n: 'BBRI', nm: 'Bank BRI', c: 'Saham' }] }), { pilihSaldo: true });
  assert.equal(satu.saldo.t, 'BBRI belum punya saldo'); assert.equal(satu.saldo.satu, 'BBRI'); assert.equal(satu.pilihSaldo, false);
});

test('menu bawah di atas isi layar yang sedang bergerak masuk, di bawah scrim: tombol Catat tidak tertutup saat pindah layar', () => {
  const css = require('node:fs').readFileSync(require('node:path').join(__dirname, '../docs/design/bundle.css'), 'utf8');
  const z = (sel) => { let v = 0; for (const m of css.matchAll(new RegExp('(?:^|\\})\\s*(?:/\\*[^*]*\\*/\\s*)?\\' + sel + '\\s*\\{([^}]*)\\}', 'gm'))) { const k = /z-index:\s*(\d+)/.exec(m[1]); if (k) v = +k[1]; } return v; };
  assert.match(css, /main\.hf-scroll \{ animation: hfPageIn/); // animasi ini yang membuat isi layar menjadi lapisan sendiri
  assert.ok(z('.hf-nav') > 0 && z('.hf-nav') < z('.hf-scrim'), z('.hf-nav') + ' < ' + z('.hf-scrim'));
  assert.match(css, /\.hf-nav \{ position: relative;/);
});
