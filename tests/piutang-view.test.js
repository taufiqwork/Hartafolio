// Piutang dari data nyata (engine/piutang-view.js), penulisan (engine/piutang-catat.js), dan ubah rencana (piutang.js).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const src = (p) => fs.readFileSync(path.join(__dirname, '..', 'src', p), 'utf8');
function E() {
  const ctx = vm.createContext({ console, Math, Date, Object, Array, String, Number, JSON, Intl, RegExp });
  ctx.globalThis = ctx;
  ['engine/format.js', 'engine/schema.js', 'engine/catalog.js', 'engine/aset-info.js', 'engine/ledger.js', 'engine/dates.js', 'engine/valuation.js', 'engine/piutang.js', 'engine/zakat.js', 'engine/angka.js',
    'engine/tren-garis.js', 'engine/beranda.js', 'engine/piutang-catat.js', 'engine/piutang-view.js'].forEach((f) => vm.runInContext(src(f), ctx, { filename: f }));
  return ctx.HF;
}
const HARI = '2026-11-11', O = (id) => ({ hariIni: HARI, jam: '10:00', now: HARI + ' 10:00', trxId: id });
function state(H) {
  return { serverWaktu: HARI + ' 10:00', pengaturan: {}, aset: H.catalog.all(), piutang: [],
    anggota: [{ anggota_id: 'PM-001', nama: 'Azlan', aktif: true }], lokasi: [{ lokasi_id: 'LK-001', nama: 'Brankas', aktif: true }, { lokasi_id: 'LK-002', nama: 'Binance', aktif: true }],
    transaksi: [{ trx_id: 'TX-1', tanggal: '2026-10-01', jenis: 'Saldo awal', anggota_id: 'PM-001', aset_id: 'AS-EMAS', lokasi_id: 'LK-001', jumlah: 8, status: 'aktif' }],
    harga: { terakhir: { 'AS-EMAS': { harga: 2380000, mata_uang: 'IDR', sumber: 'logam', waktu: HARI + ' 09:00' } }, kursSeries: [] } };
}
const add = (s, r) => Object.assign({}, s, { piutang: s.piutang.concat(r.piutang ? [r.piutang] : []), transaksi: s.transaksi.concat(r.trx ? [r.trx] : []) });

test('Catat piutang dari layar: emas 5 g cicilan 5x mulai bulan depan; saldo emas Azlan 8 → 3 g', () => {
  const H = E(), s = state(H);
  const v = H.piutangView.fromState(s, { sheet: 'add', F: { nama: 'Pak Rahman', qty: '5', mode: 'cicil', n: '5', st: 0, note: 'Tetangga' } });
  assert.equal(v.form.ok, true);
  assert.equal(v.form.after[0], '1. Emas fisik milik Azlan di Brankas berkurang 5 g (8 g → 3 g).');
  assert.equal(v.req.mulai_atau_jatuh_tempo, '2026-12-11'); assert.equal(v.req.cara, 'cicilan'); assert.equal(v.req.jumlah_cicilan, 5);
  const r = H.piutangCatat.tambah(s, v.req, O('TX-P1'));
  assert.equal(r.piutang.piutang_id, 'PT-001'); assert.equal(r.trx.jenis, 'Pinjamkan'); assert.equal(r.trx.link_id, 'PT-001');
  const s2 = add(s, r), bal = H.ledger.balances(s2.transaksi);
  assert.equal(bal[H.ledger.key('PM-001', 'AS-EMAS', 'LK-001')], 3);
  const l = H.piutangView.fromState(s2, {});
  assert.equal(l.rows[0].n, 'Pak Rahman'); assert.equal(l.rows[0].v, 'Rp 11.900.000'); assert.equal(l.rows[0].b, 'Aktif'); assert.equal(l.total, 'Rp 11.900.000'); assert.equal(l.totUsd, ''); // tanpa kurs dolar tidak tampil
  s2.harga = Object.assign({}, s2.harga, { kursSeries: [{ waktu: HARI + ' 09:00', harga: 16420 }] });
  const d = H.piutangView.fromState(s2, { view: 'detail', sel: 'PT-001' }); assert.equal(d.totUsd, '$ 725'); assert.equal(d.d.usd, '$ 725');
  // lebih dari saldo ditolak
  assert.equal(H.piutangCatat.tambah(s2, Object.assign({}, v.req, { jumlah_pokok: 9 }), O('TX-P2')).error, 'Saldo aset itu tidak cukup.');
});

test('Terima cicilan: Cicilan diterima ke lokasi lain, lunas = Pelunasan dan status lunas', () => {
  const H = E(), s0 = state(H);
  const r = H.piutangCatat.tambah(s0, { pemberi_anggota_id: 'PM-001', peminjam_nama: 'Bu Sari', aset_id: 'AS-EMAS', lokasi_id: 'LK-001', jumlah_pokok: 2, cara: 'cicilan', jumlah_cicilan: 2, mulai_atau_jatuh_tempo: '2026-12-01' }, O('TX-P1'));
  let s = add(s0, r);
  const v = H.piutangView.fromState(s, { view: 'detail', sel: 'PT-001', sheet: 'pay', F: { got: '1', lok: 1 } });
  assert.equal(v.form.ok, true); assert.equal(v.req.lokasi_id, 'LK-002');
  const t1 = H.piutangCatat.terima(s, 'PT-001', 1, 'LK-002', O('TX-C1'));
  assert.equal(t1.trx.jenis, 'Cicilan diterima'); assert.equal(t1.trx.lokasi_id, 'LK-002'); assert.equal(t1.lunas, false);
  s = add(s, t1);
  assert.equal(H.piutangCatat.terima(s, 'PT-001', 1.5, 'LK-001', O('TX-C2')).error, 'Lebih besar dari sisa piutang.');
  const t2 = H.piutangCatat.terima(s, 'PT-001', 1, 'LK-001', O('TX-C3'));
  assert.equal(t2.trx.jenis, 'Pelunasan diterima'); assert.equal(t2.patch.status, 'lunas');
});

test('Ubah rencana: yang sudah diterima tetap, sisa dibagi ulang mulai tanggal baru; terlambat hilang', () => {
  const H = E(), s0 = state(H);
  const r = H.piutangCatat.tambah(Object.assign({}, s0), { pemberi_anggota_id: 'PM-001', peminjam_nama: 'Bu Rina', aset_id: 'AS-EMAS', lokasi_id: 'LK-001', jumlah_pokok: 6, cara: 'cicilan', jumlah_cicilan: 3, mulai_atau_jatuh_tempo: '2026-11-12' }, O('TX-P1'));
  let s = add(s0, r);
  s = add(s, H.piutangCatat.terima(s, 'PT-001', 2, 'LK-001', Object.assign(O('TX-C1'), { hariIni: '2026-11-12' })));
  const later = '2027-01-15', st0 = H.piutang.status(s.piutang[0], s.transaksi, later);
  assert.equal(st0.terlambat, true); assert.equal(st0.tunggakan, 4);
  const p = H.piutangCatat.rencana(s, 'PT-001', { cara: 'sekali', mulai_atau_jatuh_tempo: '2027-03-01', catatan: '' }, { hariIni: later, now: later + ' 09:00' });
  s = Object.assign({}, s, { piutang: [Object.assign({}, s.piutang[0], p.patch)] });
  const st = H.piutang.status(s.piutang[0], s.transaksi, later);
  assert.equal(st.terlambat, false); assert.equal(st.sisa, 4); assert.equal(st.jadwal.length, 2);
  assert.deepEqual([st.jadwal[0].tanggal, st.jadwal[0].jumlah, st.jadwal[0].status], ['2026-11-12', 2, 'lunas']);
  assert.deepEqual([st.jadwal[1].tanggal, st.jadwal[1].jumlah], ['2027-03-01', 4]);
});

test('Kosong dan kalender: tanggal sebelum besok mati, "Hari ini 11 Nov 2026"', () => {
  const H = E(), v = H.piutangView.fromState(state(H), {});
  assert.equal(v.rows.length, 0); assert.equal(v.emptyT, 'Belum ada piutang');
  const c = H.piutangView.cal({ key: 'st', y: 2026, m: 10, pick: null }, false, [2026, 10, 11]);
  assert.equal(c.note, 'Hari ini 11 Nov 2026. Pilih tanggal setelahnya.');
  assert.equal(c.days.filter((d) => d.n === 11)[0].off, true); assert.equal(c.days.filter((d) => d.n === 12)[0].off, false);
});
