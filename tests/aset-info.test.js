// Nama lengkap dan sumber harga (tiga baris) di Catat dan Kelola aset; data contoh harus sama dengan mesin aslinya.
const test = require('node:test');
const assert = require('node:assert/strict');
['format', 'schema', 'catalog', 'aset-info', 'populer', 'ledger', 'valuation', 'piutang', 'zakat', 'beranda', 'kelola', 'harga-terkini'].forEach((f) => require('../src/engine/' + f + '.js'));
require('../src/demo/info-demo.js');
const HF = globalThis.HF, I = HF.asetInfo, P = HF.populer, D = HF.demoInfo;

test('Nama dari CoinGecko dirapikan: semua token tiruan memakai pola "nama · penerbit token"', () => {
  assert.equal(I.rapi('iShares Silver Trust (Ondo Tokenized Stock)'), 'iShares Silver Trust · Ondo Tokenized Stock');
  assert.equal(I.rapi('iShares Silver Trust • Robinhood Token'), 'iShares Silver Trust · Robinhood Token');
  assert.equal(I.rapi('iShares Silver Trust xStock'), 'iShares Silver Trust · xStock');
  assert.equal(I.rapi('Apple xStock'), 'Apple · xStock'); assert.equal(I.rapi('Telkom Indonesia (Persero) Tbk'), 'Telkom Indonesia (Persero) Tbk'); assert.equal(I.rapi('xStock'), 'xStock');
});

test('Hasil cari SLV sama dengan board: kode, nama lengkap, jenis dan sumber; token tersembunyi diberi pill', () => {
  const y = P.parse.yahooCari(JSON.stringify({ quotes: [{ symbol: 'SLV', quoteType: 'ETF', exchange: 'PCX', longname: 'iShares Silver Trust' }, { symbol: 'SLVP', quoteType: 'ETF', exchange: 'BTS', longname: 'iShares MSCI Global Silver and Metals Miners ETF' }] }));
  const c = P.parse.coingeckoCari(JSON.stringify({ coins: [{ id: 'slv-robinhood', symbol: 'slv', name: 'iShares Silver Trust • Robinhood Token' }, { id: 'slvon', symbol: 'slvon', name: 'iShares Silver Trust (Ondo Tokenized Stock)' }, { id: 'slvx', symbol: 'slvx', name: 'iShares Silver Trust xStock' }] }));
  const lama = Object.assign(P.jadiAset(c[0]), { aset_id: 'AS-101', status: 'tersembunyi' }), rapi = (l) => l.map((k) => [k.n, k.nm, k.f, k.c, k.w || '', k.h || '']);
  assert.equal(lama.nama, 'iShares Silver Trust · Robinhood Token'); // nama lengkap utuh di Sheet, bukan dipotong di tanda titik tengah
  assert.deepEqual(rapi(P.tandai(y.concat(c), [lama])), rapi(D.slv(true)));
});

test('Baris Aset di Sheet: nama lengkap dan sumber untuk Ubah dan daftar; manual, fisik, dan nama yang pernah tertimpa kodenya', () => {
  const slv = Object.assign(P.jadiAset(P.cariTetap('slv', 'Semua', [])[0]), { simbol: 'SLV (Perak)' });
  assert.deepEqual(I.dariAset(slv, 'SLV (Perak)'), { nm: 'iShares Silver Trust', f: 'ETF BlackRock · bursa AS · harga Yahoo Finance', fM: 'ETF BlackRock · bursa AS · harga manual', fA: 'ETF BlackRock · bursa AS · harga Yahoo Finance' });
  assert.equal(I.dariAset(Object.assign({}, slv, { simbol: 'SLV', nama: 'SLV' }), 'SLV').nm, 'iShares Silver Trust'); // tersimpan sebagai "SLV" oleh versi lama
  assert.equal(I.dariAset(Object.assign({}, slv, { kunci_manual: true }), 'SLV').f, 'ETF BlackRock · bursa AS · harga manual');
  assert.deepEqual(I.dariAset({ simbol: 'X', nama: 'Emas perhiasan', kelas: 'Emas', bentuk: 'Fisik', sumber_harga: 'manual' }, 'Emas perhiasan'), { nm: '', f: 'Emas · harga manual', fM: 'Emas · harga manual', fA: 'Emas · harga manual' });
  assert.equal(I.dariAset(Object.assign({}, slv, { kunci_manual: true }), 'SLV').fA, 'ETF BlackRock · bursa AS · harga Yahoo Finance'); // dipakai lembar Ubah saat Manual dipindah ke Otomatis
  assert.equal(I.dariAset({ simbol: 'SLV', nama: 'iShares Silver Trust • Robinhood Token', kelas: 'Crypto', bentuk: 'Token', sumber_harga: 'coingecko', kode_sumber: 'x' }, 'SLV').f, 'Token crypto · harga CoinGecko'); // baris lama klien
});

test('Data contoh (board) = mesin asli untuk aset katalog dan daftar populer', () => {
  const lab = HF.kelola.lab; let n = 0;
  HF.catalog.katalog().forEach((a) => { const d = D.IA[lab(a)]; if (!d) return; const i = I.dariAset(a, lab(a)); assert.equal(i.f, d[1], lab(a)); assert.equal(i.nm, I.beda(d[0], lab(a)), lab(a)); n++; });
  ['Crypto', 'Emas', 'Perak', 'Mata uang'].forEach((k) => P.daftar(k, [], null)[0].items.forEach((i) => { const d = D.IA[i.n]; if (!d) return; assert.deepEqual([i.nm, i.f], d, i.n); n++; }));
  assert.ok(n > 25, 'hanya ' + n);
});
