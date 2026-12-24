// Zakat mal dari data nyata (engine/zakat-view.js) dan pembayaran (engine/zakat-bayar.js).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const src = (p) => fs.readFileSync(path.join(__dirname, '..', 'src', p), 'utf8');
function E() {
  const ctx = vm.createContext({ console, Math, Date, Object, Array, String, Number, JSON, Intl, RegExp });
  ctx.globalThis = ctx;
  ['engine/format.js', 'engine/schema.js', 'engine/catalog.js', 'engine/aset-info.js', 'engine/ledger.js', 'engine/dates.js', 'engine/kurs.js', 'engine/valuation.js', 'engine/piutang.js', 'engine/zakat.js', 'engine/angka.js',
    'engine/tren-garis.js', 'engine/beranda.js', 'engine/pengaturan.js', 'engine/zakat-bayar.js', 'engine/zakat-view.js'].forEach((f) => vm.runInContext(src(f), ctx, { filename: f }));
  return ctx.HF;
}
const HARI = '2026-11-30';
function state(H, extra) {
  return Object.assign({
    serverWaktu: HARI + ' 10:00', pengaturan: {}, aset: H.catalog.all(),
    anggota: [{ anggota_id: 'PM-001', nama: 'Azlan', aktif: true }, { anggota_id: 'PM-002', nama: 'Yumna', aktif: true }],
    lokasi: [{ lokasi_id: 'LK-001', nama: 'Brankas', aktif: true }],
    transaksi: [{ trx_id: 'TX-1', tanggal: H.dates.addDays(HARI, -354), jenis: 'Saldo awal', anggota_id: 'PM-001', aset_id: 'AS-PERAK', lokasi_id: 'LK-001', jumlah: 612, status: 'aktif' }],
    harga: { terakhir: { 'AS-PERAK': { harga: 46600, mata_uang: 'IDR', sumber: 'logam', waktu: HARI + ' 09:05' }, 'AS-EMAS': { harga: 2380000, mata_uang: 'IDR', sumber: 'logam', waktu: HARI + ' 09:05' } }, kursSeries: [] },
    zakatBayar: []
  }, extra || {});
}

test('Zakat nyata: perak 612 g jatuh tempo hari ini, Rp 712.980 seperti board 08-Zakat-2b', () => {
  const H = E(), v = H.zakatView.fromState(state(H), {});
  assert.equal(v.zM, 'Azlan'); assert.equal(v.canPay, true);
  assert.equal(v.dueAmt, 'Rp 712.980'); assert.equal(v.dueBadge, 'Jatuh tempo hari ini');
  assert.match(v.dueNote, /^2,5% × 612 g = 15,3 g perak × Rp 46.600 per gram \(harga otomatis\)\. Haul selesai hari ini, 30 Nov 2026\.$/);
  const perak = v.cards[1];
  assert.equal(perak.status, 'Haul selesai'); assert.equal(perak.day, 354); assert.equal(perak.parts, 'fisik 612 g');
  assert.equal(v.hargaText, 'Emas Rp 2.380.000/g · Perak Rp 46.600/g'); assert.equal(v.hargaLabel, 'Harga acuan zakat · otomatis, 09.05');
  assert.equal(v.histGroups[1].rows[0].b, 'belum dibayar');
});

test('Bayar dari luar: haul ditutup, haul baru mulai hari ini (hari 1); urungkan mengembalikan', () => {
  const H = E(), s = state(H), v = H.zakatView.fromState(s, {});
  const r = H.zakatBayar.buat(s, v.req, { hariIni: HARI, now: HARI + ' 10:01', trxId: 'TX-9' });
  assert.equal(r.trx, null); assert.equal(r.bayar.jumlah_idr, 712980); assert.equal(r.bayar.bayar_id, 'ZB-001');
  const s2 = Object.assign({}, s, { zakatBayar: [r.bayar] }), v2 = H.zakatView.fromState(s2, {});
  assert.equal(v2.canPay, false); assert.equal(v2.dueAmt, 'Rp 0');
  assert.match(v2.dueNote, /^Terakhir dibayar 30 Nov 2026: Rp 712\.980 \(zakat perak\)\. Haul berikutnya selesai ± 19 Nov 2027\.$/);
  assert.equal(v2.cards[1].day, 1); assert.equal(v2.cards[1].status, 'Haul berjalan');
  assert.equal(v2.histGroups[1].rows[0].b, 'dibayar');
  assert.equal(H.zakatBayar.buat(s2, v.req, { hariIni: HARI, now: HARI, trxId: 'TX-8' }).error, 'Haul ini tidak sedang jatuh tempo. Muat ulang lalu coba lagi.');
  const b = H.zakatBayar.batal(s2, 'ZB-001'); assert.deepEqual(JSON.parse(JSON.stringify(b)), { bayarPatch: { status: 'dihapus' }, trxId: null });
});

test('Bayar dari aset perak: transaksi Zakat 15,3 g, peringatan dekat nishob, saldo berkurang', () => {
  const H = E(), s = state(H), v = H.zakatView.fromState(s, { src: 'aset', sheet: 'bayar' });
  assert.equal(v.pickName, 'Perak fisik · Brankas'); assert.equal(v.pickCut, '15,3 g'); assert.equal(v.nearWarn, true); assert.equal(v.belowWarn, false);
  const r = H.zakatBayar.buat(s, v.req, { hariIni: HARI, now: HARI + ' 10:01', trxId: 'TX-9' });
  assert.equal(r.trx.jenis, 'Zakat'); assert.equal(r.trx.link_id, 'ZB-001'); assert.equal(r.bayar.trx_id, 'TX-9');
  const bal = H.ledger.balances(s.transaksi.concat([r.trx]));
  assert.ok(Math.abs(bal[H.ledger.key('PM-001', 'AS-PERAK', 'LK-001')] - (612 - 15.3)) < 1e-9);
  // lebih besar dari saldo ditolak
  const besar = H.zakatView.fromState(s, { src: 'aset', amt: '99.000.000' });
  assert.equal(besar.over, true);
});

test('Kosong tanpa emas/perak; pengingat 5 pilihan disimpan sebagai 11111 / tidak', () => {
  const H = E(), v = H.zakatView.fromState(state(H, { transaksi: [] }), {});
  assert.equal(v.kosong, true); assert.equal(v.cards.length, 0);
  assert.equal(H.zakatView.remText([true, false, true, true, true]), '10111'); assert.equal(H.zakatView.remText([false, false, false, false, false]), 'tidak');
  assert.deepEqual(Array.from(H.zakatView.remParse('')), [true, true, true, true, true]);
  assert.equal(v.remSum, 'Aktif · 5 pengingat');
});

test('Bayar dari aset: jumlah gram dibulatkan 6 desimal (Rp bulat tidak menghasilkan 2,49999993 g)', () => {
  const H = E(), s = state(H), v = H.zakatView.fromState(s, { src: 'aset', sheet: 'bayar' });
  const req = Object.assign({}, v.req, { jumlah: 15.29999993 });
  assert.equal(H.zakatBayar.buat(s, req, { hariIni: HARI, now: HARI + ' 10:01', trxId: 'TX-9' }).trx.jumlah, 15.3);
});

test('Dolar di Zakat: jumlah wajib, harga acuan, dan bayar diketik dalam USD disimpan sebagai Rupiah kurs hari ini', () => {
  const H = E(), s = state(H); s.harga.kursSeries = [{ waktu: HARI + ' 09:00', harga: 16420 }];
  const v = H.zakatView.fromState(s, {});
  assert.equal(v.dueUsd, '$ 43,42'); assert.equal(v.hargaUsd, 'Emas $ 144,95/g · Perak $ 2,84/g');
  assert.equal(v.histGroups[1].rows[0].u, '$ 43,42');
  // Rupiah tetap bawaan; tidak diketik = jumlah persis, walau ditampilkan dalam USD
  assert.equal(v.cur, 'IDR'); assert.equal(v.payAmt, '712.980'); assert.equal(v.payEq, 'Setara $ 43,42.');
  const u = H.zakatView.fromState(s, { cur: 'USD' });
  assert.equal(u.payAmt, '43,42'); assert.equal(u.payEq, 'Setara Rp 712.980 dengan kurs Rp 16.420.'); assert.equal(u.req.jumlah_idr, 712980);
  // diketik: 50 dolar → Rp 821.000; berpindah kolom membawa angka yang sama
  const k = H.zakatView.fromState(s, { cur: 'USD', amt: '50' });
  assert.equal(k.req.jumlah_idr, 821000); assert.equal(k.payLain, '821.000'); assert.equal(k.okTxt, 'Pembayaran zakat $ 50,00 dicatat');
  assert.equal(H.zakatView.fromState(s, { amt: '821.000' }).payLain, '50,00');
  // tanpa kurs: hanya Rupiah
  const t = H.zakatView.fromState(state(H), { cur: 'USD' });
  assert.equal(t.cur, 'IDR'); assert.equal(t.curs.length, 0); assert.equal(t.dueUsd, ''); assert.equal(t.hargaUsd, ''); assert.equal(t.payEq, ''); assert.equal(t.req.jumlah_idr, 712980);
});

test('Bayar zakat dari USDT: kolom langsung dalam USD, saldo USDT berkurang dua desimal', () => {
  const H = E(), usdt = H.catalog.all().filter((a) => a.simbol === 'USDT')[0], s = state(H);
  s.harga.kursSeries = [{ waktu: HARI + ' 09:00', harga: 16420 }]; s.harga.terakhir[usdt.aset_id] = { harga: 16420, mata_uang: 'IDR', sumber: 'x', waktu: HARI + ' 09:05' };
  s.transaksi.push({ trx_id: 'TX-2', tanggal: HARI, jenis: 'Saldo awal', anggota_id: 'PM-001', aset_id: usdt.aset_id, lokasi_id: 'LK-001', jumlah: 50, status: 'aktif' });
  const v = H.zakatView.fromState(s, { src: 'aset', pick: 1 });
  assert.equal(v.pickName, 'USDT · Brankas'); assert.equal(v.cur, 'USD'); assert.equal(v.pickCut, '43,42 USDT'); assert.equal(v.payAmt, '43,42'); assert.equal(v.over, false);
});

test('Nishob: nilai hari ini dalam Rupiah dan dolar, hilang tanpa harga', () => {
  const H = E(), s = state(H); s.harga.kursSeries = [{ waktu: HARI + ' 09:00', harga: 16420 }];
  const r = H.pengaturan.rows({}, H.zakatView.hargaGram(s));
  assert.deepEqual(Array.from(r).map((x) => x.eq), ['Setara Rp 202,3 jt · $ 12.320', 'Setara Rp 27,7 jt · $ 1.689']);
  assert.equal(H.pengaturan.rows({})[0].eq, '');
  assert.equal(H.pengaturan.rows({ nisab_perak_gram: '600' }, H.zakatView.hargaGram(state(H)))[1].eq, 'Setara Rp 28,0 jt');
});
