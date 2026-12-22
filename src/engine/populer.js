/**
 * Daftar populer dan pencarian aset untuk Kelola aset > Tambah aset (board 14-Aset-2q sampai 2u). Murni, diuji di Node.
 * Keputusan Ticon 28 Nov 2026: daftar awal memakai aset yang dikenal keluarga, bukan urutan nilai pasar mentah.
 *  - Crypto: allowlist koin yang dikenal; urutan hidup dari nilai pasar CoinGecko bila bisa diambil (parse.markets), kalau tidak urutan tetap di sini.
 *  - Saham, mata uang, emas, perak: daftar tetap di bawah (tidak ada sumber gratis yang mengurutkannya). Diperbarui TANGGAL; segarkan bila diminta.
 *  - Token emas dan perak dikenali dari daftar tetap (TOKEN_LOGAM); token lain dari CoinGecko masuk Crypto dan bisa diubah jenisnya di Ubah.
 * Kunci pilihan: 'coingecko:<id>', 'saham:<ticker Yahoo>', 'kurs:<kode>', 'logam:<XAU|XAG>' (spot, per gram).
 */
(function (root) {
  'use strict';
  var C = (root.HF && root.HF.catalog) || require('./catalog.js');
  var I = (root.HF && root.HF.asetInfo) || require('./aset-info.js');
  var OZ = C.OZ, TANGGAL = '2026-11-28';

  /** [id CoinGecko, kode, nama] dalam urutan populer (dipakai bila nilai pasar tidak bisa diambil). 40 koin; yang tampil 20 teratas yang belum ada di daftar. */
  var CRYPTO = [['bitcoin', 'BTC', 'Bitcoin'], ['ethereum', 'ETH', 'Ethereum'], ['tether', 'USDT', 'Tether'], ['binancecoin', 'BNB', 'BNB'], ['ripple', 'XRP', 'XRP'],
    ['usd-coin', 'USDC', 'USD Coin'], ['solana', 'SOL', 'Solana'], ['tron', 'TRX', 'TRON'], ['dogecoin', 'DOGE', 'Dogecoin'], ['cardano', 'ADA', 'Cardano'],
    ['chainlink', 'LINK', 'Chainlink'], ['stellar', 'XLM', 'Stellar'], ['avalanche-2', 'AVAX', 'Avalanche'], ['shiba-inu', 'SHIB', 'Shiba Inu'], ['the-open-network', 'TON', 'Toncoin'],
    ['polkadot', 'DOT', 'Polkadot'], ['litecoin', 'LTC', 'Litecoin'], ['bitcoin-cash', 'BCH', 'Bitcoin Cash'], ['monero', 'XMR', 'Monero'], ['uniswap', 'UNI', 'Uniswap'],
    ['near', 'NEAR', 'NEAR Protocol'], ['aptos', 'APT', 'Aptos'], ['ethereum-classic', 'ETC', 'Ethereum Classic'], ['internet-computer', 'ICP', 'Internet Computer'], ['pepe', 'PEPE', 'Pepe'],
    ['cosmos', 'ATOM', 'Cosmos'], ['filecoin', 'FIL', 'Filecoin'], ['arbitrum', 'ARB', 'Arbitrum'], ['optimism', 'OP', 'Optimism'], ['hedera-hashgraph', 'HBAR', 'Hedera'],
    ['vechain', 'VET', 'VeChain'], ['algorand', 'ALGO', 'Algorand'], ['aave', 'AAVE', 'Aave'], ['the-graph', 'GRT', 'The Graph'], ['maker', 'MKR', 'Maker'],
    ['sui', 'SUI', 'Sui'], ['polygon-ecosystem-token', 'POL', 'Polygon'], ['zcash', 'ZEC', 'Zcash'], ['dai', 'DAI', 'Dai'], ['leo-token', 'LEO', 'UNUS SED LEO']];

  /** Token berisi logam (daftar tetap). id CoinGecko -> [kelas, gram per token, satuan]. */
  var TOKEN_LOGAM = {
    'pax-gold': ['Emas', OZ], 'tether-gold': ['Emas', OZ], 'matrixdock-gold': ['Emas', OZ], 'kinesis-gold': ['Emas', 1], 'kinesis-silver': ['Perak', OZ]
  };

  /** [kode Yahoo tanpa akhiran, nama, bursa]: BEI (per lot, Rp) dan bursa Amerika (per lembar, US$). */
  var SAHAM = [['BBCA', 'Bank Central Asia', 'BEI'], ['BBRI', 'Bank Rakyat Indonesia', 'BEI'], ['BMRI', 'Bank Mandiri', 'BEI'], ['BBNI', 'Bank Negara Indonesia', 'BEI'], ['TLKM', 'Telkom Indonesia', 'BEI'],
    ['ASII', 'Astra International', 'BEI'], ['UNVR', 'Unilever Indonesia', 'BEI'], ['ICBP', 'Indofood CBP', 'BEI'], ['INDF', 'Indofood Sukses Makmur', 'BEI'], ['KLBF', 'Kalbe Farma', 'BEI'],
    ['GOTO', 'GoTo Gojek Tokopedia', 'BEI'], ['ADRO', 'Alamtri Resources', 'BEI'], ['AMMN', 'Amman Mineral', 'BEI'], ['BREN', 'Barito Renewables', 'BEI'], ['ANTM', 'Aneka Tambang', 'BEI'],
    ['AAPL', 'Apple', 'US'], ['MSFT', 'Microsoft', 'US'], ['NVDA', 'NVIDIA', 'US'], ['TSLA', 'Tesla', 'US'], ['GOOGL', 'Alphabet', 'US'], ['AMZN', 'Amazon', 'US']];

  /** [kode, nama]: 20 populer dulu, lalu pelengkap pencarian. */
  var MATA_UANG = [['USD', 'Dolar AS'], ['SGD', 'Dolar Singapura'], ['EUR', 'Euro'], ['JPY', 'Yen Jepang'], ['SAR', 'Riyal Saudi'], ['MYR', 'Ringgit Malaysia'], ['AUD', 'Dolar Australia'],
    ['GBP', 'Pound Inggris'], ['CNY', 'Yuan Tiongkok'], ['HKD', 'Dolar Hong Kong'], ['THB', 'Baht Thailand'], ['KRW', 'Won Korea'], ['AED', 'Dirham UEA'], ['CHF', 'Franc Swiss'],
    ['CAD', 'Dolar Kanada'], ['NZD', 'Dolar Selandia Baru'], ['INR', 'Rupee India'], ['TWD', 'Dolar Taiwan'], ['PHP', 'Peso Filipina'], ['VND', 'Dong Vietnam'],
    ['BND', 'Dolar Brunei'], ['QAR', 'Riyal Qatar'], ['KWD', 'Dinar Kuwait'], ['TRY', 'Lira Turki'], ['EGP', 'Pound Mesir'], ['ZAR', 'Rand Afrika Selatan'], ['SEK', 'Krona Swedia'], ['NOK', 'Krone Norwegia'], ['PKR', 'Rupee Pakistan'], ['BDT', 'Taka Bangladesh']];

  /** Emas dan perak yang bisa ditambah (selain yang sudah dibawa Setup). [kunci, simbol, nama, kelas] */
  var LOGAM = [['coingecko:matrixdock-gold', 'XAUM', 'Matrixdock Gold', 'Emas'], ['coingecko:kinesis-gold', 'KAU', 'Kinesis Gold', 'Emas'],
    ['coingecko:kinesis-silver', 'KAG', 'Kinesis Silver', 'Perak']];

  /** ETF logam dari katalog: kode Yahoo (BEI berakhiran .JK) -> [kelas, gram per lembar atau lot hari ini, nama]. Gram dihitung ulang otomatis (HF.catalog.gramEtf). */
  var ETF_LOGAM = {}; Object.keys(C.ETF).forEach(function (k) { Object.defineProperty(ETF_LOGAM, k, { enumerable: true, get: function () { var e = C.ETF[k]; return [e[0], C.gramEtf(k), e[3]]; } }); });
  /** Token kripto yang meniru saham/ETF (Dinari, Ondo, xStock, Robinhood, dll.): tetap Crypto, tetapi diberi label supaya tidak tertukar dengan aslinya. */
  var TIRUAN = 'Bukan saham/ETF asli';
  /** Urutan stabil: token saham tiruan (w) ke bawah, setelah crypto biasa. */
  function tiruanAkhir(a, b) { return (a.w ? 1 : 0) - (b.w ? 1 : 0); }
  function urutTiruan(list) { return list.map(function (x, i) { return [x, i]; }).sort(function (a, b) { return tiruanAkhir(a[0], b[0]) || a[1] - b[1]; }).map(function (x) { return x[0]; }); }
  /**
   * Hasil pencarian yang ada di chip lain (chip terpilih bukan Semua): { t, chips: [{ l, n }] } atau null.
   * Supaya pengguna tidak mengira aset tidak ada lalu menambah manual, padahal muncul di Crypto, Emas, atau Perak.
   */
  function lainChip(q, kelas, semua, daftarChip) {
    if (!q || kelas === 'Semua') return null;
    var n = {}, sini = false; (semua || []).forEach(function (i) { if (i.c === kelas) sini = true; else n[i.c] = (n[i.c] || 0) + 1; });
    var chips = (daftarChip || KELAS_CHIP).filter(function (l) { return n[l]; }).map(function (l) { return { l: l, n: n[l] }; });
    if (!chips.length) return null;
    return { t: (sini ? '' : 'Tidak ada di ' + kelas + '. ') + '“' + q + '” ' + (sini ? 'juga ' : '') + 'ditemukan di', chips: chips };
  }
  function itemEtf(k) { var t = ETF_LOGAM[k]; return item('saham:' + k, k.replace(/\.JK$/, ''), t[2], t[0]); }
  function etfPopuler(ada) { return Object.keys(ETF_LOGAM).map(itemEtf).filter(function (i) { return !sudah(ada, i.key); }); }

  /** Reksa dana dengan NAB harian otomatis: [kode_sumber (jalur Cermati), nama, kata cari]. Tampil di Semua dan hasil pencarian (tanpa chip sendiri, sesuai mockup). */
  var REKSA = [['pasar-uang/reksa-dana-syariah-majoris-pasar-uang-syariah-indonesia-mjr02mmsrmpusi00', 'Majoris Pasar Uang Syariah Indonesia', 'reksa dana pasar uang syariah · per unit · NAB harian']];
  function itemReksa(r) { return item('reksa:' + r[0], r[1], r[1], 'Reksa dana'); }

  var KELAS_CHIP = ['Semua', 'Crypto', 'Saham', 'Emas', 'Perak', 'Mata uang'];

  /** Baris pilihan: n kode, nm nama lengkap, f jenis dan sumber harga (HF.asetInfo.sumber), c kelas; w = pill token tiruan, h = pill tersembunyi (tandai). */
  function item(key, n, nm, c, x) {
    var p = key.indexOf(':'), kode = key.slice(p + 1), o = { key: key, n: n, nm: nm, c: c, f: I.sumber(Object.assign({ tipe: key.slice(0, p), kelas: c, kode: kode, idx: /\.JK$/.test(kode) }, x || {})) };
    if (x && x.tiruan) o.w = TIRUAN;
    return o;
  }

  function itemCrypto(id, kode, nama) { var t = TOKEN_LOGAM[id]; return item('coingecko:' + id, kode, nama, t ? t[0] : 'Crypto'); }
  function itemSaham(k, nama, bursa) { return item('saham:' + k + (bursa === 'BEI' ? '.JK' : ''), k, nama, 'Saham'); }
  function itemKurs(m) { return item('kurs:' + m[0], m[0], m[1], 'Mata uang'); }
  /** Nama lengkap menurut daftar tetap, atau '' (dipakai bila nama di Sheet pernah tertimpa kodenya). */
  function namaTetap(key) {
    var semua = CRYPTO.map(function (c) { return ['coingecko:' + c[0], c[2]]; }).concat(LOGAM.map(function (l) { return [l[0], l[2]]; }), SAHAM.map(function (s) { return ['saham:' + s[0] + (s[2] === 'BEI' ? '.JK' : ''), s[1]]; }),
      MATA_UANG.map(function (m) { return ['kurs:' + m[0], m[1]]; }), Object.keys(ETF_LOGAM).map(function (k) { return ['saham:' + k, ETF_LOGAM[k][2]]; }), C.katalog().map(function (a) { return [kunci(a), a.nama]; }));
    var x = semua.filter(function (s) { return s[0] === key; })[0]; return x ? x[1] : '';
  }
  /** Beri pill "Tersembunyi" pada pilihan yang asetnya sedang disembunyikan (memilihnya menampilkan aset itu lagi). */
  function tandai(items, aset) {
    var t = {}; (aset || []).forEach(function (a) { if (a.status === 'tersembunyi') t[kunci(a)] = 1; });
    return items.map(function (i) { return t[i.key] ? Object.assign({}, i, { h: 'Tersembunyi' }) : i; });
  }

  /**
   * Sudah ada di daftar keluarga (bukan dihapus)? ada = { coingecko:{id:1}, saham:{ticker:1}, kurs:{kode:1}, logam:{kode:1} } dari fromAset.
   * cari = true (hasil pencarian): aset tersembunyi dianggap belum ada, supaya bisa ditemukan; memilihnya menampilkan aset itu lagi.
   */
  function fromAset(aset, cari) {
    var o = { coingecko: {}, saham: {}, kurs: {}, logam: {}, reksa: {} };
    (aset || []).forEach(function (a) {
      if (a.status === 'dihapus' || (cari && a.status === 'tersembunyi')) return;
      if (a.sumber_harga === 'coingecko') o.coingecko[a.kode_sumber] = 1;
      else if (a.sumber_harga === 'saham') o.saham[String(a.kode_sumber) + (a.mata_uang_harga === 'IDR' ? '.JK' : '')] = 1;
      else if (a.sumber_harga === 'kurs' || a.sumber_harga === 'tetap') o.kurs[a.kode_sumber || a.simbol] = 1;
      else if (a.sumber_harga === 'logam') o.logam[a.kode_sumber] = 1;
      else if (a.sumber_harga === 'reksa') o.reksa[a.kode_sumber] = 1;
    });
    return o;
  }
  /** Kunci pilihan sebuah baris Aset (kebalikan jadiAset), atau '' bila bukan sumber yang bisa dicari. */
  function kunci(a) {
    if (a.sumber_harga === 'coingecko') return 'coingecko:' + a.kode_sumber;
    if (a.sumber_harga === 'saham') return 'saham:' + a.kode_sumber + (a.mata_uang_harga === 'IDR' ? '.JK' : '');
    if (a.sumber_harga === 'kurs' || a.sumber_harga === 'tetap') return 'kurs:' + (a.kode_sumber || a.simbol);
    if (a.sumber_harga === 'logam') return 'logam:' + a.kode_sumber;
    if (a.sumber_harga === 'reksa') return 'reksa:' + a.kode_sumber;
    return '';
  }
  function label(a) { return a.sumber_harga === 'manual' ? a.nama : (a.bentuk === 'Fisik' ? a.nama + ' fisik' : a.simbol); }
  /**
   * Kode pembeda bila aset lain (sumber berbeda) sudah memakai kode yang sama: "SLV (Perak)", lalu "SLV (Perak 2)". Kode harus unik karena
   * Catat, Riwayat, dan impor mengenali aset dari kodenya. Aset tersembunyi ikut dihitung (bisa ditampilkan lagi kapan saja).
   */
  function kodeBeda(baris, aset) {
    var low = function (x) { return String(x || '').trim().toLowerCase(); }, pakai = {};
    (aset || []).forEach(function (x) { if (x.status !== 'dihapus' && x.aset_id !== baris.aset_id) [label(x), x.simbol, x.nama].forEach(function (n) { pakai[low(n)] = 1; }); });
    if (!pakai[low(baris.simbol)]) return baris.simbol;
    for (var i = 1; ; i++) { var k = baris.simbol + ' (' + baris.kelas + (i > 1 ? ' ' + i : '') + ')'; if (!pakai[low(k)]) return k; }
  }
  function sudah(ada, key) { var p = key.split(':'); return !!(ada[p[0]] && ada[p[0]][p.slice(1).join(':')]); }

  /** Crypto populer: urutan hidup (idUrut = id CoinGecko dari nilai pasar tertinggi, boleh null), tanpa yang sudah ada, paling banyak `n`. */
  function cryptoPopuler(ada, idUrut, n) {
    var by = {}; CRYPTO.forEach(function (c) { by[c[0]] = c; });
    var urut = (idUrut && idUrut.length ? idUrut.filter(function (id) { return by[id]; }) : []).concat(CRYPTO.map(function (c) { return c[0]; }))
      .filter(function (id, i, a) { return a.indexOf(id) === i; });
    return urut.map(function (id) { return by[id]; }).map(function (c) { return itemCrypto(c[0], c[1], c[2]); }).filter(function (i) { return !sudah(ada, i.key); }).slice(0, n || 20);
  }
  function sahamPopuler(ada, n) { return SAHAM.map(function (s) { return itemSaham(s[0], s[1], s[2]); }).filter(function (i) { return !sudah(ada, i.key); }).slice(0, n || 20); }
  function kursPopuler(ada, n) {
    return MATA_UANG.slice(0, 20).map(itemKurs)
      .filter(function (i) { return !sudah(ada, i.key); }).slice(0, n || 20);
  }
  function logamPopuler(ada) { return LOGAM.map(function (l) { return item(l[0], l[1], l[2], l[3]); }).filter(function (i) { return !sudah(ada, i.key); }); }

  /**
   * Daftar awal Tambah aset per chip. kelas: Semua | Crypto | Saham | Emas | Perak | Mata uang. Semua = 20 campuran bergiliran.
   * Mengembalikan [{ t, items }] (bagian dengan judul).
   */
  function daftar(kelas, aset, idUrut) {
    var ada = fromAset(aset), cr = cryptoPopuler(ada, idUrut, 20), sa = sahamPopuler(ada, 20), ku = kursPopuler(ada, 20), lo = logamPopuler(ada), rk = REKSA.map(itemReksa).filter(function (i) { return !sudah(ada, i.key); });
    var em = lo.filter(function (i) { return i.c === 'Emas'; }), pe = lo.filter(function (i) { return i.c === 'Perak'; });
    if (kelas === 'Crypto') return cr.length ? [{ t: 'Crypto populer', items: cr }] : [];
    if (kelas === 'Saham') return sa.length ? [{ t: 'Saham populer', items: sa }] : [];
    if (kelas === 'Mata uang') return ku.length ? [{ t: 'Mata uang populer', items: ku }] : [];
    var et = etfPopuler(ada);
    em = em.concat(et.filter(function (i) { return i.c === 'Emas'; })); var pe2 = pe.concat(et.filter(function (i) { return i.c === 'Perak'; }));
    if (kelas === 'Emas') return em.length ? [{ t: 'Emas', items: em }] : [];
    if (kelas === 'Perak') return pe2.length ? [{ t: 'Perak', items: pe2 }] : [];
    em = em.filter(function (i) { return i.key.indexOf('saham:') !== 0; }); // campuran Semua tetap seperti semula
    var mix = [], src = [cr, sa, ku, em, pe, rk], i = 0;
    while (mix.length < 20 && src.some(function (s) { return s.length > i; })) { src.forEach(function (s) { if (s[i] && mix.length < 20) mix.push(s[i]); }); i++; }
    return mix.length ? [{ t: 'Populer · harga otomatis', items: mix }] : [];
  }

  /** Cari di daftar tetap (saham, mata uang, logam) menurut kode atau nama. */
  function cariTetap(q, kelas, aset) {
    var s = String(q || '').trim().toLowerCase(), ada = fromAset(aset, true), out = [];
    if (!s) return out;
    function cocok(a, b) { return (a + ' ' + b).toLowerCase().indexOf(s) >= 0; }
    if (!kelas || kelas === 'Semua' || kelas === 'Saham') SAHAM.forEach(function (x) { if (cocok(x[0], x[1])) out.push(itemSaham(x[0], x[1], x[2])); });
    if (!kelas || kelas === 'Semua' || kelas === 'Mata uang') MATA_UANG.forEach(function (x) { if (cocok(x[0], x[1])) out.push(itemKurs(x)); });
    if (!kelas || kelas === 'Semua' || kelas === 'Emas' || kelas === 'Perak') LOGAM.forEach(function (x) { if (cocok(x[1], x[2]) && (!kelas || kelas === 'Semua' || kelas === x[3])) out.push(item(x[0], x[1], x[2], x[3])); });
    if (!kelas || kelas === 'Semua' || kelas === 'Reksa dana') REKSA.forEach(function (r) { if (cocok(r[1], 'majoris reksa dana ' + r[2])) out.push(itemReksa(r)); });
    Object.keys(ETF_LOGAM).forEach(function (k) { var t = ETF_LOGAM[k]; if (cocok(k, t[2]) && (!kelas || kelas === 'Semua' || kelas === t[0])) out.push(itemEtf(k)); });
    return out.filter(function (i) { return !sudah(ada, i.key); });
  }

  /** Pengurai jawaban mentah (teks). Mengembalikan null bila bentuknya tidak dikenal. */
  function json(t) { try { return JSON.parse(t); } catch (e) { return null; } }
  var parse = {
    /** CoinGecko /search: hasil per koin, berurut peringkat nilai pasar. */
    coingeckoCari: function (t) {
      var j = json(t), c = j && j.coins; if (!Array.isArray(c)) return null;
      return c.filter(function (x) { return x && x.id && x.symbol; }).map(function (x) {
        var tk = TOKEN_LOGAM[x.id]; // token yang meniru harga saham/ETF: pill di baris sendiri
        return item('coingecko:' + x.id, String(x.symbol).toUpperCase(), I.rapi(x.name || x.id), tk ? tk[0] : 'Crypto', { tiruan: !tk && I.TOKEN_SAHAM.test((x.name || '') + ' ' + x.id) });
      }).sort(tiruanAkhir);
    },
    /** CoinGecko /coins/markets (urut nilai pasar): daftar id. */
    markets: function (t) { var j = json(t); return Array.isArray(j) ? j.filter(function (x) { return x && x.id; }).map(function (x) { return x.id; }) : null; },
    /** Jawaban Yahoo disusutkan ke kolom yang dibaca yahooCari (untuk cache server), atau null bila bentuknya tidak dikenal. */
    yahooRingkas: function (t) {
      var j = json(t), q = j && j.quotes; if (!Array.isArray(q)) return null;
      return JSON.stringify({ quotes: q.filter(Boolean).map(function (x) { return { symbol: x.symbol, quoteType: x.quoteType, exchange: x.exchange, longname: x.longname, shortname: x.shortname }; }) });
    },
    /** Yahoo /v1/finance/search: saham dan ETF BEI (.JK) dan bursa Amerika saja (ETF ikut; ETF logam di ETF_LOGAM masuk Emas/Perak, lainnya Saham). */
    yahooCari: function (t) {
      var j = json(t), q = j && j.quotes; if (!Array.isArray(q)) return null;
      var US = ['NMS', 'NYQ', 'NGM', 'NCM', 'ASE', 'PCX', 'BTS'];
      return q.filter(function (x) { return x && (x.quoteType === 'EQUITY' || x.quoteType === 'ETF') && x.symbol && (/\.JK$/.test(x.symbol) || US.indexOf(x.exchange) >= 0); }).map(function (x) {
        var idx = /\.JK$/.test(x.symbol), kode = x.symbol.replace(/\.JK$/, '');
        if (ETF_LOGAM[x.symbol]) return itemEtf(x.symbol);
        return item('saham:' + x.symbol, kode, x.longname || x.shortname || kode, 'Saham', { etf: x.quoteType === 'ETF' });
      });
    }
  };

  var URL = {
    markets: 'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=false',
    cariCrypto: function (q) { return 'https://api.coingecko.com/api/v3/search?query=' + encodeURIComponent(q); },
    cariSaham: function (q) { return 'https://query1.finance.yahoo.com/v1/finance/search?quotesCount=10&newsCount=0&q=' + encodeURIComponent(q); }
  };

  /**
   * ETF emas/perak yang tersimpan sebagai Saham (ditambah sebelum kodenya dikenal): { kelas, kategori_zakat, gram_per_unit } yang benar, atau null bila sudah benar.
   */
  function jenisEtf(a) {
    var e = ETF_LOGAM[C.kodeEtf(a)];
    return e && e[0] !== a.kelas ? { kelas: e[0], kategori_zakat: C.zakatKategori({ kelas: e[0] }), gram_per_unit: e[1] } : null;
  }

  /**
   * Baris Aset untuk pilihan (tanpa aset_id dan dibuat_pada; server mengisinya). pilih = item dari daftar atau pencarian ({ key, n, nm, c }; halaman versi lama mengirim f berisi nama).
   * Mengembalikan null bila kunci tidak dikenal.
   */
  function jadiAset(pilih) {
    var k = String(pilih && pilih.key || ''), p = k.indexOf(':'), tipe = k.slice(0, p), kode = k.slice(p + 1), n = String(pilih.n || '').trim(), nama = String(pilih.nama || pilih.nm || (pilih.nm === undefined && pilih.f ? pilih.f.split(' · ')[0] : n)).trim();
    if (!tipe || !kode || !n) return null;
    var a = { simbol: n, nama: nama || n, kunci_manual: false, status: 'aktif' };
    if (tipe === 'coingecko') {
      var t = TOKEN_LOGAM[kode];
      return Object.assign(a, { kelas: t ? t[0] : 'Crypto', bentuk: 'Token', satuan: t ? 'token' : 'koin', gram_per_unit: t ? t[1] : null, mata_uang_harga: 'USD', sumber_harga: 'coingecko', kode_sumber: kode,
        kategori_zakat: t ? C.zakatKategori({ kelas: t[0] }) : '' });
    }
    if (tipe === 'saham') {
      var idx = /\.JK$/.test(kode);
      Object.assign(a, { kelas: 'Saham', bentuk: 'Digital', satuan: idx ? 'lot' : 'lembar', gram_per_unit: null, mata_uang_harga: idx ? 'IDR' : 'USD', sumber_harga: 'saham', kode_sumber: kode.replace(/\.JK$/, ''), kategori_zakat: '' });
      return ETF_LOGAM[kode] ? Object.assign(a, { nama: ETF_LOGAM[kode][2] }, jenisEtf(a)) : a;
    }
    if (tipe === 'reksa') { var rk = REKSA.filter(function (x) { return x[0] === kode; })[0]; return Object.assign(a, { simbol: rk ? rk[1] : n, nama: rk ? rk[1] : nama, kelas: 'Reksa dana', bentuk: 'Digital', satuan: 'unit', gram_per_unit: null, mata_uang_harga: 'IDR', sumber_harga: 'reksa', kode_sumber: kode, kategori_zakat: '' }); }
    if (tipe === 'kurs') {
      var m = MATA_UANG.filter(function (x) { return x[0] === kode; })[0];
      return Object.assign(a, { simbol: kode, nama: m ? m[1] : nama, kelas: 'Mata uang', bentuk: 'Digital', satuan: 'nominal', gram_per_unit: null, mata_uang_harga: 'IDR', sumber_harga: 'kurs', kode_sumber: kode, kategori_zakat: '' });
    }
    return null;
  }

  var api = { TIRUAN: TIRUAN, urutTiruan: urutTiruan, lainChip: lainChip, TANGGAL: TANGGAL, CRYPTO: CRYPTO, TOKEN_LOGAM: TOKEN_LOGAM, ETF_LOGAM: ETF_LOGAM, REKSA: REKSA, SAHAM: SAHAM, MATA_UANG: MATA_UANG, LOGAM: LOGAM, KELAS_CHIP: KELAS_CHIP, URL: URL, parse: parse, fromAset: fromAset, sudah: sudah, tandai: tandai, namaTetap: namaTetap, kodeBeda: kodeBeda, daftar: daftar,
    cariTetap: cariTetap, cryptoPopuler: cryptoPopuler, jadiAset: jadiAset, jenisEtf: jenisEtf, kunci: kunci };
  root.HF = root.HF || {};
  root.HF.populer = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
