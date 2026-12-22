const test = require('node:test');
const assert = require('node:assert/strict');
global.HF = {};
['format', 'schema', 'catalog', 'aset-info', 'ledger', 'valuation', 'piutang', 'zakat', 'beranda', 'aset'].forEach((f) => require('../src/engine/' + f + '.js'));
require('../src/demo/aset-demo.js');
const A = globalThis.HF.aset, D = globalThis.HF.asetDemo;

test('demo default = board: 9 posisi, Rp 174,2 jt; kategori urut nilai; Milik N anggota digabung', () => {
  const g = D.get('default'), v = A.view(g.data, g.ui);
  assert.equal(v.count, 9); assert.equal(v.total, 'Rp 174,2 jt');
  assert.deepEqual(v.groups.map((x) => x.k + ' ' + x.share), ['Emas 52%', 'Crypto 27%', 'Perak 9%', 'Saham 8%', 'Mata uang 4%']);
  const paxg = v.groups[0].rows[0]; assert.equal(paxg.a, 'PAXG'); assert.equal(paxg.p, 'Milik 4 anggota'); assert.equal(paxg.q, ''); assert.equal(paxg.v, 'Rp 71,6 jt');
  assert.equal(v.pills.map((p) => p.l).join(','), 'Semua,Azlan,Al Ghafiqi,M. Yahya,Yumna');
});

test('demo satu anggota dan filter lokasi: jumlah tampil, total mengikuti, pilihan lokasi memuat nilai', () => {
  const g = D.get('satu'), v = A.view(g.data, g.ui);
  assert.equal(v.groups[0].rows[0].q, '0,52 token'); assert.equal(v.groups[0].rows[0].p, '');
  const bin = A.view(g.data, { aM: 'Azlan', aL: 'Binance' });
  assert.deepEqual(bin.groups.map((x) => x.k), ['Emas', 'Crypto']); assert.equal(bin.lokLabel, 'Binance');
  assert.ok(v.lokOpts.every((o) => !('v' in o)), 'menu Lokasi tanpa angka nominal');
  assert.equal(A.view(D.get('kosong').data, {}).empty, true); assert.equal(A.view(D.get('kosong').data, {}).totalU, '', 'kosong: tanpa $ 0,00');
});

test('fromState: saldo x harga (harga transaksi terakhir sebagai perkiraan), satuan, aset tanpa harga dihitung terpisah', () => {
  const T = (o) => Object.assign({ status: 'aktif', anggota_id: 'PM-001', lokasi_id: 'LK-001', jam: '09:00', sumber: 'manual' }, o);
  const state = { aset: HF.catalog.all(), anggota: [{ anggota_id: 'PM-001', nama: 'Azlan', aktif: true }], lokasi: [{ lokasi_id: 'LK-001', nama: 'Brankas' }], harga: {},
    transaksi: [T({ trx_id: 'a', tanggal: '2026-11-01', jenis: 'Saldo awal', aset_id: 'AS-EMAS', jumlah: 8 }), T({ trx_id: 'b', tanggal: '2026-11-02', jenis: 'Beli', aset_id: 'AS-EMAS', jumlah: 2, harga_per_unit: 2400000, harga_mata_uang: 'IDR' }),
      T({ trx_id: 'c', tanggal: '2026-11-03', jenis: 'Saldo awal', aset_id: 'AS-IDR', jumlah: 4300000 }), T({ trx_id: 'd', tanggal: '2026-11-03', jenis: 'Saldo awal', aset_id: 'AS-BTC', jumlah: 0.01 })] };
  const d = A.fromState(state, {}), v = A.view(d, {});
  assert.equal(d.tanpaHarga, 1); // BTC tanpa harga
  assert.equal(v.count, 2); assert.equal(v.total, 'Rp 28,3 jt');
  const emas = v.groups.find((g) => g.k === 'Emas').rows[0]; assert.equal(emas.a, 'Emas fisik'); assert.equal(emas.p, 'Azlan'); assert.equal(emas.q, '10 g · '); assert.equal(emas.v, 'Rp 24,0 jt');
  assert.equal(v.groups.find((g) => g.k === 'Mata uang').rows[0].q, 'tunai · ');
  assert.equal(v.perluHarga, 1);
});

test('nilai dolar: baris dan header kelas memakai kurs; tanpa kurs tidak ada teks dolar', () => {
  const v = A.view(D.get('default').data, {});
  const emas = v.groups.find((g) => g.k === 'Emas'); assert.match(emas.u, /^\$ [\d.]+$/); assert.match(emas.rows[0].u, /^\$ [\d.]+$/);
  assert.equal(v.groups.find((g) => g.k === 'Emas').rows.find((r) => r.a === 'PAXG').u, '$ 4.361'); // 71,6 jt (4 anggota digabung) / 16.420
  const tanpa = A.view(Object.assign({}, D.get('default').data, { kurs: undefined }), {});
  assert.equal(tanpa.groups[0].u, ''); assert.equal(tanpa.groups[0].rows[0].u, '');
});

test('total di atas daftar punya baris dolar', () => {
  assert.equal(A.view(D.get('default').data, {}).totalU, '$ 10.609'); // 174,2 jt / 16.420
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
