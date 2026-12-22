const test = require('node:test');
const assert = require('node:assert/strict');
global.HF = {};
['format', 'schema', 'catalog', 'aset-info', 'populer', 'ledger', 'valuation', 'piutang', 'zakat', 'beranda', 'kelola', 'harga-terkini'].forEach((f) => require('../src/engine/' + f + '.js'));
const K = globalThis.HF.kelola, C = globalThis.HF.catalog;

const T = (o) => Object.assign({ status: 'aktif', anggota_id: 'PM-001', lokasi_id: 'LK-001', jam: '09:00', sumber: 'manual' }, o);
function state(extra) {
  const aset = C.all().concat([{ aset_id: 'AS-X1', simbol: 'GFI2', nama: 'Emas perhiasan', kelas: 'Emas', bentuk: 'Fisik', satuan: 'gram', mata_uang_harga: 'IDR', sumber_harga: 'manual', kunci_manual: true, status: 'aktif' }]);
  return Object.assign({
    aset, anggota: [{ anggota_id: 'PM-001', nama: 'Azlan', aktif: true }], lokasi: [{ lokasi_id: 'LK-001', nama: 'Brankas', aktif: true }], piutang: [],
    transaksi: [
      T({ trx_id: 'A', jenis: 'Saldo awal', tanggal: '2026-05-01', aset_id: 'AS-PAXG', jumlah: 2 }),
      T({ trx_id: 'B', jenis: 'Saldo awal', tanggal: '2026-06-01', aset_id: 'AS-ETH', jumlah: 1 }),
      T({ trx_id: 'C', jenis: 'Keluar', tanggal: '2026-08-20', aset_id: 'AS-ETH', jumlah: 1 })
    ],
    harga: { terakhir: { 'AS-PAXG': { harga: 3650, mata_uang: 'USD', status: 'ok', waktu: '2026-11-28 10:00' }, 'AS-X1': { harga: 1900000, mata_uang: 'IDR', status: 'manual', waktu: '2026-11-02 09:00' } },
      kursSeries: [{ waktu: '2026-11-28 10:00', harga: 16250 }] }
  }, extra || {});
}
const by = (d, id) => d.A.find((r) => r.id === id);

test('fromState: dimiliki, terjual habis, belum dimiliki, harga otomatis dalam Rp, harga manual dengan tanggal', () => {
  const d = K.fromState(state());
  const paxg = by(d, 'AS-PAXG');
  assert.equal(paxg.own, true); assert.equal(paxg.auto, true); assert.equal(paxg.b, 'Rp 59.312.500'); assert.equal(K.sub(paxg), 'per token · otomatis');
  const eth = by(d, 'AS-ETH');
  assert.equal(eth.own, false); assert.equal(eth.sold, 'terjual habis Agu 2026'); assert.equal(eth.n, 2); assert.equal(K.sub(eth), 'per ETH · otomatis · terjual habis Agu 2026');
  const btc = by(d, 'AS-BTC'); assert.equal(btc.n, 0); assert.equal(K.sub(btc), 'per BTC · otomatis · belum dimiliki'); assert.equal(btc.perlu, false); assert.equal(btc.b, ''); // belum dimiliki: tidak perlu harga
  const s2 = state(); s2.transaksi.push(T({ trx_id: 'Q', jenis: 'Saldo awal', tanggal: '2026-10-01', aset_id: 'AS-BTC', jumlah: 1 }));
  const btc2 = by(K.fromState(s2), 'AS-BTC'); assert.equal(btc2.perlu, true); assert.equal(btc2.b, 'Perlu diisi'); // dimiliki tanpa harga
  assert.equal(by(d, 'AS-USD').b, 'Rp 16.250'); assert.equal(K.sub(by(d, 'AS-USD')), 'Dolar AS · otomatis · belum dimiliki');
  const x1 = by(d, 'AS-X1'); assert.equal(K.sub(x1), 'per gram · diisi 2 Nov · belum dimiliki'); assert.equal(x1.b, 'Rp 1.900.000');
  assert.equal(by(d, 'AS-IDR').perlu, false);
});

test('aturan hapus: dimiliki -> tolak; terjual habis dengan riwayat -> sembunyikan; tanpa riwayat -> hapus', () => {
  const d = K.fromState(state());
  assert.equal(K.hapusKeputusan(by(d, 'AS-PAXG')), 'tolak');
  assert.equal(K.hapusKeputusan(by(d, 'AS-ETH')), 'sembunyikan');
  assert.equal(K.hapusKeputusan(by(d, 'AS-ANTM')), 'hapus');
  assert.match(K.cekStatus({ a: 'PAXG', own: true, n: 3 }, 'aktif', 'hapus'), /masih dimiliki/);
  assert.match(K.cekStatus({ a: 'ETH', own: false, n: 2 }, 'aktif', 'hapus'), /Sembunyikan saja/);
  assert.equal(K.cekStatus({ a: 'ETH', own: false, n: 2 }, 'aktif', 'sembunyikan'), '');
  assert.equal(K.cekStatus({ a: 'ANTM', own: false, n: 0 }, 'aktif', 'hapus'), '');
});

test('piutang berjalan dan transaksi yang sudah dihapus tetap dihitung: tidak boleh disembunyikan/dihapus', () => {
  const s = state({ piutang: [{ aset_id: 'AS-ETH', status: 'berjalan' }] });
  assert.equal(by(K.fromState(s), 'AS-ETH').own, true);
  const s2 = state(); s2.transaksi.push(T({ trx_id: 'D', jenis: 'Saldo awal', tanggal: '2026-09-01', aset_id: 'AS-ANTM', jumlah: 1, status: 'dihapus' }));
  const antm = by(K.fromState(s2), 'AS-ANTM'); assert.equal(antm.n, 1); assert.equal(K.hapusKeputusan(antm), 'sembunyikan');
});

test('tersembunyi dan dihapus keluar dari daftar; katalog menawarkan yang belum ada atau sudah dihapus (BNB hanya di katalog)', () => {
  const s = state(); s.aset.find((a) => a.aset_id === 'AS-ETH').status = 'tersembunyi'; s.aset.find((a) => a.aset_id === 'AS-ANTM').status = 'dihapus';
  const d = K.fromState(s);
  assert.equal(by(d, 'AS-ETH'), undefined); assert.equal(by(d, 'AS-ANTM'), undefined);
  assert.deepEqual(d.HID.map((r) => r.id), ['AS-ETH']);
  assert.deepEqual(d.KAT.map((k) => k.n).sort(), ['ANTM', 'BNB']);
  assert.deepEqual(K.katalog(d, 'bn', 'Semua').map((k) => k.n), ['BNB']);
  assert.deepEqual(K.katalog(d, '', 'Saham').map((k) => k.n), ['ANTM']);
});

test('list: kelompok per jenis, "Lainnya" memuat jumlah tersembunyi, pemberitahuan harga untuk aset yang perlu diisi', () => {
  const s0 = state(); s0.transaksi.push(T({ trx_id: 'Q', jenis: 'Saldo awal', tanggal: '2026-10-01', aset_id: 'AS-BTC', jumlah: 1 }));
  const d = K.fromState(s0), l = K.list(d);
  assert.equal(l.groups[l.groups.length - 1].t, 'Lainnya'); assert.equal(l.groups[l.groups.length - 1].rows[0].b, '0');
  assert.ok(l.need > 0);
  assert.ok(l.groups.find((g) => g.t === 'Crypto').rows.some((r) => r.bad));
});

test('cekUbah dan namaPatch: nama kosong, manual tanpa harga, otomatis tanpa sumber; " fisik" tidak ikut disimpan', () => {
  const r = { canAuto: false, punyaHarga: false, unit: 'gram' };
  assert.equal(K.cekUbah(r, { nama: ' ', otomatis: false, harga: '1' }), 'Nama aset wajib diisi.');
  assert.equal(K.cekUbah(r, { nama: 'A', otomatis: true }), 'Aset ini tidak punya sumber harga otomatis.');
  assert.equal(K.cekUbah(r, { nama: 'A', otomatis: false, harga: '' }), 'Isi harga per gram.');
  assert.equal(K.cekUbah(Object.assign({}, r, { punyaHarga: true }), { nama: 'A', otomatis: false, harga: '' }), '');
  assert.deepEqual(K.namaPatch({ simbol: 'EMAS', nama: 'Emas', bentuk: 'Fisik', sumber_harga: 'logam' }, 'Emas Antam fisik'), { nama: 'Emas Antam' });
  const slv = { simbol: 'SLV', nama: 'iShares Silver Trust', bentuk: 'Digital', sumber_harga: 'saham' };
  assert.deepEqual(K.namaPatch(slv, ' SLV '), {}); assert.deepEqual(K.namaPatch(slv, 'Perak saya'), { simbol: 'Perak saya' }); // nama lengkap tidak tertimpa
  assert.deepEqual(K.namaPatch({ simbol: 'X', nama: 'Emas perhiasan', bentuk: 'Fisik', sumber_harga: 'manual' }, 'Perhiasan'), { nama: 'Perhiasan' });
});

test('patch: ubah, sembunyikan, tampilkan, hapus, katalog, manual mengubah salinan, bukan data asli', () => {
  const d = K.fromState(state()), ix = (id) => d.A.findIndex((r) => r.id === id), jumlah = d.A.length;
  const u = K.patch(d, 'ubah', { i: ix('AS-PAXG'), nama: 'PAXG', otomatis: false, harga: '3.700.000' }, '2026-11-28');
  assert.equal(u.A[ix('AS-PAXG')].auto, false); assert.equal(u.A[ix('AS-PAXG')].b, 'Rp 3.700.000'); assert.equal(u.A[ix('AS-PAXG')].diisi, 'diisi 28 Nov');
  assert.equal(d.A[ix('AS-PAXG')].auto, true); // asli utuh
  const s = K.patch(d, 'sembunyikan', { i: ix('AS-ETH') });
  assert.equal(s.A.length, jumlah - 1); assert.equal(s.HID[0].hidNote, 'Terjual habis Agu 2026 · 2 transaksi');
  const t = K.patch(s, 'tampilkan', { i: 0 }); assert.equal(t.A.length, jumlah); assert.equal(t.HID.length, 0);
  assert.equal(K.patch(d, 'hapus', { i: ix('AS-ANTM') }).A.length, jumlah - 1);
  const k = K.patch(d, 'katalog', { id: 'AS-BNB' }); assert.equal(k.A.length, jumlah + 1); assert.ok(!k.KAT.some((x) => x.id === 'AS-BNB'));
  const m = K.patch(d, 'manual', { nama: 'Emas perhiasan', kelas: 'Emas', satuan: 'gram', harga: '1.900.000' }, '2026-11-28');
  assert.equal(m.A[m.A.length - 1].b, 'Rp 1.900.000');
});

test('sheet: ubah (otomatis/manual), hapus tiga jalur, tersembunyi, tambah dan saldo', () => {
  const g = require('../src/demo/info-demo.js') && require('../src/demo/kelola-demo.js') && globalThis.HF.kelolaDemo.get('ubah-otomatis'), d = g.data;
  let S = K.sheet(d, g.ui); assert.equal(S.title, 'Ubah BTC'); assert.equal(S.fields2[0].l, 'Harga otomatis sekarang'); assert.equal(S.fields2[0].v, 'Rp 1.452.000.000 per BTC'); assert.equal(S.optDef, 0);
  S = K.sheet(d, Object.assign({}, g.ui, { opt: 1 })); assert.equal(S.fields2[0].l, 'Harga manual per BTC (Rp)'); assert.equal(S.fields2[0].v, '1.452.000.000');
  const h = (n) => K.sheet(d, { sheet: 'hapus', sel: d.A.findIndex((r) => r.a === n) });
  assert.equal(h('PAXG').title, 'PAXG belum bisa dihapus'); assert.deepEqual(h('PAXG').lines[0], ['Saldo', '0,74 token · 4 anggota']);
  assert.equal(h('ETH').primary.l, 'Sembunyikan dari daftar'); assert.equal(h('SOL').title, 'Hapus SOL?'); assert.equal(h('SOL').primary.danger, true);
  const gf = K.sheet(d, { sheet: 'ubah', sel: d.A.findIndex((r) => r.a === 'GFI') }); assert.equal(gf.primary.l, 'Simpan harga'); assert.equal(gf.fields2[0].l, 'Harga manual per lembar (US$)');
  assert.equal(K.sheet(d, { sheet: 'tersembunyi', hid: 1 }).primary.l, 'Tampilkan Emas UBS lagi');
  assert.equal(K.sheet(d, { sheet: 'tambah', pk: 'Saham' }).picker.sections[0].items.map((x) => x.n).join(), 'ANTM,TLKM'); // data contoh tanpa daftar populer: hanya katalog
});

test('urutan jenis dari nilai terbesar (aturan proyek), bukan urutan tetap', () => {
  const s = state(); s.transaksi.push(T({ trx_id: 'Z', jenis: 'Saldo awal', tanggal: '2026-09-01', aset_id: 'AS-X1', jumlah: 1000 })); // emas perhiasan 1000 g x 1,9 jt
  const d = K.fromState(s); assert.equal(d.order[0], 'Emas');
  s.transaksi.push(T({ trx_id: 'Y', jenis: 'Saldo awal', tanggal: '2026-09-01', aset_id: 'AS-IDR', jumlah: 5e10 }));
  assert.equal(K.fromState(s).order[0], 'Mata uang');
});

test('picker Tambah aset (data nyata): populer per jenis tanpa yang sudah ada; pencarian menyaring, mencatat yang sudah ada, dan gagal jadi pemberitahuan', () => {
  const d = K.fromState(state()), P = globalThis.HF.populer, ids = (x) => x.sections.reduce((a, s) => a.concat(s.items.map((i) => i.n)), []);
  const semua = K.picker(d, { pk: 'Semua' }); assert.equal(semua.chips.join(), 'Semua,Crypto,Saham,Emas,Perak,Mata uang');
  assert.ok(ids(semua).length >= 10 && ids(semua).length <= 40);
  const cr = K.picker(d, { pk: 'Crypto' }); assert.equal(cr.sections[cr.sections.length - 1].t, 'Crypto populer');
  assert.ok(!ids(cr).includes('BTC') && !ids(cr).includes('USDT') && ids(cr).includes('XRP')); // yang sudah di daftar tidak ditawarkan
  const urut = K.picker(d, { pk: 'Crypto', urut: ['solana', 'ripple'] }).sections.find((x) => x.t === 'Crypto populer'); assert.deepEqual(urut.items.slice(0, 2).map((i) => i.n), ['SOL', 'XRP']); // urutan hidup dari nilai pasar; BNB ada di katalog, bukan di sini
  const sa = K.picker(d, { pk: 'Saham' }), cs = sa.sections.find((s) => s.t === 'Saham populer'); assert.ok(cs.items.length > 10 && cs.items.length <= 20 && cs.items.every((i) => i.c === 'Saham'));
  assert.equal(K.picker(d, { pk: 'Mata uang' }).sections.slice(-1)[0].items.length >= 15, true);
  // pencarian: daftar tetap dan hasil jaringan digabung; PAXG sudah ada dan disebut di catatan
  const hasil = [{ key: 'coingecko:kinesis-gold', n: 'KAU', f: 'Kinesis Gold · peringkat 120', c: 'Emas' }, { key: 'coingecko:pax-gold', n: 'PAXG', f: 'PAX Gold', c: 'Emas' }, { key: 'coingecko:goldfish-gold', n: 'GGBR', f: 'Goldfish Gold', c: 'Crypto' }];
  const p = K.picker(d, { q: 'gold', pk: 'Semua', hasil: hasil }); assert.equal(p.sections[0].t, 'Hasil pencarian · harga otomatis');
  assert.deepEqual(p.sections[0].items.filter((i) => !P.ETF_LOGAM[i.key.slice(6)] || /^(GLD|IAU)$/.test(i.n)).map((i) => i.n).sort(), ['GGBR', 'GLD', 'IAU', 'KAU', 'XAUM']); // PAXG disembunyikan: sudah ada; XAUM, GLD, IAU dari daftar tetap, KAU dari jaringan
  assert.match(p.note, /sudah ada di daftar/);
  assert.deepEqual(K.picker(d, { q: 'gold', pk: 'Crypto', hasil: hasil }).sections[0].items.map((i) => i.n), ['GGBR']);
  const g = K.picker(d, { q: 'pepe', pk: 'Crypto', cariGagal: true }); assert.equal(g.sections.length, 0); assert.match(g.notice.t, /belum tersambung/); assert.equal(g.notice.act, 'Coba lagi');
  assert.equal(K.picker(d, { q: 'pepe', pk: 'Crypto', cariGagal: true, hasil: [{ key: 'coingecko:pepe', n: 'PEPE', f: 'Pepe', c: 'Crypto' }] }).notice, null);
  const m = K.picker(d, { q: 'xrp', pk: 'Semua', mencari: true }); assert.equal(m.notice.t, 'Mencari di sumber harga...'); assert.equal(m.notice.act, undefined); // sumber belum menjawab
  assert.equal(K.picker(d, { q: 'xrp', pk: 'Semua', mencari: true, hasil: [{ key: 'coingecko:ripple', n: 'XRP', f: 'XRP', c: 'Crypto' }] }).notice, null); // hasil pertama tampil tanpa menunggu sumber lain
  assert.ok(P.TANGGAL);
});

test('Ubah token crypto: Jenis aset (Crypto, Emas, Perak), setara gram hanya untuk Emas dan Perak, wajib diisi; lainnya tetap tampil Jenis tanpa pilihan', () => {
  const s = state(); const d = K.fromState(s), i = d.A.findIndex((r) => r.simbol === 'BTC');
  let S = K.sheet(d, { sheet: 'ubah', sel: i });
  assert.deepEqual(S.fields.map((f) => f.l), ['Nama', 'Jenis aset', 'Satuan']); assert.deepEqual(S.fields[1].seg, ['Crypto', 'Emas', 'Perak']); assert.equal(S.fields[1].v, 'Crypto');
  assert.match(S.fields[1].hint, /Zakat yang sudah dibayar tidak berubah/);
  S = K.sheet(d, { sheet: 'ubah', sel: i, kelas: 'Emas' });
  assert.deepEqual(S.fields.map((f) => f.l), ['Nama', 'Jenis aset', 'Berat per 1 token (gram)', 'Satuan']); assert.equal(S.fields[2].v, '');
  const r = d.A[i];
  assert.match(K.cekUbah(r, { nama: 'BTC', otomatis: true, kelas: 'Emas', gram: '' }), /setara gram/); assert.equal(K.cekUbah(r, { nama: 'BTC', otomatis: true, kelas: 'Emas', gram: '1' }), '');
  assert.equal(K.cekUbah(r, { nama: 'BTC', otomatis: true, kelas: 'Crypto' }), '');
  const n = K.patch(d, 'ubah', { i: i, nama: 'BTC', otomatis: true, kelas: 'Emas', gram: '1' }, '2026-11-28'); assert.equal(n.A[i].kelas, 'Emas'); assert.equal(d.A[i].kelas, 'Crypto');
  const fisik = d.A.findIndex((x) => x.simbol === 'EMAS' || x.a === 'Emas fisik'); assert.deepEqual(K.sheet(d, { sheet: 'ubah', sel: fisik }).fields.map((f) => f.l), ['Nama', 'Jenis', 'Satuan']);
});

test('Pencarian Yahoo: ETF seperti SLV ikut, ETF luar bursa BEI/AS dan reksa dana tidak', () => {
  const j = JSON.stringify({ quotes: [
    { symbol: 'SLV', quoteType: 'ETF', exchange: 'PCX', longname: 'iShares Silver Trust' },
    { symbol: 'SLVM', quoteType: 'EQUITY', exchange: 'NYQ', shortname: 'Sylvamo' },
    { symbol: 'SLVU.TO', quoteType: 'ETF', exchange: 'TOR', shortname: 'Toronto ETF' },
    { symbol: 'BBRIOXX', quoteType: 'MUTUALFUND', exchange: 'NAS', shortname: 'Dana' },
    { symbol: 'XLK.JK', quoteType: 'ETF', exchange: 'JKT', shortname: 'ETF BEI' }] });
  const r = globalThis.HF.populer.parse.yahooCari(j);
  assert.deepEqual(r.map((x) => x.key), ['saham:SLV', 'saham:SLVM', 'saham:XLK.JK']);
  assert.match(r[0].f, /ETF/);
  assert.equal(r[0].c, 'Perak'); // ETF perak fisik: masuk Perak (zakat), bukan Saham
  assert.equal(r[1].c, 'Saham');
});

test('ETF emas/perak (GLD, IAU, SLV): kelas Emas/Perak dengan gram per lembar, tampil di chip Emas/Perak, campuran Semua tidak berubah', () => {
  const P = globalThis.HF.populer;
  const slv = P.jadiAset({ key: 'saham:SLV', n: 'SLV', f: 'iShares Silver Trust · ETF' });
  assert.deepEqual([slv.kelas, slv.satuan, slv.gram_per_unit, slv.kategori_zakat, slv.sumber_harga, slv.kode_sumber, slv.mata_uang_harga], ['Perak', 'lembar', globalThis.HF.catalog.gramEtf('SLV'), 'perak', 'saham', 'SLV', 'USD']);
  const gld = P.jadiAset({ key: 'saham:GLD', n: 'GLD', f: 'x' });
  assert.deepEqual([gld.kelas, gld.gram_per_unit, gld.kategori_zakat, gld.nama], ['Emas', globalThis.HF.catalog.gramEtf('GLD'), 'emas', 'SPDR Gold Shares']);
  assert.equal(P.jadiAset({ key: 'saham:AAPL', n: 'AAPL', f: 'Apple' }).kelas, 'Saham');
  const emas = P.daftar('Emas', [], null)[0].items.map((i) => i.n), perak = P.daftar('Perak', [], null)[0].items.map((i) => i.n);
  assert.ok(emas.includes('GLD') && emas.includes('IAU') && !emas.includes('SLV'));
  assert.ok(perak.includes('SLV'));
  const bSlv = P.daftar('Perak', [], null)[0].items.find((i) => i.n === 'SLV'); assert.deepEqual([bSlv.nm, bSlv.f], ['iShares Silver Trust', 'ETF BlackRock · bursa AS · harga Yahoo Finance']);
  assert.ok(!P.daftar('Semua', [], null)[0].items.some((i) => P.ETF_LOGAM[i.key.replace('saham:', '')]));
  assert.deepEqual(P.cariTetap('gold', 'Emas', []).map((i) => i.n).filter((n) => P.ETF_LOGAM[n]).slice(0, 2), ['GLD', 'IAU']);
  // sudah ada di daftar keluarga: tidak ditawarkan lagi
  assert.ok(!P.daftar('Perak', [Object.assign({ aset_id: 'AS-020', status: 'aktif' }, slv)], null).some((s) => s.items.some((i) => i.n === 'SLV')));
});

test('Pencarian CoinGecko: token saham/ETF (Dinari, Ondo, xStock, Robinhood) tetap Crypto, diberi pill dan diurutkan ke bawah', () => {
  const j = JSON.stringify({ coins: [
    { id: 'ishares-silver-trust-dinari-tokenized-etf', symbol: 'slv', name: 'iShares Silver Trust (Dinari Tokenized ETF)', market_cap_rank: 10155 },
    { id: 'ishares-silver-trust-xstock', symbol: 'slvx', name: 'iShares Silver Trust xStock' },
    { id: 'ishares-silver-trust-robinhood-tokenized-stock', symbol: 'slv', name: 'iShares Silver Trust • Robinhood Token' },
    { id: 'pax-gold', symbol: 'paxg', name: 'PAX Gold' },
    { id: 'bitcoin', symbol: 'btc', name: 'Bitcoin' }] });
  const r = globalThis.HF.populer.parse.coingeckoCari(j);
  assert.deepEqual(r.map((x) => x.n), ['PAXG', 'BTC', 'SLV', 'SLVX', 'SLV']); // crypto biasa dulu, token tiruan di bawah (urutan aslinya tetap)
  assert.deepEqual(r.map((x) => x.c), ['Emas', 'Crypto', 'Crypto', 'Crypto', 'Crypto']);
  assert.deepEqual(r.map((x) => x.w || ''), ['', '', 'Bukan saham/ETF asli', 'Bukan saham/ETF asli', 'Bukan saham/ETF asli']);
  r.forEach((x) => assert.doesNotMatch(x.f, /bukan yang asli/)); // keterangan tidak lagi memuat label; pill di baris sendiri
});

test('Tambah aset: hasil di chip lain ditunjukkan ("Tidak ada di Saham. ... ditemukan di Emas · Perak")', () => {
  const K = globalThis.HF.kelola, P = globalThis.HF.populer;
  const d = K.fromState(state());
  const v = K.picker(d, { q: 'kinesis', pk: 'Saham', hasil: [] });
  assert.equal(v.sections.length, 0);
  assert.deepEqual(JSON.parse(JSON.stringify(v.lain)), { t: 'Tidak ada di Saham. “kinesis” ditemukan di', chips: [{ l: 'Emas', n: 1 }, { l: 'Perak', n: 1 }] });
  const e = K.picker(d, { q: 'kinesis', pk: 'Emas', hasil: [] });
  assert.equal(e.lain.t, '“kinesis” juga ditemukan di'); assert.deepEqual(e.lain.chips.map((c) => c.l), ['Perak']);
  assert.equal(K.picker(d, { q: 'kinesis', pk: 'Semua', hasil: [] }).lain, null);
  assert.equal(K.picker(d, { q: 'kinesis', pk: 'Saham', hasil: [], mencari: true }).lain, null); // masih mencari: belum disimpulkan
  assert.equal(P.lainChip('x', 'Saham', []), null);
});

test('Daftar aset: harga dolar di bawah harga Rupiah (kurs terakhir), kosong untuk Dolar AS dan baris tanpa harga', () => {
  const d = K.fromState(state());
  assert.equal(by(d, 'AS-PAXG').u, '$ 3.650'); // 59.312.500 / 16.250
  assert.equal(by(d, 'AS-X1').u, '$ 117'); // harga manual Rupiah ikut
  assert.equal(by(d, 'AS-USD').u, ''); // Dolar AS sendiri
  assert.equal(by(d, 'AS-BTC').u, ''); // belum ada harga
  const rows = [].concat(...K.list(d).groups.map((g) => g.rows));
  assert.equal(rows.find((r) => r.a === 'PAXG').u, '$ 3.650');
});

test('populer: Majoris masuk daftar Semua dan pencarian, jadi aset Reksa dana harga otomatis', () => {
  const P = globalThis.HF.populer;
  const semua = P.daftar('Semua', [], null)[0].items.filter((i) => i.c === 'Reksa dana');
  assert.equal(semua.length, 1); assert.equal(semua[0].n, 'Majoris Pasar Uang Syariah Indonesia');
  assert.equal(P.cariTetap('majoris', 'Semua', []).length, 1);
  assert.equal(P.cariTetap('majoris', 'Saham', []).length, 0);
  const a = P.jadiAset(semua[0]);
  assert.deepEqual([a.kelas, a.satuan, a.mata_uang_harga, a.sumber_harga, a.kategori_zakat, a.nama], ['Reksa dana', 'unit', 'IDR', 'reksa', '', 'Majoris Pasar Uang Syariah Indonesia']);
  assert.equal(P.kunci(a), semua[0].key);
  assert.equal(P.daftar('Semua', [a], null)[0].items.some((i) => i.c === 'Reksa dana'), false); // sudah ada: tidak ditawarkan lagi
});

test('ETF logam: gram per lembar dikoreksi otomatis sesuai biaya trust, dipakai zakat lewat gramPerUnit', () => {
  const C = globalThis.HF.catalog, acuan = Date.UTC(2026, 10, 25), tahun = 365.25 * 864e5;
  assert.equal(C.gramEtf('SLV', acuan), 28.076);
  assert.equal(C.gramEtf('SLV', acuan + tahun), 27.9356); // 28,076 × (1 − 0,5%)
  assert.equal(C.gramEtf('GLD', acuan + tahun), 2.8376);
  assert.equal(C.gramEtf('IAU', acuan + tahun), 0.5829);
  assert.equal(C.gramEtf('AAPL'), null);
  const slv = { kelas: 'Perak', satuan: 'lembar', gram_per_unit: 28.076, sumber_harga: 'saham', kode_sumber: 'SLV', mata_uang_harga: 'USD' };
  assert.equal(C.gramPerUnit(slv), C.gramEtf('SLV')); // nilai lama di Sheet tidak dipakai
  assert.equal(C.gramPerUnit(Object.assign({}, slv, { kode_sumber: 'XYZ', gram_per_unit: 5 })), 5);
});

test('Semua ETF emas/perak fisik (bursa AS dan BEI) masuk Emas/Perak dengan gram; dana tambang, opsi, dan campuran tetap Saham', () => {
  const C = globalThis.HF.catalog, P = globalThis.HF.populer, acuan = Date.UTC(2026, 10, 25);
  const emas = ['GLD', 'IAU', 'GLDM', 'IAUM', 'SGOL', 'AAAU', 'BAR', 'OUNZ', 'FGDL', 'PHYS', 'YSAU', 'XGLD.JK', 'XTRA.JK', 'XMES.JK', 'XDES.JK', 'XSGO.JK', 'XBGS.JK', 'XKGS.JK'], perak = ['SLV', 'SIVR', 'PSLV', 'YSAG'];
  assert.deepEqual(Object.keys(C.ETF).sort(), emas.concat(perak).sort());
  const cari = (sym, tipe) => P.parse.yahooCari(JSON.stringify({ quotes: [{ symbol: sym, quoteType: tipe || 'ETF', exchange: /JK$/.test(sym) ? 'JKT' : 'PCX', longname: 'Nama Yahoo' }] }))[0];
  emas.concat(perak).forEach((k) => {
    const kelas = perak.includes(k) ? 'Perak' : 'Emas', bei = /\.JK$/.test(k), i = cari(k, /^P/.test(k) ? 'EQUITY' : 'ETF'), a = P.jadiAset(i); // PHYS dan PSLV ditulis Yahoo sebagai saham
    assert.deepEqual([i.n, i.c, i.nm], [k.replace('.JK', ''), kelas, C.ETF[k][3]], k);
    assert.equal(i.f, 'ETF ' + C.ETF[k][4] + ' · ' + (bei ? 'BEI' : 'bursa AS') + ' · harga Yahoo Finance');
    assert.deepEqual([a.kelas, a.kategori_zakat, a.satuan, a.mata_uang_harga, a.kode_sumber, a.nama], [kelas, kelas.toLowerCase(), bei ? 'lot' : 'lembar', bei ? 'IDR' : 'USD', k.replace('.JK', ''), C.ETF[k][3]], k);
    assert.equal(P.kunci(a), i.key); assert.equal(P.jenisEtf(a), null);
    assert.ok(a.gram_per_unit > 0 && C.gramPerUnit(a) === C.gramEtf(k), k);
    assert.equal(globalThis.HF.asetInfo.dariAset(a, a.simbol).f, i.f);
    assert.ok(P.daftar(kelas, [], null)[0].items.some((x) => x.key === i.key), k); assert.ok(!P.daftar(kelas, [Object.assign({ status: 'aktif' }, a)], null)[0].items.some((x) => x.key === i.key), k);
  });
  // BEI: miligram per basket ÷ unit per basket × 100 unit (PCF 21 Des 2026), tidak turun karena biaya dibayar dari kas
  Object.entries({ XGLD: [10000, 1e5], XTRA: [100000, 1e6], XMES: [30000, 1e5], XDES: [39000, 1e5], XSGO: [40000, 1e5], XBGS: [50000, 1e5], XKGS: [25000, 2e5] }).forEach(([k, v]) => {
    const g = Math.round(v[0] / v[1] / 1000 * 100 * 1e6) / 1e6; assert.equal(C.gramEtf(k + '.JK', acuan), g, k); assert.equal(C.gramEtf(k + '.JK', acuan + 365 * 864e5), g, k);
  });
  // kode sama di bursa lain bukan ETF ini
  assert.equal(P.jadiAset({ key: 'saham:XTRA', n: 'XTRA', nm: 'x' }).kelas, 'Saham'); assert.equal(P.jadiAset({ key: 'saham:GLD.JK', n: 'GLD', nm: 'x' }).kelas, 'Saham');
  ['SLVP', 'GDX', 'RING', 'SLVO', 'GLDI', 'IGLD', 'GLTR', 'CEF', 'XIIT.JK'].forEach((k) => { const i = cari(k); assert.equal(i.c, 'Saham', k); assert.equal(P.jadiAset(i).kategori_zakat, '', k); });
});

test('Harga terkini: ETF per lembar yang isinya sekitar 1 ons (YSAG) tidak ditulis "per oz"; token emas tetap', () => {
  const P = globalThis.HF.populer, H = globalThis.HF.hargaTerkini, st = state();
  st.aset = st.aset.concat([Object.assign({ aset_id: 'AS-901' }, P.jadiAset({ key: 'saham:YSAG', n: 'YSAG', nm: 'x' }))]);
  st.harga.terakhir['AS-901'] = { harga: 42.3, mata_uang: 'USD', status: 'ok', waktu: '2026-12-22 09:00' };
  const r = H.fromState(st, {}).rows; assert.equal(r.find((x) => x.id === 'AS-901').s, 'YSAG'); assert.match(r.find((x) => x.id === 'AS-PAXG').s, /per oz/);
});
