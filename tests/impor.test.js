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
  ['engine/format.js', 'engine/schema.js', 'engine/catalog.js', 'engine/aset-info.js', 'engine/populer.js', 'engine/ledger.js', 'engine/dates.js', 'engine/valuation.js', 'engine/piutang.js', 'engine/zakat.js', 'engine/angka.js',
    'engine/tren-garis.js', 'engine/beranda.js', 'engine/pengaturan.js', 'engine/snapshot.js', 'engine/laporan.js', 'engine/berkas.js', 'engine/impor.js'].forEach((f) => vm.runInContext(src(f), ctx, { filename: f }));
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

test('Periksa: siap, perlu dilengkapi (aset dan anggota tak dikenal), dilewati (jumlah bersatuan, No. referensi sama, saldo kurang); baris contoh diabaikan', () => {
  const H = E(), h = H.impor.analisis(state(H), BOOK, {});
  assert.equal(h.masalah, null);
  const st = J(h.trx.map((o) => [o.baris, o.status]));
  assert.deepEqual(st, [[3, 'ok'], [4, 'ok'], [5, 'need'], [6, 'need'], [7, 'skip'], [8, 'dupe'], [9, 'skip']]);
  assert.deepEqual(J(h.needAnggota), [{ nama: 'Fulan', baris: [6] }]); assert.deepEqual(J(h.needLokasi), []); assert.match(h.trx[4].err, /jumlah bukan angka \("0,05 oz"\)/); assert.match(h.trx[6].err, /saldo .* tidak cukup/);
  assert.equal(h.trx[1].t.tanggal, '2025-03-28'); assert.equal(h.trx[1].t.jam, '14:24'); // angka seri Excel jadi tanggal dan jam
  assert.deepEqual(J(h.need.map((x) => [x.nama, x.baris])), [['Emas perhiasan', [5]]]);
  assert.deepEqual(J(h.nilai.map((o) => o.status)), ['ok', 'skip']); // Okt 2026 sudah tercatat, tidak ditimpa
  assert.deepEqual(J(h.n), { ok: 3, trxOk: 2, nilaiOk: 1, need: 2, skip: 4, dupe: 1, saldoAwal: 1, baris: 9, trx: 7, nilai: 2, aset: 0 });
});

test('Lengkapi lalu Simpan: aset manual dibuat, transaksi bersumber import dengan penanda batch, nilai bulanan bertanda IMPOR', () => {
  const H = E(), s = state(H), h = H.impor.analisis(s, BOOK, { lengkapi: { 'emas perhiasan': { nama: 'Emas perhiasan', jenis: 'Emas', sat: 'gram', harga: 1900000 } }, anggota: { fulan: { lewati: true } } });
  assert.equal(h.n.need, 0); assert.equal(h.n.trxOk, 3);
  const r = H.impor.baris(s, h, { now: '2026-11-30 10:00', batch: 'AB12CD' });
  assert.deepEqual(J(r.aset.map((a) => [a.nama, a.kelas, a.sumber_harga])), [['Emas perhiasan', 'Emas', 'manual']]);
  assert.equal(r.harga[0].harga, 1900000);
  assert.equal(r.trx.length, 3); assert.ok(r.trx.every((t) => t.sumber === 'import' && /-IMAB12CD\d{4}$/.test(t.trx_id)));
  assert.deepEqual(J(r.nilai), [{ tanggal: '2025-05-01', anggota_id: 'IMPOR-AB12CD', total_idr: 148300000, total_usd: '' }]);
  assert.equal(J(H.impor.saring({ pengaturan: { impor_batal: 'AB12CD' }, riwayatNilai: r.nilai }).riwayatNilai).length, 0);
});

test('Anggota dan lokasi tak dikenal: tambahkan (dibuat saat Simpan), gabungkan ke yang ada, atau lewati', () => {
  const H = E(), s = state(H);
  const book = { sheets: { Transaksi: [HEAD, R('2025-04-02', 'Masuk', 'Fulan', 'Emas fisik', 1, 'Pegadaian'), R('2025-04-03', 'Masuk', 'Fulan', 'Emas fisik', 2, 'Brankas'), R('2025-04-04', 'Masuk', 'Siti', 'Emas fisik', 3, 'Brankas')] } };
  const h0 = H.impor.analisis(s, book, {});
  assert.deepEqual(J(h0.needAnggota), [{ nama: 'Fulan', baris: [2, 3] }, { nama: 'Siti', baris: [4] }]);
  assert.deepEqual(J(h0.needLokasi), [{ nama: 'Pegadaian', baris: [2] }]);
  assert.equal(h0.n.need, 3);
  const opsi = { anggota: { fulan: { tambah: { nama: 'Fulan', hubungan: 'Anak' } }, siti: { gabung: 'PM-001' } }, lokasi: { pegadaian: { tambah: { nama: 'Pegadaian', jenis: 'Lainnya' } } } };
  const h = H.impor.analisis(s, book, opsi);
  assert.equal(h.n.need, 0); assert.equal(h.n.trxOk, 3);
  assert.deepEqual(J(h.selesaiAnggota.map((x) => [x.nama, x.cara, x.ke, x.baris.length])), [['Fulan', 'tambah', 'Fulan', 2], ['Siti', 'gabung', 'Azlan', 1]]);
  const r = H.impor.baris(s, h, { now: '2026-12-01 10:00', batch: 'ZZ', opsi });
  assert.deepEqual(J(r.anggota.map((m) => [m.anggota_id, m.nama, m.hubungan, m.is_pengelola])), [['PM-002', 'Fulan', 'Anak', false]]);
  assert.deepEqual(J(r.lokasi.map((l) => [l.lokasi_id, l.nama])), [['LK-003', 'Pegadaian']]);
  assert.deepEqual(J(r.trx.map((t) => [t.anggota_id, t.lokasi_id])), [['PM-002', 'LK-003'], ['PM-002', 'LK-001'], ['PM-001', 'LK-001']]);
  const hl = H.impor.analisis(s, book, { anggota: { fulan: { lewati: true }, siti: { lewati: true } }, lokasi: { pegadaian: { lewati: true } } });
  assert.equal(hl.n.need, 0); assert.equal(hl.n.skip, 3); assert.match(hl.trx[0].err, /Anda lewati/);
});

test('Layar Periksa: kartu Perlu dilengkapi dan lembar Tentukan/Gabungkan/Tambah untuk nama yang belum ada (board 4j, 4k, 4r, 4s, 4t)', () => {
  const H = E(), s = state(H);
  const book = { sheets: { Transaksi: [HEAD, R('2025-04-02', 'Masuk', 'Fulan', 'Emas fisik', 1, 'Pegadaian'), R('2025-04-03', 'Masuk', 'Fulan', 'Emas fisik', 2, 'Brankas'), R('2025-04-04', 'Masuk', 'Siti', 'Emas fisik', 1, 'Brankas')] } };
  const P = H.impor.perlu(H.impor.analisis(s, book, {}), {});
  assert.deepEqual(J(P.items.map((x) => [x.n, x.d, x.btn])), [['"Fulan" dan "Siti"', 'Anggota belum ada · 3 baris', 'Tentukan'], ['"Pegadaian"', 'Lokasi belum ada · 1 baris', 'Tentukan']]);
  assert.equal(P.head, 'Perlu dilengkapi · 2 hal'); assert.equal(P.tombol, 'Selesaikan 2 hal dulu'); assert.equal(P.lewatiSemua, true);
  const h1 = H.impor.analisis(s, book, { anggota: { fulan: { gabung: 'PM-001' } } }), P1 = H.impor.perlu(h1, {});
  assert.deepEqual(J(P1.sudah.map((x) => [x.n, x.d, x.v])), [['"Fulan" dicatat atas nama Azlan', 'Digabung · 2 baris · bisa diubah sebelum disimpan', 'A:Fulan']]);
  assert.equal(H.impor.namaBerikut(h1, 'A'), 'Siti');
  const t = H.impor.lembarNama(h1, s, { j: 'A', nama: 'Siti', step: 'tentukan' }).radio;
  assert.equal(t.title, 'Anggota "Siti" belum ada'); assert.deepEqual(J(t.opts.map((o) => [o.v, o.on])), [['tambah', true], ['gabung', false], ['lewati', false]]);
  const g = H.impor.lembarNama(h1, s, { j: 'L', nama: 'Pegadaian', step: 'gabung', ke: 'LK-002' }).radio;
  assert.equal(g.primary, 'Gabungkan ke Binance'); assert.match(g.what[0], /^1 baris dengan lokasi "Pegadaian" dicatat di Binance\./);
  const f = H.impor.lembarNama(h1, s, { j: 'A', nama: 'Siti', step: 'tambah' }).fm;
  assert.deepEqual(J([f.k, f.v.nama, f.sec, f.secPlain]), ['anggota', 'Siti', 'Kembali', true]);
  const hA = H.impor.analisis(s, { sheets: { Transaksi: [HEAD, R('2025-04-01', 'Masuk', 'Azlan', 'Emas perhiasan', 5, 'Brankas')] } }, {}), PA = H.impor.perlu(hA, {});
  assert.deepEqual(J([PA.head, PA.items[0].d, PA.tombol, PA.lewatiSemua]), ['Perlu dilengkapi · 1 aset', 'Dipakai di 1 baris', 'Lengkapi 1 aset dulu', false]);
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

test('Dilewati: kartu ringkas, rincian, CSV, dan teks Yang akan disimpan (board 4l, 4m, 4n, 4q)', () => {
  const H = E(), s = state(H);
  const rows = [HEAD];
  for (let i = 0; i < 4; i++) rows.push(R('2025-04-0' + (i + 1), 'Masuk', 'Azlan', 'Emas fisik', i % 2 ? '2 gr' : '0,05 oz', 'Brankas'));
  const h = H.impor.analisis(s, { sheets: { Transaksi: rows } }, {}), L = H.impor.lewatView(h);
  assert.equal(L.mode, 'sama'); assert.equal(L.n, 4);
  assert.equal(L.sama, 'Sheet Transaksi · kolom Jumlah memakai satuan ("0,05 oz", "2 gr"). Tulis angkanya saja.');
  const r = H.impor.rinciView(h, 'semua'); assert.equal(r.title, '4 baris dilewati'); assert.deepEqual(J(r.chips.map((c) => c.l)), ['Semua 4', 'Transaksi 4']);
  assert.equal(r.kartu[0].judul, 'Baris 2 · Jumlah');
  const csv = H.impor.csvLewat(h).split('\r\n'); assert.equal(csv[0], 'Baris,Sheet,Kolom,Alasan,Cara memperbaiki'); assert.match(csv[1], /^2,Transaksi,Jumlah,"Bukan angka: ""0,05 oz""\.",/);
  assert.equal(H.impor.simpanTeks({ ok: 79, trxOk: 72, saldoAwal: 11, nilaiOk: 7 }), '79 baris: 72 transaksi (termasuk 11 saldo awal) dan 7 nilai bulanan. Sisanya tidak tersentuh.');
  const d = H.impor.analisis(s, { sheets: { Transaksi: [HEAD].concat([1, 2, 3, 4].map((i) => R('2025-05-0' + i, 'Masuk', 'Azlan', 'USDT', 1, 'Binance', '', '', '', '', '', '', '', '', '', 'REF-LAMA'))) } }, {});
  assert.equal(H.impor.lewatView(d).mode, 'ganda');
});

test('Import file yang sama dua kali: baris tanpa No. referensi yang sama persis dengan transaksi yang ada dilewati (per kemunculan); beda jumlah, tanggal, atau No. referensi tetap baru', () => {
  const H = E(), s = state(H);
  const mk = (...rows) => ({ sheets: { Transaksi: [HEAD].concat(rows) } });
  const sama = R('2025-01-01', 'Masuk', 'Azlan', 'USDT', 100, 'Binance'); // = TX-1 di state (Masuk 100 USDT, Azlan, Binance)
  let h = H.impor.analisis(s, mk(sama), {});
  assert.deepEqual(J(h.trx.map((x) => x.status)), ['dupe']); assert.equal(h.trx[0].kol, 'Baris sama'); assert.match(h.trx[0].alasan, /sama persis/);
  h = H.impor.analisis(s, mk(R('2025-01-01', 'Masuk', 'Azlan', 'USDT', 101, 'Binance'), R('2025-01-02', 'Masuk', 'Azlan', 'USDT', 100, 'Binance')), {});
  assert.deepEqual(J(h.trx.map((x) => x.status)), ['ok', 'ok']); // beda jumlah, beda tanggal
  h = H.impor.analisis(s, mk(R('2025-01-01', 'Masuk', 'Azlan', 'USDT', 100, 'Binance', '', '', '', '', '', '', '', '', '', 'REF-BARU')), {});
  assert.deepEqual(J(h.trx.map((x) => x.status)), ['ok']); // No. referensi baru = identitas sendiri
  h = H.impor.analisis(s, mk(sama, sama), {});
  assert.deepEqual(J(h.trx.map((x) => x.status)), ['dupe', 'ok']); // 1 di Sheet, 2 di file
  const hapus = Object.assign({}, s, { transaksi: s.transaksi.map((t) => Object.assign({}, t, { status: 'dihapus' })) });
  h = H.impor.analisis(hapus, mk(sama), {});
  assert.deepEqual(J(h.trx.map((x) => x.status)), ['ok']); // yang sudah dihapus (mis. diurungkan) tidak dihitung
});

test('Baris petunjuk di bawah judul kolom template (diawali "Petunjuk") dilewati Import, bukan baris galat', () => {
  const H = E(), s = state(H);
  const pet = HEAD.map((x, i) => (i ? 'Opsional ' + x : 'Petunjuk: pilih dari kalender'));
  const h = H.impor.analisis(s, { sheets: { Transaksi: [HEAD, pet, R('2025-02-01', 'Masuk', 'Azlan', 'USDT', 5, 'Binance')], 'Nilai bulanan': [['Bulan', 'Total (IDR)'], ['Petunjuk: pilih satu tanggal', 'Total harta'], ['2025-05', 1000]] } }, {});
  assert.equal(h.trx.length, 1); assert.equal(h.nilai.length, 1); assert.equal(h.n.skip, 0);
});
