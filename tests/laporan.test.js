// Nilai bulanan (engine/snapshot.js) dan Laporan dari data nyata (engine/laporan.js).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const J = (x) => JSON.parse(JSON.stringify(x));
const src = (p) => fs.readFileSync(path.join(__dirname, '..', 'src', p), 'utf8');
function E() {
  const ctx = vm.createContext({ console, Math, Date, Object, Array, String, Number, JSON, Intl, RegExp });
  ctx.globalThis = ctx;
  ['engine/format.js', 'engine/schema.js', 'engine/catalog.js', 'engine/aset-info.js', 'engine/ledger.js', 'engine/dates.js', 'engine/valuation.js', 'engine/piutang.js', 'engine/zakat.js',
    'engine/tren-garis.js', 'engine/beranda.js', 'engine/pengaturan.js', 'engine/snapshot.js', 'engine/laporan.js', 'engine/berkas.js'].forEach((f) => vm.runInContext(src(f), ctx, { filename: f }));
  return ctx.HF;
}
const T = (id, tgl, aset, q, ag) => ({ trx_id: id, tanggal: tgl, jenis: 'Saldo awal', anggota_id: ag || 'PM-001', aset_id: aset, lokasi_id: 'LK-001', jumlah: q, status: 'aktif' });
function state(H, extra) {
  return Object.assign({ serverWaktu: '2026-12-09 10:00', pengaturan: {}, aset: H.catalog.all(), piutang: [],
    anggota: [{ anggota_id: 'PM-001', nama: 'Azlan', aktif: true }, { anggota_id: 'PM-002', nama: 'Yumna', aktif: true }], lokasi: [{ lokasi_id: 'LK-001', nama: 'Brankas', aktif: true }],
    transaksi: [T('TX-1', '2026-10-05', 'AS-EMAS', 10), T('TX-2', '2026-11-20', 'AS-EMAS', 5, 'PM-002'), T('TX-3', '2026-12-02', 'AS-EMAS', 5)],
    harga: { terakhir: { 'AS-EMAS': { harga: 2000000, mata_uang: 'IDR', sumber: 'logam', waktu: '2026-12-01 01:00' } }, kursSeries: [] }, snapshot: [], riwayatNilai: [] }, extra || {});
}

test('Snapshot: bulan lalu dicatat sekali, saldo sampai akhir bulan saja (transaksi Desember tidak ikut)', () => {
  const H = E(), s = state(H);
  assert.equal(H.snapshot.perlu(s, [], '2026-12-01'), '2026-11');
  const rows = H.snapshot.buat(s, '2026-11', '2026-12-01 01:00');
  assert.equal(rows.reduce((a, r) => a + r.nilai_idr, 0), 15 * 2000000);
  assert.equal(H.snapshot.perlu(s, rows, '2026-12-15'), null);
  assert.equal(H.snapshot.perlu(state(H, { transaksi: [T('TX-1', '2026-12-05', 'AS-EMAS', 1)] }), [], '2026-12-06'), null); // belum ada transaksi sampai akhir November
});

test('Laporan nyata: kosong tanpa bulan tertutup; dengan Okt dan Nov tertutup batang Nov dan Des, judul "Desember 2026 (sampai 9 Des)"', () => {
  const H = E(), s0 = state(H);
  assert.equal(H.laporan.fromState(s0, {}).kosong, true);
  const okt = H.snapshot.buat(s0, '2026-10', '2026-11-01 01:00'), nov = H.snapshot.buat(s0, '2026-11', '2026-12-01 01:00');
  const s = state(H, { snapshot: okt.concat(nov) }), v = H.laporan.fromState(s, {});
  assert.equal(v.hasData, true);
  assert.deepEqual(J(v.bars.map((b) => b.l)), ['Nov', 'Des']);
  assert.deepEqual(J(v.bars.map((b) => b.t)), ['+10,0', '+10,0']);
  assert.equal(v.headLabel, 'Desember 2026 (sampai 9 Des)'); assert.equal(v.headValue, '+Rp 10,0 jt'); assert.equal(v.headPct, '↑ +33,3%');
  assert.deepEqual(J(v.months.map((m) => [m.m, m.v, m.c])), [['Nov 2026', 'Rp 30,0 jt', '+50,0%'], ['Okt 2026', 'Rp 20,0 jt', '—']]);
  assert.equal(v.now.rec, 'berjalan · dicatat 1 Jan');
  const az = H.laporan.fromState(s, { aM: 'Azlan' });
  assert.deepEqual(J(az.bars.map((b) => b.t)), ['0,0', '+10,0']);
  const b = H.laporan.bulan(s, '2026-11', {});
  assert.equal(b.title, 'November 2026'); assert.equal(b.delta, '↑ +50,0% dari Okt');
  assert.deepEqual(J(b.owners.map((o) => [o.n, o.p])), [['Azlan', '67%'], ['Yumna', '33%']]);
});

test('Laporan: bulan dari import tampil "import" dan rinciannya tanpa per anggota', () => {
  const H = E(), s = state(H, { riwayatNilai: [{ tanggal: '2026-09-01', anggota_id: '', total_idr: 18000000, total_usd: '' }], snapshot: H.snapshot.buat(state(H), '2026-10', '2026-11-01 01:00') });
  const v = H.laporan.fromState(s, {});
  assert.deepEqual(J(v.months.map((m) => [m.m, m.c, m.rec])), [['Okt 2026', '+11,1%', 'Tercatat 1 Nov'], ['Sep 2026', 'import', 'Dari file import']]);
  assert.equal(H.laporan.bulan(s, '2026-09', {}).imp, true);
});

test('Laporan: Riwayat bulanan ikut anggota dan USD, bulan import tanpa rincian anggota, jumlah batang di kaki diagram', () => {
  const H = E(), harga = (kurs) => ({ terakhir: state(H).harga.terakhir, kursSeries: [{ tanggal: '2026-12-01', harga: kurs }] }), s0 = state(H, { harga: harga(20000) });
  const okt = H.snapshot.buat(s0, '2026-10', '2026-11-01 01:00'), nov = H.snapshot.buat(s0, '2026-11', '2026-12-01 01:00');
  const s = state(H, { harga: harga(16000), snapshot: okt.concat(nov), riwayatNilai: [{ tanggal: '2026-09-01', anggota_id: '', total_idr: 18000000, total_usd: '' }] });
  const baris = (v) => J(v.months.map((m) => [m.m, m.v, m.c]));
  const semua = H.laporan.fromState(s, {});
  assert.equal(semua.jmlLabel, '3 bulan terakhir'); assert.equal(semua.jmlNilai, '+Rp 22,0 jt'); assert.equal(semua.now.v, 'Rp 40,0 jt');
  assert.deepEqual(J(semua.bars.map((b) => b.t)), ['+2,0', '+10,0', '+10,0']);
  // Azlan: Okt 10 g, Nov 10 g, Des 15 g; bulan pertama setelah import tidak punya pembanding
  const az = H.laporan.fromState(s, { aM: 'Azlan' });
  assert.deepEqual(baris(az), [['Nov 2026', 'Rp 20,0 jt', '0%'], ['Okt 2026', 'Rp 20,0 jt', '—'], ['Sep 2026', '—', 'import']]);
  assert.equal(az.months[2].rec, 'Dari file import, tanpa rincian anggota'); assert.equal(az.now.v, 'Rp 30,0 jt');
  assert.equal(az.jmlLabel, '2 bulan terakhir'); assert.equal(az.jmlNilai, '+Rp 10,0 jt');
  // bulan tanpa perubahan: tanpa tanda dan tanpa panah
  const tetap = H.laporan.fromState(s, { aM: 'Azlan', bsel: 0 });
  assert.deepEqual([tetap.headValue, tetap.headPct, tetap.headPctCls], ['Rp 0', '0%', 'hf-delta hf-delta-flat']);
  // USD: bulan tercatat memakai nilai USD saat dicatat (kurs 20.000), juga untuk satu anggota; bulan import tanpa nilai USD memakai kurs hari ini (16.000)
  const usd = H.laporan.fromState(s, { usd: true }), azU = H.laporan.fromState(s, { usd: true, aM: 'Azlan' });
  assert.deepEqual(baris(usd), [['Nov 2026', '$ 1.500', '+50,0%'], ['Okt 2026', '$ 1.000', '−11,1%'], ['Sep 2026', '$ 1.125', 'import']]);
  assert.equal(usd.now.v, '$ 2.500'); assert.equal(usd.jmlNilai, '+$ 1.375');
  assert.deepEqual(baris(azU).slice(0, 2), [['Nov 2026', '$ 1.000', '0%'], ['Okt 2026', '$ 1.000', '—']]); assert.equal(azU.now.v, '$ 1.875');
  // triwulan: label jumlah menyebut triwulan yang tampil
  assert.equal(H.laporan.fromState(s, { per: 'triwulan' }).jmlLabel, 'Q4');
});

test('Beranda nyata: grafik kecil dan "dari bulan lalu" dari nilai bulanan Laporan; kurang dari 2 bulan tidak tampil', () => {
  const H = E(), s0 = state(H);
  const satu = H.beranda.fromState(s0, { hariIni: '2026-12-09' }); // hanya bulan berjalan
  assert.equal(satu.spark, undefined); assert.equal(H.beranda.view(satu, { mode: 'anggota', sel: null }).tren, null);
  const okt = H.snapshot.buat(s0, '2026-10', '2026-11-01 01:00'), nov = H.snapshot.buat(s0, '2026-11', '2026-12-01 01:00');
  const d = H.beranda.fromState(state(H, { snapshot: okt.concat(nov) }), { hariIni: '2026-12-09' });
  assert.deepEqual(J(d.spark), [20, 30, 40]); // Okt 10 g, Nov 15 g, Des 20 g x Rp 2 jt
  assert.deepEqual(J(d.sparkPeriode), ['2026-10', '2026-11', '2026-12']);
  assert.equal(d.delta, '+33,3% dari Nov'); assert.equal(d.deltaArah, 'up');
  const v = H.beranda.view(d, { mode: 'anggota', sel: null });
  assert.deepEqual(J(v.tren.titik.map((p) => p.bulan + ' ' + p.tag)), ['Okt Rp 20,0 jt', 'Nov Rp 30,0 jt', 'Des +Rp 10,0 jt']); assert.deepEqual(J(v.tren.garis.y), [86, 49, 12]);
  // turun: Desember lebih kecil dari November
  const turun = state(H, { snapshot: okt.concat(nov), transaksi: state(H).transaksi.concat([{ trx_id: 'TX-9', tanggal: '2026-12-05', jenis: 'Keluar', anggota_id: 'PM-001', aset_id: 'AS-EMAS', lokasi_id: 'LK-001', jumlah: 10, status: 'aktif' }]) });
  const dt = H.beranda.fromState(turun, { hariIni: '2026-12-09' });
  assert.equal(dt.delta, '−33,3% dari Nov'); assert.equal(dt.deltaArah, 'down');
});

test('Beranda nyata: grafik belum ada (semua transaksi bulan ini) menampilkan "Grafik mulai 1 <bulan depan>"', () => {
  const H = E(), s = state(H, { transaksi: [T('TX-1', '2026-12-02', 'AS-EMAS', 5)] });
  const d = H.beranda.fromState(s, { hariIni: '2026-12-09' });
  assert.equal(d.spark, undefined); assert.equal(d.sparkMulai, 'Grafik mulai 1 Jan');
  // ada transaksi bulan lalu: Snapshot November segera dicatat, jadi tidak ada janji tanggal
  assert.equal(H.beranda.fromState(state(H, { transaksi: [T('TX-1', '2026-11-20', 'AS-EMAS', 5)] }), { hariIni: '2026-12-09' }).sparkMulai, undefined);
});

test('Rincian bulan dalam USD memakai kurs bulan itu; bulan import tanpa USD memakai kurs hari ini; export membawa kolom dan baris USD', () => {
  const H = E(), harga = (k) => ({ terakhir: state(H).harga.terakhir, kursSeries: [{ waktu: '2026-12-01 01:00', harga: k }] });
  const nov = H.snapshot.buat(state(H, { harga: harga(20000) }), '2026-11', '2026-12-01 01:00');
  const s = state(H, { harga: harga(16000), snapshot: nov, riwayatNilai: [{ tanggal: '2026-09-01', anggota_id: '', total_idr: 16000000, total_usd: '' }] });
  const rp = H.laporan.bulan(s, '2026-11', {}), us = H.laporan.bulan(s, '2026-11', { usd: true });
  assert.equal(rp.v, 'Rp 30,0 jt'); assert.equal(rp.lain, '$ 1.500');
  assert.equal(us.v, '$ 1.500'); assert.equal(us.lain, 'Rp 30,0 jt'); assert.deepEqual(J(us.owners.map((o) => o.v)), ['$ 1.000', '$ 500']);
  assert.equal(H.laporan.bulan(s, '2026-09', {}).lain, '$ 1.000 · kurs hari ini');
  assert.equal(H.laporan.bulan(state(H, { snapshot: H.snapshot.buat(state(H), '2026-11', '2026-12-01 01:00') }), '2026-11', { usd: true }).v, 'Rp 30,0 jt'); // tanpa kurs sama sekali: tetap Rupiah
  const n = H.berkas.dataLengkap(s).filter((x) => x.name === 'Nilai bulanan')[0];
  assert.deepEqual(J(n.head), ['Bulan', 'Total (IDR)', 'Sumber', 'Total (USD)']); assert.deepEqual(J(n.rows), [['2026-09', 16000000, 'Import', ''], ['2026-11', 30000000, 'Otomatis', 1500]]);
  const r = H.berkas.ringkasan(s, { periode: 'November 2026', anggota: 'Azlan' }, '2026-12-09');
  assert.deepEqual(J(r.sheets[0].rows[3]), ['Total akhir (USD)', 1000]); assert.match(H.berkas.pdfHtml(r, {}), /<div>\$ 1\.000<\/div>/);
});
