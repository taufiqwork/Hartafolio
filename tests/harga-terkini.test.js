const test = require('node:test');
const assert = require('node:assert/strict');
global.HF = {};
['format', 'schema', 'catalog', 'aset-info', 'populer', 'ledger', 'dates', 'valuation', 'piutang', 'zakat', 'beranda', 'kelola', 'harga-terkini', 'pengaturan', 'alat'].forEach((f) => require('../src/engine/' + f + '.js'));
const H = globalThis.HF.hargaTerkini, C = globalThis.HF.catalog;
const NOW = '2026-11-30 15:00';
const aset = () => C.all().map((a) => Object.assign({}, a));
const state = (extra) => Object.assign({ aset: aset(), transaksi: [], anggota: [{ anggota_id: 'PM-001', nama: 'Azlan', aktif: true, is_pengelola: true }], lokasi: [{ lokasi_id: 'LK-001', nama: 'Bybit', aktif: true }], piutang: [], serverWaktu: NOW,
  pengaturan: { harga_terakhir: '2026-11-30 14:32' },
  harga: { terakhir: { 'AS-BTC': { harga: 60000, mata_uang: 'USD', sumber: 'coingecko', waktu: '2026-11-30 14:32', status: 'ok' }, 'AS-ETH': { harga: 1668, mata_uang: 'USD', sumber: 'coingecko', waktu: '2026-11-30 14:32', status: 'ok' },
    'AS-BBCA': { harga: 600000, mata_uang: 'IDR', sumber: 'saham', waktu: '2026-11-30 14:32', status: 'ok' } }, kursSeries: [{ waktu: '2026-11-29 14:00', harga: 16200 }, { waktu: '2026-11-30 14:32', harga: 16250 }] } }, extra);

test('tren: perubahan 24 jam dari harga kemarin, aset baru tanpa harga kemarin "-", garis naik bernilai makin kecil', () => {
  const seri = [['2026-11-29 14:00', 59000], ['2026-11-30 10:00', 59500], ['2026-11-30 14:32', 60000]];
  const t = H.tren(seri, Date.UTC(2026, 10, 30, 15, 0));
  assert.ok(Math.abs(t.ch - (60000 - 59000) / 59000 * 100) < 1e-9); assert.equal(t.pts.length, 8); assert.ok(t.pts[7] < t.pts[0]);
  assert.equal(H.tren([['2026-11-30 14:32', 60000]], Date.UTC(2026, 10, 30, 15, 0)).ch, null);
  assert.deepEqual(H.tren([], Date.UTC(2026, 10, 30, 15, 0)).pts, [6, 6, 6, 6, 6, 6, 6, 6]);
  assert.deepEqual([H.chText(1.84).t, H.chText(-0.62).t, H.chText(0).t, H.chText(null).t], ['+1,8%', '−0,6%', '0,0%', '-']);
});

test('fromState: hanya aset otomatis yang punya harga; manual, terkunci, tersembunyi tidak; kurs dari seri kurs; dimiliki dari saldo; Live kurang dari 4 jam', () => {
  const a = aset(); a.find((x) => x.aset_id === 'AS-ETH').kunci_manual = true; a.find((x) => x.aset_id === 'AS-BBCA').status = 'tersembunyi';
  const seri = { 'AS-BTC': [['2026-11-29 14:00', 59000], ['2026-11-30 14:32', 60000]] };
  const trx = [{ trx_id: 't1', jenis: 'Saldo awal', tanggal: '2026-10-01', anggota_id: 'PM-001', aset_id: 'AS-BTC', lokasi_id: 'LK-001', jumlah: 0.1, status: 'aktif' }];
  const d = H.fromState(state({ aset: a, transaksi: trx }), seri);
  const ids = d.rows.map((r) => r.id);
  assert.ok(ids.includes('AS-BTC') && ids.includes('AS-USD')); assert.ok(!ids.includes('AS-ETH') && !ids.includes('AS-BBCA') && !ids.includes('AS-IDR') && !ids.includes('AS-EMAS'));
  const btc = d.rows.find((r) => r.id === 'AS-BTC'); assert.equal(btc.n, 'Bitcoin'); assert.equal(btc.s, 'BTC'); assert.equal(btc.p, 'Rp 975.000.000'); assert.equal(btc.ch, '+1,7%'); assert.equal(btc.own, true); assert.equal(btc.grp, 'Crypto');
  const usd = d.rows.find((r) => r.id === 'AS-USD'); assert.equal(usd.p, 'Rp 16.250'); assert.equal(usd.grp, 'Kurs'); assert.equal(usd.ch, '+0,3%');
  assert.equal(d.live, true); assert.equal(d.jam, '14.32');
  const lama = H.fromState(state({ pengaturan: { harga_terakhir: '2026-11-30 09:00' } }), {}); // 6 jam lalu
  assert.equal(lama.live, false); const v = H.view(lama, {}); assert.equal(v.refresh, 'Coba lagi'); assert.match(v.banner, /^Gagal memperbarui sejak /);
  assert.equal(H.fromState(state({ pengaturan: { harga_terakhir: '2026-11-30 14:50 GAGAL: x' } }), {}).live, false);
});

test('view: kelompok dan saklar "Hanya yang saya miliki"; Alat: baris yang layarnya ada dan yang belum', () => {
  const d = H.fromState(state({ transaksi: [{ trx_id: 't1', jenis: 'Saldo awal', tanggal: '2026-10-01', anggota_id: 'PM-001', aset_id: 'AS-BTC', lokasi_id: 'LK-001', jumlah: 0.1, status: 'aktif' }] }), {});
  assert.deepEqual(H.view(d, { grp: 'Crypto' }).rows.map((r) => r.id), ['AS-BTC', 'AS-ETH', 'AS-USDT'].filter((i) => d.rows.some((r) => r.id === i)));
  assert.deepEqual(H.view(d, { own: true }).rows.map((r) => r.id), ['AS-BTC']);
  assert.equal(H.view(d, { grp: 'Saham', own: true }).noRows, true);
  const al = globalThis.HF.alat.fromState(state());
  const rows = al.groups.reduce((s, g) => s.concat(g.rows), []);
  assert.deepEqual(rows.filter((r) => r.href).map((r) => r.a), ['Harga terkini', 'Piutang', 'Kelola aset', 'Anggota', 'Lokasi', 'Nishob emas / perak', 'Pengingat zakat', 'Import / Export', 'Google Sheet', 'Pembaruan aplikasi']);
  assert.equal(rows.find((r) => r.a === 'Anggota').b, '1'); assert.equal(rows.find((r) => r.a === 'Harga terkini').b, 'Live');
});

test('kartu Beranda: sampai 4 aset dimiliki bergantian per kelompok; tanpa aset dimiliki kartu tidak ada; ikon, nada, harga ringkas, arah', () => {
  const trx = ['AS-BTC', 'AS-ETH', 'AS-USDT', 'AS-USD'].map((id, i) => ({ trx_id: 't' + i, jenis: 'Saldo awal', tanggal: '2026-10-01', anggota_id: 'PM-001', aset_id: id, lokasi_id: 'LK-001', jumlah: 1, status: 'aktif' }));
  assert.deepEqual(H.kartu(state(), {}), {});
  const k = H.kartu(state({ transaksi: trx }), { 'AS-BTC': [['2026-11-29 14:00', 59000], ['2026-11-30 14:32', 60000]] });
  assert.deepEqual(k.harga.map((r) => r[0]), ['Bitcoin', 'USD', 'Ethereum']); // satu per kelompok dulu. Tether dimiliki tapi belum punya harga di data uji: tidak tampil
  const btc = k.harga[0]; assert.equal(btc[2], '₿'); assert.equal(btc[3], 'brand'); assert.equal(btc[4], 'Rp 975.000.000'); assert.equal(btc[6], 'up'); assert.match(btc[5], /^↑ \+1,7%$/); assert.equal(btc[7].length, 7);
  assert.equal(k.live, '14.32'); assert.equal(k.hargaStale, false);
});

test('Pembaruan aplikasi: versi terbaru, ada versi baru (langkah dan tautan editor), gagal; lencana Alat', () => {
  const P = require('../src/engine/pembaruan.js'), S = { versi: 3, tanggal: '2026-12-01' };
  const sama = P.vals(P.cfg({ sekarang: S, terbaru: S }));
  assert.equal(sama.groups[0].rows[0].b, 'Terbaru'); assert.equal(sama.cta, null);
  const baru = P.vals(P.cfg({ sekarang: S, terbaru: { versi: 4, tanggal: '2026-12-08', catatan: ['A'] }, editor: 'https://script.google.com/home/projects/X/edit' }));
  assert.equal(baru.notice.t, 'Versi 4 tersedia. Perbarui supaya mendapat perbaikan terbaru.');
  assert.equal(baru.steps[1], 'Di menu kiri, buka Library (Libraries) › HartafolioInti. Pilih versi 4, lalu Simpan.');
  assert.equal(baru.cta.href, 'https://script.google.com/home/projects/X/edit'); assert.equal(baru.groups[1].t, 'Yang baru di versi 4');
  assert.equal(P.vals(P.cfg({ sekarang: S, gagal: true })).cta.l, 'Coba lagi');
});

test('Harga terkini: harga dolar di bawah Rupiah untuk semua aset kecuali Dolar AS; tanpa kurs kosong', () => {
  const s = state(), d = H.fromState(s, {}), by = {}; d.rows.forEach((r) => { by[r.id] = r; });
  assert.equal(by['AS-BTC'].u, '$ 60.000'); // harga USD asli
  assert.equal(by['AS-BBCA'].u, '$ 36,92'); // saham Rupiah dihitung dengan kurs 16.250
  const usd = d.rows.find((r) => r.grp === 'Kurs' && /USD|Dolar/.test(r.n + r.s)); if (usd) assert.equal(usd.u, '');
  assert.equal(H.dolar({}, 4120, 16420), '$ 0,2509'); assert.equal(H.dolar({}, 4120, 0), '');
  const k = H.kartu(Object.assign(s, { transaksi: [{ trx_id: 'T1', tanggal: '2026-11-01', jenis: 'Saldo awal', anggota_id: 'PM-001', aset_id: 'AS-BTC', lokasi_id: 'LK-001', jumlah: 1, status: 'aktif' }] }), {});
  assert.equal(k.harga[0][8], '$ 60.000');
});
