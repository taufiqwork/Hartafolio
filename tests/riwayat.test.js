const test = require('node:test');
const assert = require('node:assert/strict');
global.HF = {};
['format', 'schema', 'catalog', 'aset-info', 'ledger', 'kurs', 'riwayat'].forEach((f) => require('../src/engine/' + f + '.js'));
require('../src/demo/riwayat-demo.js');
const R = globalThis.HF.riwayat, Dm = globalThis.HF.riwayatDemo;

const T = (o) => Object.assign({ status: 'aktif', jam: '09:00', sumber: 'manual', anggota_id: 'PM-001', lokasi_id: 'LK-001', dibuat_pada: '2026-11-01 09:00' }, o);
const state = (trx) => ({ aset: HF.catalog.all(), anggota: [{ anggota_id: 'PM-001', nama: 'Azlan' }, { anggota_id: 'PM-002', nama: 'Yumna' }],
  lokasi: [{ lokasi_id: 'LK-001', nama: 'Binance' }, { lokasi_id: 'LK-002', nama: 'Bybit' }], harga: {}, transaksi: trx });

test('format baris: tanda, satuan, label hari', () => {
  assert.equal(R.qtext('Beli', 0.0225, 'token'), '+0,0225');
  assert.equal(R.qtext('Keluar', 15.3, 'gram'), '−15,3 g');
  assert.equal(R.qtext('Jual', 1, 'lot'), '−1 lot');
  assert.equal(R.qtext('Pindah', 0.002, 'koin'), '0,002');
  assert.equal(R.dayLabel('2026-11-09', '2026-11-09'), 'Hari ini · 9 Nov 2026');
  assert.equal(R.dayLabel('2026-11-08', '2026-11-09'), 'Kemarin · 8 Nov 2026');
  assert.equal(R.dayLabel('2026-09-20', '2026-11-09'), '20 Sep 2026');
  assert.equal(R.dayLabel('2026-05-20', '2026-11-09'), '20 Mei 2026');
  assert.equal(R.ringkas(1560000), 'Rp 1,56 jt'); assert.equal(R.ringkas(980000), 'Rp 0,98 jt'); assert.equal(R.ringkas(11900000), 'Rp 11,9 jt'); assert.equal(R.ringkas(7560000000), 'Rp 7,56 M');
});

test('fromState: Beli, Pindah anggota dan lokasi, terbaru di atas, nilai dari harga transaksi', () => {
  const d = R.fromState(state([
    T({ trx_id: 'a', tanggal: '2026-11-02', jenis: 'Beli', aset_id: 'AS-EMAS', jumlah: 1, harga_per_unit: 2240000, harga_mata_uang: 'IDR' }),
    T({ trx_id: 'b', tanggal: '2026-11-03', jenis: 'Pindah', aset_id: 'AS-PAXG', jumlah: 0.0225, anggota_tujuan_id: 'PM-002' }),
    T({ trx_id: 'c', tanggal: '2026-11-03', jam: '10:00', jenis: 'Pindah', aset_id: 'AS-BTC', jumlah: 0.002, lokasi_tujuan_id: 'LK-002' }),
    T({ trx_id: 'x', tanggal: '2026-11-04', jenis: 'Keluar', aset_id: 'AS-EMAS', jumlah: 1, status: 'dihapus' })]), { hariIni: '2026-11-09' });
  assert.deepEqual(d.days.map((x) => x.d), ['4 Nov 2026', '3 Nov 2026', '2 Nov 2026']);
  const rows = d.days[1].rows;
  assert.equal(rows[0].j + '|' + rows[0].mem + '|' + rows[0].loc, 'Pindah lokasi|Azlan|Binance → Bybit'); // jam 10.00 lebih baru
  assert.equal(rows[1].j + '|' + rows[1].mem, 'Pindah anggota|Azlan → Yumna');
  const beli = d.days[2].rows[0];
  assert.equal(beli.a, 'Emas fisik'); assert.equal(beli.q, '+1 g'); assert.equal(beli.v, 'Rp 2,24 jt');
  assert.equal(R.view(d, {}).days.length, 2); // yang dihapus tidak tampil di daftar
  assert.equal(R.view(d, {}).delLabel, 'Terhapus (1)');
});

test('view: filter anggota, jenis, bulan, cari, kosong dan tidak cocok', () => {
  const g = Dm.get('default'), v0 = R.view(g.data, g.ui);
  assert.equal(v0.days.reduce((n, x) => n + x.rows.length, 0), 13);
  const jenis = (j) => R.view(g.data, { sel: { Jenis: j } }).days.reduce((n, x) => n + x.rows.length, 0);
  assert.equal(jenis('Piutang'), 5); assert.equal(jenis('Pindah'), 2); assert.equal(jenis('Beli'), 2);
  assert.equal(R.view(g.data, { sel: { Anggota: 'Al Ghafiqi' } }).days.reduce((n, x) => n + x.rows.length, 0), 2); // Jual BBCA dan Pindah anggota tujuan
  assert.equal(R.view(g.data, { sel: { Bulan: 'Mei 2026' } }).days.length, 1);
  assert.equal(R.view(g.data, { q: 'bbca' }).days.length, 1);
  assert.equal(R.view(g.data, { q: 'zzz' }).noMatch, true);
  assert.equal(R.view(Dm.get('kosong').data, {}).kosong, true);
});

test('view: sheet detail, hapus lokal dan toast', () => {
  const g = Dm.get('terhapus'), v = R.view(g.data, g.ui);
  assert.equal(v.toast, 'Transaksi dihapus'); assert.equal(v.hasDel, true); assert.equal(v.delLabel, 'Terhapus (1)');
  const s = R.view(Dm.get('detail-zakat').data, Dm.get('detail-zakat').ui).sheet;
  assert.equal(s.title, 'Zakat · Perak fisik'); assert.ok(s.det.some((x) => x.k === 'Untuk haul' && x.href));
  const real = R.fromState(state([T({ trx_id: 'a', tanggal: '2026-11-02', jenis: 'Beli', aset_id: 'AS-EMAS', jumlah: 1, harga_per_unit: 2240000, bukti: 'https://drive.google.com/file/d/1/view', catatan: 'c' })]), { hariIni: '2026-11-09' });
  const sh = R.view(real, { sheet: 'a' }).sheet.det;
  assert.deepEqual(sh.filter((x) => x.k === 'Bukti').map((x) => [x.v, x.ext]), [['1 foto', true]]);
  // Baris Waktu: tanggal dan jam (14:20 -> 14.20); tanpa jam (import tanpa jam) hanya tanggal.
  const wj = R.fromState(state([T({ trx_id: 'w', tanggal: '2026-11-02', jam: '14:20', jenis: 'Beli', aset_id: 'AS-EMAS', jumlah: 1, harga_per_unit: 2240000 }), T({ trx_id: 'x', tanggal: '2026-11-03', jam: '', jenis: 'Beli', aset_id: 'AS-EMAS', jumlah: 1, harga_per_unit: 2240000 })]), { hariIni: '2026-11-09' });
  assert.deepEqual(R.view(wj, { sheet: 'w' }).sheet.det.filter((x) => x.k === 'Waktu').map((x) => x.v), ['2 Nov 2026 · 14.20']);
  assert.deepEqual(R.view(wj, { sheet: 'x' }).sheet.det.filter((x) => x.k === 'Waktu').map((x) => x.v), ['3 Nov 2026']);
  assert.ok(!R.view(wj, { sheet: 'w' }).sheet.det.some((x) => x.k === 'Tanggal'));
  // Hanya nomor yang diketik di Catat (tanpa foto): bukan "1 foto", tanpa tautan; nomornya tampil sebagai No. referensi.
  const no = R.fromState(state([T({ trx_id: 'b', tanggal: '2026-11-02', jenis: 'Beli', aset_id: 'AS-EMAS', jumlah: 1, harga_per_unit: 2240000, bukti: '01' })]), { hariIni: '2026-11-09' });
  const sn = R.view(no, { sheet: 'b' }).sheet.det;
  assert.deepEqual(sn.filter((x) => x.k === 'Bukti').map((x) => [x.v, x.href]), [['Belum ada', '']]);
  assert.deepEqual(sn.filter((x) => x.k === 'No. referensi').map((x) => x.v), ['01']);
  const dua = R.fromState(state([T({ trx_id: 'c', tanggal: '2026-11-02', jenis: 'Beli', aset_id: 'AS-EMAS', jumlah: 1, harga_per_unit: 2240000, bukti: '01\nhttps://drive.google.com/file/d/1/view' })]), { hariIni: '2026-11-09' });
  const sd = R.view(dua, { sheet: 'c' }).sheet.det;
  assert.deepEqual(sd.filter((x) => x.k === 'Bukti').map((x) => [x.v, x.ext]), [['1 foto', true]]); assert.equal(sd.filter((x) => x.k === 'No. referensi')[0].v, '01');
  assert.equal(sh.filter((x) => x.k === 'Harga satuan')[0].v, 'Rp 2,24 jt');
});

test('fromState: Ubah hanya untuk Beli, Jual, Masuk, Keluar, Pindah tanpa tautan; baris dihapus ikut daftar Terhapus dan hilang dari daftar', () => {
  const d = R.fromState(state([
    T({ trx_id: 'a', tanggal: '2026-11-02', jenis: 'Beli', aset_id: 'AS-EMAS', jumlah: 1, harga_per_unit: 2240000, harga_mata_uang: 'IDR' }),
    T({ trx_id: 'b', tanggal: '2026-11-02', jenis: 'Saldo awal', aset_id: 'AS-EMAS', jumlah: 1 }),
    T({ trx_id: 'c', tanggal: '2026-11-02', jenis: 'Zakat', aset_id: 'AS-EMAS', jumlah: 0.1 }),
    T({ trx_id: 'd', tanggal: '2026-11-02', jenis: 'Keluar', aset_id: 'AS-EMAS', jumlah: 0.1, status: 'dihapus' })]), { hariIni: '2026-11-09' });
  const by = {}; d.days.forEach((x) => x.rows.forEach((r) => { by[r.id] = r; }));
  assert.deepEqual(['a', 'b', 'c', 'd'].map((k) => by[k].edit), [true, false, false, true]);
  const v = R.view(d, { view: 'del' });
  assert.deepEqual(v.delRows.map((r) => r.id), ['d']); assert.equal(v.delRows[0].d, 'dihapus');
  assert.equal(R.view(d, { sheet: 'b' }).sheet.edit, false); assert.equal(R.view(d, { sheet: 'a' }).sheet.edit, true);
});

test('Pindah dengan biaya: rincian menampilkan Biaya dalam satuan aset; tanpa biaya tidak ada baris itu', () => {
  const d = R.fromState(state([
    T({ trx_id: 'p', tanggal: '2026-11-02', jenis: 'Pindah', aset_id: 'AS-EMAS', jumlah: 2, biaya: 0.02, lokasi_tujuan_id: 'LK-002' }),
    T({ trx_id: 'q', tanggal: '2026-11-02', jam: '10:00', jenis: 'Pindah', aset_id: 'AS-EMAS', jumlah: 1, lokasi_tujuan_id: 'LK-002' })]), { hariIni: '2026-11-09' });
  const rows = d.days[0].rows, det = (id) => R.view(d, { sheet: id }).sheet.det.map((x) => x.k + '=' + x.v);
  assert.ok(det('p').includes('Biaya=0,02 g')); assert.ok(!det('q').some((x) => /^Biaya/.test(x)));
});

test('Import yang diurungkan tidak muncul di Terhapus; transaksi lain yang dihapus tetap ada', () => {
  const dihapusImpor = T({ trx_id: 'TX-20261101-IMABC1230001', tanggal: '2026-11-01', jenis: 'Masuk', aset_id: 'AS-EMAS', jumlah: 1, status: 'dihapus', sumber: 'import' });
  const dihapusBiasa = T({ trx_id: 'TX-20261102-0001', tanggal: '2026-11-02', jenis: 'Masuk', aset_id: 'AS-EMAS', jumlah: 1, status: 'dihapus' });
  const st = Object.assign(state([dihapusImpor, dihapusBiasa]), { pengaturan: { impor_batal: 'XYZ999,ABC123' } });
  const v = R.view(R.fromState(st, { hariIni: '2026-11-09' }), { view: 'del' });
  assert.deepEqual(v.delRows.map((r) => r.id), ['TX-20261102-0001']); assert.equal(v.delLabel, 'Terhapus (1)');
  const tanpa = R.view(R.fromState(state([dihapusImpor, dihapusBiasa]), { hariIni: '2026-11-09' }), {});
  assert.equal(tanpa.delLabel, 'Terhapus (2)'); // tanpa catatan batal (import belum diurungkan lewat aplikasi) tetap tampil
});

test('Dolar saat itu: transaksi dolar memakai kursnya sendiri, lainnya kurs terdekat, tanpa kurs dekat tidak ditampilkan', () => {
  const s = state([
    T({ trx_id: 'A', jenis: 'Beli', aset_id: 'AS-004', jumlah: 0.02, tanggal: '2026-11-04', harga_per_unit: 90000, harga_mata_uang: 'USDT', kurs: 16500 }),
    T({ trx_id: 'B', jenis: 'Beli', aset_id: 'AS-001', jumlah: 2, tanggal: '2026-11-20', harga_per_unit: 2400000 }),
    T({ trx_id: 'C', jenis: 'Saldo awal', aset_id: 'AS-001', jumlah: 1, tanggal: '2026-03-01', harga_beli_rata2: 1000000 })]);
  s.harga = { kursSeries: [{ waktu: '2026-11-21 09:00', harga: 16000 }] };
  const by = {}; R.fromState(s, { hariIni: '2026-11-25' }).days.forEach((d) => d.rows.forEach((r) => { by[r.id] = [r, d]; }));
  assert.equal(by.A[0].us, '$ 1.800'); assert.equal(by.A[0].hsU, '$ 90.000'); assert.equal(by.A[0].v, 'Rp 29,7 jt');
  assert.equal(by.B[0].us, '$ 300');
  assert.equal(by.C[0].us, '', 'kurs terdekat 8 bulan kemudian: tidak ditampilkan'); assert.equal(by.C[0].v, 'Rp 1,00 jt');
  assert.equal(R.detail(by.B[0], by.B[1]).find((x) => x.k === 'Nilai saat itu').v, 'Rp 4,80 jt · $ 300');
  assert.equal(R.detail(by.C[0], by.C[1]).find((x) => x.k === 'Nilai saat itu').v, 'Rp 1,00 jt');
});
