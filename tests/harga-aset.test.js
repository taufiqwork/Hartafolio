// Layar Harga aset (gabungan Harga terkini dan Kelola aset): kelompok, urutan, isi baris, status pembaruan, dan harga untuk rincian tab Aset.
const test = require('node:test');
const assert = require('node:assert/strict');
global.HF = {};
['format', 'schema', 'catalog', 'aset-info', 'populer', 'ledger', 'dates', 'valuation', 'piutang', 'zakat', 'beranda', 'aset', 'kelola', 'harga-terkini', 'harga-aset'].forEach((f) => require('../src/engine/' + f + '.js'));
require('../src/demo/info-demo.js'); require('../src/demo/harga-aset-demo.js');
const H = HF.hargaAset, K = HF.kelola, D = HF.hargaAsetDemo;
const T = (id, aset, jumlah) => ({ trx_id: id, jenis: 'Saldo awal', tanggal: '2026-10-01', jam: '09:00', anggota_id: 'PM-001', lokasi_id: 'LK-001', aset_id: aset, jumlah, status: 'aktif' });
const state = (extra) => Object.assign({ aset: HF.catalog.all().concat([{ aset_id: 'R', simbol: 'RUMAH', nama: 'Rumah Depok', kelas: 'Properti', bentuk: 'Fisik', satuan: 'unit', mata_uang_harga: 'IDR', sumber_harga: 'manual', kunci_manual: true, status: 'aktif' }]),
  anggota: [{ anggota_id: 'PM-001', nama: 'Azlan', aktif: true }], lokasi: [{ lokasi_id: 'LK-001', nama: 'Bybit', aktif: true }], piutang: [], serverWaktu: '2026-11-30 15:00', pengaturan: { harga_terakhir: '2026-11-30 14:32' },
  transaksi: [T('a', 'AS-BTC', 0.1), T('b', 'AS-GFI', 2), T('c', 'AS-IDR', 1000), T('d', 'R', 1)],
  harga: { terakhir: { 'AS-BTC': { harga: 60000, mata_uang: 'USD', sumber: 'coingecko', waktu: '2026-11-30 14:32', status: 'ok' }, 'AS-BBCA': { harga: 960000, mata_uang: 'IDR', sumber: 'saham', waktu: '2026-11-30 14:32', status: 'ok' }, R: { harga: 850000000, mata_uang: 'IDR', sumber: 'manual', waktu: '2026-11-02 09:00', status: 'manual' } },
    kursSeries: [{ waktu: '2026-11-29 14:00', harga: 16200 }, { waktu: '2026-11-30 14:32', harga: 16250 }] } }, extra);
const SERI = { 'AS-BTC': [['2026-11-29 14:00', 59000], ['2026-11-30 14:32', 60000]] };
const semua = (v) => [].concat(...v.groups.map((g) => g.rows));

test('demo = board Harga aset A dan B: Belum punya harga paling atas, lalu urutan chip; yang dimiliki lebih dulu; Aset tersembunyi hanya di Semua aset', () => {
  const g = D.get('default'), v = H.view(g.data, g.ui);
  assert.deepEqual(v.groups.map((x) => x.t), ['Belum punya harga', 'Emas', 'Perak', 'Crypto', 'Saham', 'Reksa dana', 'Mata uang', 'Properti']);
  assert.deepEqual(v.chips.map((c) => c.l), ['Semua', 'Emas', 'Perak', 'Crypto', 'Saham', 'Reksa dana', 'Mata uang', 'Properti']);
  assert.equal(v.groups[0].ket, '1 aset'); assert.equal(v.groups[3].ket, 'Harga satuan · 24 jam'); assert.equal(v.groups[7].ket, 'Harga satuan'); assert.equal(v.sembunyi, null);
  assert.equal(v.status, 'Harga otomatis diperbarui 14.32'); assert.equal(v.lama, '');
  const b = D.get('semua-crypto'), w = H.view(b.data, b.ui); assert.deepEqual(w.groups.map((x) => x.t), ['Crypto']);
  assert.deepEqual(w.groups[0].rows.map((r) => r.n + (r.cek ? '*' : '')), ['BTC*', 'USDT*', 'ETH', 'SOL']); assert.equal(typeof w.sembunyi, 'number');
  const p = D.get('properti'), x = H.view(p.data, p.ui); assert.equal(x.status, '', 'hanya aset isi sendiri: tidak ada status harga otomatis'); assert.deepEqual([x.groups[0].rows[0].satu, x.groups[0].rows[0].us], [false, '$ 52.308']);
});

test('data nyata: harga satuan, tren, dolar, sumber; hanya yang dimiliki, Semua aset memuat sisanya; aset manual dan terkunci ikut tampil', () => {
  const d = H.fromState(state(), SERI), v = H.view(d, { own: true }), by = {}; semua(v).forEach((r) => { by[r.n] = r; });
  assert.deepEqual(Object.keys(by), ['GFI', 'BTC', 'IDR', 'Rumah Depok']);
  assert.deepEqual([by.BTC.p + by.BTC.per, by.BTC.us, by.BTC.tr.t, by.BTC.s, by.BTC.satu], ['Rp 975.000.000 /BTC', '$ 60.000', '+1,7%', 'Bitcoin · CoinGecko', false]);
  assert.equal(by.GFI.perlu, true); assert.deepEqual([by.IDR.p, by.IDR.per, by.IDR.us, by.IDR.satu], ['Rp 1', '', '', true]);
  assert.deepEqual([by['Rumah Depok'].s, by['Rumah Depok'].isi, by['Rumah Depok'].tr], ['Diisi sendiri · 2 Nov', true, null]);
  const w = H.view(d, { own: false }); assert.ok(semua(w).some((r) => r.n === 'BBCA' && !r.cek)); assert.ok(semua(w).find((r) => r.n === 'BTC').cek);
  assert.equal(semua(w).find((r) => r.n === 'ETH').p, '—', 'belum dimiliki dan belum ada harga: bukan "Perlu diisi"');
  assert.equal(semua(w).length, d.A.length, 'tidak ada aset yang hilang dari daftar');
});

test('jenis di luar chip bawaan ("Lainnya") dapat chip sendiri, jadi asetnya tidak hilang', () => {
  const s = state(); s.aset.push({ aset_id: 'M', simbol: 'MOTOR', nama: 'Motor', kelas: 'Lainnya', satuan: 'unit', sumber_harga: 'manual', kunci_manual: true, status: 'aktif' });
  const v = H.view(H.fromState(s, {}), { own: false }); assert.equal(v.chips[v.chips.length - 1].l, 'Lainnya'); assert.ok(semua(v).some((r) => r.n === 'Motor'));
  assert.ok(HF.schema.ENUM.kelas.every((k) => H.JENIS.concat('Lainnya').includes(k)));
});

test('harga lama: pemberitahuan dengan jam, dengan tanggal bila bukan hari ini; tren abu-abu; hilang bila yang tampil hanya aset isi sendiri', () => {
  const lama = (h) => H.view(H.fromState(state(h), {}), { own: true });
  const v = lama({ pengaturan: { harga_terakhir: '2026-11-30 15:00 GAGAL: jaringan' } }); assert.equal(v.lama, 'Harga belum diperbarui sejak 14.32'); assert.equal(v.status, ''); assert.equal(v.tua, true);
  assert.equal(lama({ serverWaktu: '2026-12-02 08:00' }).lama, 'Harga belum diperbarui sejak 30 Nov, 14.32');
  assert.equal(H.view(H.fromState(state({ serverWaktu: '2026-12-02 08:00' }), {}), { grp: 'Properti' }).lama, '');
});

test('ubah sumber harga tampil seketika: Manual tanpa tren dan menulis "Diisi sendiri", kembali ke Otomatis memulihkan sumbernya', () => {
  const d = H.fromState(state(), SERI), i = d.A.findIndex((r) => r.id === 'AS-BTC');
  const m = K.patch(d, 'ubah', { i, nama: 'BTC', otomatis: false, harga: '1.000.000.000' }, '2026-11-30'), a = semua(H.view(m, {})).find((r) => r.n === 'BTC');
  assert.deepEqual([a.p, a.s, a.tr, a.us], ['Rp 1.000.000.000', 'Diisi sendiri · 30 Nov', null, '$ 61.538']);
  const S = K.sheet(m, { sheet: 'ubah', sel: i, opt: 0 }); assert.equal(S.fields2[0].v, 'Diambil setelah disimpan'); assert.match(S.fields2[0].hint, /^Harga perkiraan dari CoinGecko\. /);
  const o = K.patch(m, 'ubah', { i, nama: 'BTC', otomatis: true, harga: '' }, '2026-11-30'); assert.equal(semua(H.view(o, {})).find((r) => r.n === 'BTC').s, 'Bitcoin · CoinGecko');
});

test('ringkas: harga satuan untuk rincian di tab Aset', () => {
  const r = H.ringkas(H.fromState(state(), SERI));
  assert.deepEqual(r['AS-BTC'], { nm: 'Bitcoin', p: 'Rp 975.000.000', per: ' /BTC', perlu: false, k: 1, ket: '+1,7% · 24 jam' });
  assert.equal(r.R.ket, 'diisi 2 Nov'); assert.equal(r['AS-IDR'].ket, 'nilai tetap'); assert.equal(r['AS-GFI'].perlu, true);
  assert.equal(H.ringkas(H.fromState(state(), {}))['AS-BTC'].ket, '', 'riwayat harga belum dimuat: tanpa perubahan');
});
