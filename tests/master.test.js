const test = require('node:test');
const assert = require('node:assert/strict');
global.HF = {};
['format', 'schema', 'catalog', 'aset-info', 'populer', 'ledger', 'dates', 'valuation', 'piutang', 'zakat', 'beranda', 'master'].forEach((f) => require('../src/engine/' + f + '.js'));
const M = globalThis.HF.master, C = globalThis.HF.catalog;
const A = (id, nama, hub, p) => ({ anggota_id: id, nama, hubungan: hub, is_pengelola: !!p, aktif: true });
const T = (id, jenis, a, aset, lok, n, extra) => Object.assign({ trx_id: id, jenis, tanggal: '2026-10-01', anggota_id: a, aset_id: aset, lokasi_id: lok, jumlah: n, status: 'aktif' }, extra || {});
const state = (trx) => ({ aset: C.all().map((a) => Object.assign({}, a)), transaksi: trx || [], pengaturan: {},
  anggota: [A('PM-001', 'Azlan', 'Diri sendiri', true), A('PM-002', 'Yumna', 'Anak'), Object.assign(A('PM-003', 'Lama', 'Anak'), { aktif: false })],
  lokasi: [{ lokasi_id: 'LK-001', nama: 'Bybit', jenis: 'Exchange crypto', aktif: true }, { lokasi_id: 'LK-002', nama: 'Brankas', jenis: 'Simpanan fisik', aktif: true }],
  harga: { terakhir: { 'AS-BTC': { harga: 60000, mata_uang: 'USD', sumber: 'coingecko', waktu: '2026-11-30 14:32', status: 'ok' } }, kursSeries: [{ waktu: '2026-11-30 14:32', harga: 16000 }] } });

test('fromState: ringkasan anggota dan lokasi, yang tidak aktif tidak tampil', () => {
  const s = state([T('t1', 'Saldo awal', 'PM-001', 'AS-BTC', 'LK-001', 0.5), T('t2', 'Saldo awal', 'PM-001', 'AS-BTC', 'LK-002', 0.1)]);
  const a = M.fromState(s, 'anggota'), l = M.fromState(s, 'lokasi');
  assert.deepEqual(a.rows.map((r) => r.a), ['Azlan', 'Yumna']);
  assert.match(a.rows[0].sub, /^Diri sendiri · 2 aset · Rp /); assert.equal(a.rows[1].sub, 'Anak · Belum ada aset');
  assert.equal(l.rows[0].sub, 'Exchange crypto · 1 aset'); assert.equal(l.rows[1].sub, 'Simpanan fisik · 1 aset');
});

test('hapus: ditolak bila masih punya aset (teks board), ditolak bila hanya riwayat, konfirmasi bila belum pernah dipakai', () => {
  const s = state([T('t1', 'Saldo awal', 'PM-001', 'AS-BTC', 'LK-001', 1), T('t2', 'Keluar', 'PM-002', 'AS-BTC', 'LK-002', 0, { status: 'dihapus' })]);
  const a = M.fromState(s, 'anggota'), azlan = M.hapusSheet('anggota', a.rows[0]), yumna = M.hapusSheet('anggota', a.rows[1]);
  assert.equal(azlan.ditolak, true); assert.equal(azlan.title, 'Anggota belum bisa dihapus');
  assert.equal(azlan.desc, 'Azlan masih punya 1 aset. Pindahkan semua asetnya ke anggota lain lewat Catat, jenis Pindah, lalu hapus.');
  assert.equal(yumna.ditolak, true); assert.match(yumna.desc, /riwayat transaksi/); // sama dengan aturan server: pernah dipakai transaksi
  const baru = M.hapusSheet('lokasi', { a: 'Bank BRI', n: 0, riwayat: false });
  assert.deepEqual([baru.ditolak, baru.title, baru.primary, baru.toast], [false, 'Hapus Bank BRI?', 'Hapus lokasi', 'Bank BRI dihapus']);
  assert.equal(M.hapusSheet('lokasi', { a: 'Binance', n: 6, riwayat: true }).desc, 'Binance masih menyimpan 6 aset. Pindahkan asetnya ke lokasi lain lewat Catat, jenis Pindah, lalu hapus.');
});
