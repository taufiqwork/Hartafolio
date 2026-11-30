// Import (engine/impor.js) dan isi file export (engine/berkas.js): aturan Periksa, baris Simpan, dan export Data lengkap yang bisa di-import lagi.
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
  ['engine/format.js', 'engine/schema.js', 'engine/catalog.js', 'engine/populer.js', 'engine/ledger.js', 'engine/dates.js', 'engine/valuation.js', 'engine/piutang.js', 'engine/zakat.js', 'engine/angka.js',
    'engine/beranda.js', 'engine/pengaturan.js', 'engine/snapshot.js', 'engine/laporan.js', 'engine/berkas.js', 'engine/impor.js'].forEach((f) => vm.runInContext(src(f), ctx, { filename: f }));
  return ctx.HF;
}
function state(H) {
  return { serverWaktu: '2026-11-30 10:00', pengaturan: {}, aset: H.catalog.all(), piutang: [], snapshot: [{ periode: '2026-10', anggota_id: 'PM-001', aset_id: 'AS-EMAS', nilai_idr: 1 }], riwayatNilai: [],
    anggota: [{ anggota_id: 'PM-001', nama: 'Azlan', aktif: true }], lokasi: [{ lokasi_id: 'LK-001', nama: 'Brankas', aktif: true }, { lokasi_id: 'LK-002', nama: 'Binance', aktif: true }],
    transaksi: [{ trx_id: 'TX-1', tanggal: '2025-01-01', jenis: 'Masuk', anggota_id: 'PM-001', aset_id: 'AS-USDT', lokasi_id: 'LK-002', jumlah: 100, bukti: 'REF-LAMA', status: 'aktif' }],
    harga: { terakhir: {}, kursSeries: [] } };
}
const HEAD = ['Tanggal', 'Jenis', 'Anggota', 'Aset', 'Jumlah', 'Lokasi', 'Harga per satuan', 'Mata uang', 'Biaya', 'Kurs', 'Dibayar dengan', 'Lokasi bayar', 'Ke anggota', 'Ke lokasi', 'Catatan', 'No. referensi'];
const R = (...a) => a.concat(Array(16 - a.length).fill(''));
const BOOK = { sheets: {
  Transaksi: [HEAD, R('Contoh: 2025-01-01', 'Beli', 'Azlan', 'BTC', 1, 'Binance'), R('2025-03-01', 'Saldo awal', 'Azlan', 'Emas fisik', 8, 'Brankas', 1150000, 'IDR'),
    R(45744.6, 'Beli', 'Azlan', 'USDT', '60,08', 'Binance', '16.420', 'IDR'), R('2025-04-01', 'Masuk', 'Azlan', 'Emas perhiasan', 5, 'Brankas'), R('2025-04-02', 'Masuk', 'Fulan', 'Emas fisik', 1, 'Brankas'),
    R('2025-04-03', 'Masuk', 'Azlan', 'PAXG', '0,05 oz', 'Binance'), R('2025-04-04', 'Masuk', 'Azlan', 'USDT', 5, 'Binance', '', '', '', '', '', '', '', '', '', 'REF-LAMA'), R('2025-05-01', 'Keluar', 'Azlan', 'Emas fisik', 99, 'Brankas')],
  'Nilai bulanan': [['Bulan', 'Total (IDR)'], ['2025-05', 148300000], ['2026-10', 170000000]] } };

test('Periksa: siap, perlu dilengkapi, dilewati (anggota tak dikenal, jumlah bersatuan, No. referensi sama, saldo kurang); baris contoh diabaikan', () => {
  const H = E(), h = H.impor.analisis(state(H), BOOK, {});
  assert.equal(h.masalah, null);
  const st = J(h.trx.map((o) => [o.baris, o.status]));
  assert.deepEqual(st, [[3, 'ok'], [4, 'ok'], [5, 'need'], [6, 'skip'], [7, 'skip'], [8, 'dupe'], [9, 'skip']]);
  assert.match(h.trx[3].err, /anggota "Fulan" belum ada/); assert.match(h.trx[4].err, /jumlah bukan angka \("0,05 oz"\)/); assert.match(h.trx[6].err, /saldo .* tidak cukup/);
  assert.equal(h.trx[1].t.tanggal, '2025-03-28'); assert.equal(h.trx[1].t.jam, '14:24'); // angka seri Excel jadi tanggal dan jam
  assert.deepEqual(J(h.need.map((x) => [x.nama, x.baris])), [['Emas perhiasan', [5]]]);
  assert.deepEqual(J(h.nilai.map((o) => o.status)), ['ok', 'skip']); // Okt 2026 sudah tercatat, tidak ditimpa
  assert.deepEqual(J(h.n), { ok: 3, trxOk: 2, nilaiOk: 1, need: 1, skip: 5, dupe: 1, saldoAwal: 1, baris: 9, trx: 7, nilai: 2, aset: 0 });
});

test('Lengkapi lalu Simpan: aset manual dibuat, transaksi bersumber import dengan penanda batch, nilai bulanan bertanda IMPOR', () => {
  const H = E(), s = state(H), h = H.impor.analisis(s, BOOK, { lengkapi: { 'emas perhiasan': { nama: 'Emas perhiasan', jenis: 'Emas', sat: 'gram', harga: 1900000 } } });
  assert.equal(h.n.need, 0); assert.equal(h.n.trxOk, 3);
  const r = H.impor.baris(s, h, { now: '2026-11-30 10:00', batch: 'AB12CD' });
  assert.deepEqual(J(r.aset.map((a) => [a.nama, a.kelas, a.sumber_harga])), [['Emas perhiasan', 'Emas', 'manual']]);
  assert.equal(r.harga[0].harga, 1900000);
  assert.equal(r.trx.length, 3); assert.ok(r.trx.every((t) => t.sumber === 'import' && /-IMAB12CD\d{4}$/.test(t.trx_id)));
  assert.deepEqual(J(r.nilai), [{ tanggal: '2025-05-01', anggota_id: 'IMPOR-AB12CD', total_idr: 148300000, total_usd: '' }]);
  assert.equal(J(H.impor.saring({ pengaturan: { impor_batal: 'AB12CD' }, riwayatNilai: r.nilai }).riwayatNilai).length, 0);
});

test('File bukan template dan file kosong dikenali', () => {
  const H = E();
  assert.equal(H.impor.analisis(state(H), { sheets: { Sheet1: [['a', 'b']] } }).masalah, 'bukan-template');
  assert.equal(H.impor.analisis(state(H), { sheets: { Transaksi: [HEAD] } }).masalah, 'kosong');
});

test('Export Data lengkap bisa di-import lagi ke salinan kosong dengan anggota dan lokasi yang sama', () => {
  const H = E(), s = state(H);
  s.transaksi.push({ trx_id: 'TX-2', tanggal: '2025-02-01', jam: '09:30', jenis: 'Beli', anggota_id: 'PM-001', aset_id: 'AS-EMAS', lokasi_id: 'LK-001', jumlah: 2, harga_per_unit: 1500000, harga_mata_uang: 'IDR', status: 'aktif' });
  const sheets = H.berkas.dataLengkap(s), book = { sheets: {} };
  sheets.forEach((sh) => { book.sheets[sh.name] = [sh.head].concat(sh.rows); });
  assert.deepEqual(J(sheets[0].head), HEAD);
  const kosong = Object.assign(state(H), { transaksi: [], snapshot: [] }), h = H.impor.analisis(kosong, book, {});
  assert.equal(h.n.trxOk, 2); assert.equal(h.trx[1].t.jam, '09:30');
  assert.equal(H.berkas.csv({ head: ['a', 'b'], rows: [['x,y', 1]] }), 'a,b\n"x,y",1');
});
