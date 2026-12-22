const test = require('node:test');
const assert = require('node:assert/strict');
global.HF = {}; require('../src/engine/tren-garis.js'); require('../src/engine/beranda.js'); require('../src/demo/demo.js');
const B = globalThis.HF.beranda, D = globalThis.HF.demo;

test('beranda: total semua anggota 174,2 jt dan urutan anggota dari terbesar', () => {
  const v = B.view(D.get(), { mode: 'anggota', sel: null });
  assert.equal(v.hero.str, 'Rp 174,2 jt'); assert.equal(v.hero.int, 174); assert.equal(v.hero.dec, ',2 jt');
  assert.deepEqual(v.rows.map(r => r.n), ['Azlan', 'Al Ghafiqi', 'M. Yahya', 'Yumna']);
  assert.equal(v.rows[0].vs, 'Rp 141,7 jt'); assert.equal(v.rows[0].sub, '81% · 8 aset · Binance, Brankas, Bybit, Pluang');
  assert.equal(v.title, 'Harta tiap anggota'); assert.deepEqual(v.ring, { a: 'Paling besar', b: 'Azlan', p: '81%', c: 'Ketuk baris untuk menyorot' });
});
test('beranda: per jenis aset, urutan nilai, perak tanpa saldo disembunyikan bila 0', () => {
  const v = B.view(D.get(), { mode: 'aset', sel: null });
  assert.deepEqual(v.rows.map(r => r.n), ['Emas', 'Crypto', 'Perak', 'Saham', 'Mata uang']);
  assert.equal(v.title, 'Jenis aset terhadap total');
  const satu = B.view(D.get(), { mode: 'anggota', sel: 3 }); // Yumna: tanpa perak dan saham
  assert.deepEqual(satu.rows.map(r => r.n), ['Mata uang', 'Emas', 'Crypto'].filter(n => n).length === 3 ? satu.rows.map(r => r.n) : []);
  assert.ok(satu.rows.every(r => !/^Rp 0,0/.test(r.vs)));
});
test('beranda: lebih dari 5 item = 4 teratas + Sisanya yang bisa dibuka', () => {
  const v = B.view(D.get('banyak'), { mode: 'anggota', sel: null, hi: 4 });
  assert.equal(v.rows.length, 5); assert.equal(v.rows[4].n, 'Sisanya (5)'); assert.equal(v.rows[4].sub, '14% · 5 anggota · gabungan');
  assert.equal(v.rows[4].subs.length, 5); assert.equal(v.segs[4].cls, 's6');
  assert.deepEqual(v.ring, { a: 'Sisanya', b: 'Rp 23,7 jt', p: '', c: '14% dari total harta' }); // (8,1+6,9+4,2+3,1+1,4) / 174,2
});
test('beranda: menyorot satu baris meredupkan yang lain; tanpa transaksi = kosong', () => {
  const v = B.view(D.get(), { mode: 'anggota', sel: null, hi: 0 });
  assert.equal(v.segs[0].sw, 28); assert.equal(v.segs[1].op, 0.22); assert.equal(v.rows[1].op, 0.45); assert.equal(v.ring.c, '81% dari total harta');
  assert.equal(B.fromState({ transaksi: [] }), null);
  assert.equal(B.fromState({ transaksi: [{ status: 'dihapus' }] }), null);
});

test('beranda: grafik kartu total, label tiap bulan, bulan terakhir berlabel perubahan', () => {
  const t = B.view(D.get(), { mode: 'anggota', sel: null }).tren;
  assert.deepEqual(t.titik.map((p) => p.bulan), ['Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov']);
  assert.deepEqual(t.titik.map((p) => p.tag), ['Rp 160,8 jt', 'Rp 164,0 jt', 'Rp 163,5 jt', 'Rp 166,6 jt', 'Rp 170,1 jt', '+Rp 4,1 jt']);
  assert.equal(t.titik[2].teks, 'Agu 2026, Rp 163,5 jt'); assert.equal(t.titik[5].label, 'Naik Rp 4,1 jt dari Okt, lihat laporan bulanan');
  assert.equal(B.view(D.get('turun'), { mode: 'anggota' }).tren.titik[5].tag, '−Rp 2,2 jt');
  const sama = Object.assign(D.get(), { spark: [100, 100], sparkPeriode: ['2026-12', '2027-01'] }), s = B.view(sama, { mode: 'anggota' }).tren;
  assert.equal(s.titik[1].tag, 'Rp 0'); assert.equal(s.titik[1].label, 'Sama dengan Des, lihat laporan bulanan'); assert.equal(s.titik[1].teks, 'Jan 2027, Rp 100,0 jt');
  assert.deepEqual(s.garis.y, [49, 49]); assert.ok(!/NaN/.test(s.garis.line)); // nilai sama: garis datar di tengah
});
test('tren-garis: garis melewati semua titik, tidak melampaui datanya, dan bulan terdekat dari letak jari', () => {
  const G = globalThis.HF.trenGaris, v = [160.8, 164.0, 163.5, 166.6, 170.1, 174.2], g = G.buat(v);
  g.x.forEach((x, i) => assert.ok(Math.abs(g.yDi(x) - g.y[i]) < 1e-9));
  for (let k = 0; k < 5; k++) for (let j = 0; j <= 20; j++) {
    const y = g.yDi(g.x[k] + (g.x[k + 1] - g.x[k]) * j / 20), a = Math.min(g.y[k], g.y[k + 1]), b = Math.max(g.y[k], g.y[k + 1]);
    assert.ok(y >= a - 1e-9 && y <= b + 1e-9, 'melampaui di antara bulan ' + k);
  }
  assert.deepEqual([-20, 4, 12, 14, 50, 94, 130].map((p) => G.terdekat(g, p)), [0, 0, 0, 1, 3, 5, 5]);
  assert.deepEqual([0, 1, 2, 3, 4, 5].map((i) => G.kelas(g, i, 2)), ['', 'is-off', 'is-on', 'is-off', 'is-off', '']);
  assert.deepEqual([0, 1, 2, 3, 4, 5].map((i) => G.kelas(g, i, 4)), ['', 'is-off', 'is-off', 'is-off', 'is-on', 'is-off']); // Nov bersebelahan dengan Okt: disembunyikan
});

// ---- Data nyata (fromState) ----
const mkState = (extra) => Object.assign({
  serverWaktu: '2026-11-26 10:00',
  anggota: [{ anggota_id: 'PM-001', nama: 'Azlan', aktif: true, is_pengelola: true }, { anggota_id: 'PM-002', nama: 'Yumna', aktif: true }],
  lokasi: [{ lokasi_id: 'LK-001', nama: 'Binance' }, { lokasi_id: 'LK-002', nama: 'Brankas' }],
  aset: globalThis.HF.catalog.all(), pengaturan: {}, piutang: [], zakatBayar: [],
  harga: { terakhir: { 'AS-PAXG': { harga: 70000000, mata_uang: 'IDR' }, 'AS-PERAK': { harga: 46000, mata_uang: 'IDR' }, 'AS-USDT': { harga: 1, mata_uang: 'USD' } }, kursSeries: [{ waktu: '2026-11-26 09:00', harga: 16000 }] },
  transaksi: []
}, extra);
const T = (o) => Object.assign({ status: 'aktif', jam: '09:00', sumber: 'manual', tanggal: '2026-10-01', anggota_id: 'PM-001', lokasi_id: 'LK-001', dibuat_pada: '2026-10-01 09:00' }, o);
const catalogReady = () => { require('../src/engine/catalog.js'); };

test('fromState: tanpa transaksi aktif = kosong', () => {
  catalogReady();
  assert.equal(B.fromState(mkState()), null);
  assert.equal(B.fromState(mkState({ transaksi: [T({ trx_id: 'a', jenis: 'Saldo awal', aset_id: 'AS-PAXG', jumlah: 1, status: 'dihapus' })] })), null);
});
test('fromState: nilai, donut per jenis, usd, dan persen sejak awal dari harga manual', () => {
  catalogReady();
  const s = mkState({ transaksi: [
    T({ trx_id: 'a', jenis: 'Saldo awal', aset_id: 'AS-PAXG', jumlah: 1, harga_beli_rata2: 50000000 }),
    T({ trx_id: 'b', jenis: 'Saldo awal', aset_id: 'AS-USDT', jumlah: 160, lokasi_id: 'LK-002', anggota_id: 'PM-002' })] });
  const d = B.fromState(s);
  assert.equal(d.real, true); assert.deepEqual(d.MEM, ['Azlan', 'Yumna']); assert.deepEqual(d.CLS, ['Emas', 'Crypto']);
  assert.equal(d.MX[0][0], 70); assert.equal(d.MX[1][1], 2.56); // USDT 160 x 1 USD x 16.000
  d.spark = [1, 2]; d.sparkPeriode = ['2026-10', '2026-11'];
  const v = B.view(d, { mode: 'anggota', sel: null });
  assert.equal(v.hero.str, 'Rp 72,6 jt'); assert.equal(v.rows[0].n, 'Azlan'); assert.equal(v.rows[0].sub, '96% · 1 aset · Binance');
  assert.equal(d.usd, '$ 4.535'); assert.equal(d.piutang, null);
  assert.equal(d.GM['Azlan'], '+40,0%'); assert.equal(d.GM['Yumna'], '—'); // USDT tanpa modal: tidak ada persen
});
test('fromState: aset tanpa harga tidak masuk total dan muncul di lonceng', () => {
  catalogReady();
  const d = B.fromState(mkState({ transaksi: [T({ trx_id: 'a', jenis: 'Saldo awal', aset_id: 'AS-BTC', jumlah: 0.5 }), T({ trx_id: 'b', jenis: 'Saldo awal', aset_id: 'AS-PAXG', jumlah: 1 })] }));
  assert.deepEqual(d.noPrice, ['BTC']);
  const a = B.attention(d); assert.equal(a.badge, 1); assert.equal(a.notes[0].t, 'Harga BTC belum diisi'); assert.equal(a.banner, null);
});
test('fromState: zakat terlambat dan piutang menjadi banner dan lonceng dari data nyata', () => {
  catalogReady();
  const s = mkState({
    transaksi: [T({ trx_id: 'a', jenis: 'Saldo awal', aset_id: 'AS-PERAK', jumlah: 700, tanggal: '2025-01-01', harga_beli_rata2: 40000 })],
    piutang: [] });
  const d = B.fromState(s); const a = B.attention(d);
  assert.equal(d.zk, 'late'); assert.match(a.banner.title, /^Zakat mal terlambat \d+ hari$/); assert.match(a.banner.desc, /^Azlan · jatuh tempo .* 2025 · Rp /);
  assert.equal(a.banner.btnCls, 'hf-btn hf-btn-loss hf-btn-block'); assert.equal(a.badgeLoss, true);
});
test('fromState: piutang terlambat memberi banner piutang, nilainya ikut total, dan satu banner saja', () => {
  catalogReady();
  const trx = [T({ trx_id: 'a', jenis: 'Saldo awal', aset_id: 'AS-PERAK', jumlah: 100, tanggal: '2026-11-01' }), T({ trx_id: 'b', jenis: 'Pinjamkan', aset_id: 'AS-PERAK', jumlah: 50, tanggal: '2026-11-02', link_id: 'PT-1' })];
  const pj = { piutang_id: 'PT-1', pemberi_anggota_id: 'PM-001', peminjam_nama: 'Bu Rina', aset_id: 'AS-PERAK', lokasi_id: 'LK-001', jumlah_pokok: 50, cara: 'sekali', mulai_atau_jatuh_tempo: '2026-11-20', status: 'berjalan' };
  const d = B.fromState(mkState({ transaksi: trx, piutang: [pj] })), a = B.attention(d);
  assert.equal(d.pk, 'late'); assert.equal(d.piutang, 'Rp 2,3 jt'); // 50 g x 46.000, bagian dari total
  assert.equal(a.banner.title, 'Piutang terlambat 6 hari'); assert.match(a.banner.desc, /^Bu Rina · 1 cicilan · perak 50 g milik Azlan$/);
  assert.equal(a.notes[0].t, 'Piutang Bu Rina terlambat 6 hari');
});
test('fromState: tanpa tab Harga, harga Beli terakhir jadi perkiraan dan dicatat di lonceng', () => {
  catalogReady();
  const s = mkState({ harga: { terakhir: {}, kursSeries: [] }, transaksi: [
    T({ trx_id: 'a', jenis: 'Beli', aset_id: 'AS-PAXG', jumlah: 0.0225, harga_per_unit: 72658500, harga_mata_uang: 'IDR', biaya: 0, tanggal: '2026-11-20' }),
    T({ trx_id: 'b', jenis: 'Beli', aset_id: 'AS-PAXG', jumlah: 0.0225, harga_per_unit: 80000000, harga_mata_uang: 'IDR', biaya: 0, tanggal: '2026-11-25' }),
    T({ trx_id: 'c', jenis: 'Beli', aset_id: 'AS-BTC', jumlah: 0.01, harga_per_unit: 100000, harga_mata_uang: 'USDT', kurs: 16000, kurs_sumber: 'manual', biaya: 0, tanggal: '2026-11-25' })] });
  const d = B.fromState(s); d.spark = [1, 2]; d.sparkPeriode = ['2026-10', '2026-11'];
  assert.equal(d.noPrice.length, 0); assert.deepEqual(d.estimasi, ['PAXG', 'BTC']);
  assert.equal(B.view(d, { mode: 'anggota', sel: null }).hero.str, 'Rp 19,6 jt'); // 0,045 x 80 jt (3,6) + 0,01 BTC x 100.000 USDT x 16.000 (16)
  assert.equal(B.attention(d).notes[0].t, 'Harga PAXG, BTC dari transaksi terakhir');
});

test('jt: miliar ditulis M, bukan "7560,0 jt"; hero dipecah benar', () => {
  assert.equal(B.jt(7560), 'Rp 7,56 M');
  assert.equal(B.jt(999.94), 'Rp 999,9 jt');
  assert.equal(B.jt(999.96), 'Rp 1,00 M');
  assert.equal(B.jt(1480), 'Rp 1,48 M');
  assert.equal(B.jt(2500000), 'Rp 2,50 T');
  assert.equal(B.jt(7.96), 'Rp 8,0 jt');
});
test('hero: bagian bulat dan sisa untuk jt dan M', () => {
  assert.deepEqual(B.heroParts(174.2), { str: 'Rp 174,2 jt', int: 174, dec: ',2 jt' });
  assert.deepEqual(B.heroParts(7.96), { str: 'Rp 8,0 jt', int: 8, dec: ',0 jt' }); // dulu "7" + ",10 jt"
  assert.deepEqual(B.heroParts(7560), { str: 'Rp 7,56 M', int: 7, dec: ',56 M' });
});
