/* DATA CONTOH: nama lengkap dan baris sumber harga tiap aset di mode contoh, sama dengan IA di board 04-Catat dan 14-Aset. tests/aset-info.test.js menjaga teksnya sama dengan mesin aslinya. */
(function (root) {
  'use strict';
  var CG = ' · harga CoinGecko', YF = ' · harga Yahoo Finance', KR = 'Mata uang · kurs ExchangeRate-API', LG = 'Logam fisik · harga Gold-API', W = 'Bukan saham/ETF asli';
  var IA = { 'PAXG': ['PAX Gold', 'Token emas' + CG], 'XAUT': ['Tether Gold', 'Token emas' + CG], 'KAU': ['Kinesis Gold', 'Token emas' + CG], 'XAUM': ['Matrixdock Gold', 'Token emas' + CG], 'KAG': ['Kinesis Silver', 'Token perak' + CG], 'DGLD': ['', 'Token emas' + CG],
    'Emas fisik': ['', LG], 'Perak fisik': ['', LG], 'Emas Antam': ['Logam mulia', LG], 'SLV (Perak)': ['iShares Silver Trust', 'ETF BlackRock · bursa AS' + YF], 'Reksa dana Bibit': ['', 'Reksa dana · harga manual'], 'Rumah Depok': ['', 'Properti · harga manual'],
    'BBCA': ['Bank BCA', 'Saham · BEI' + YF], 'BBRI': ['Bank BRI', 'Saham · BEI' + YF], 'BMRI': ['Bank Mandiri', 'Saham · BEI' + YF], 'ANTM': ['Aneka Tambang', 'Saham · BEI' + YF], 'TLKM': ['Telkom Indonesia', 'Saham · BEI' + YF], 'GFI': ['Gold Fields', 'Saham · bursa AS' + YF],
    'IDR': ['Rupiah', 'Mata uang · selalu 1 Rupiah'], 'USD': ['Dolar AS', KR], 'SGD': ['Dolar Singapura', KR] };
  [['BTC', 'Bitcoin'], ['ETH', 'Ethereum'], ['USDT', 'Tether'], ['SOL', 'Solana'], ['BNB', 'BNB'], ['USDC', 'USD Coin'], ['XRP', 'XRP'], ['TRX', 'TRON'], ['DOGE', 'Dogecoin'], ['ADA', 'Cardano'], ['LINK', 'Chainlink'], ['XLM', 'Stellar'], ['AVAX', 'Avalanche'], ['SHIB', 'Shiba Inu'], ['TON', 'Toncoin'],
    ['DOT', 'Polkadot'], ['LTC', 'Litecoin'], ['BCH', 'Bitcoin Cash'], ['XMR', 'Monero'], ['GGBR', 'Goldfish Gold'], ['PGOLD', 'Pleasing Gold'], ['GPT', 'Gold Park'], ['AGLD', 'Adventure Gold'], ['KVT', 'Kinesis Velocity Token']].forEach(function (x) { IA[x[0]] = [x[1], 'Crypto' + CG]; });
  function it(n, c) { return { n: n, nm: IA[n][0], f: IA[n][1], c: c, key: 'demo:' + n }; }
  /* Hasil cari "slv" (sembunyi = token SLV lama sedang disembunyikan) dan "kinesis": sama di Catat dan Harga aset. */
  function slv(sembunyi) {
    var T = 'iShares Silver Trust · ', tk = function (key, n, nm) { return { key: key, n: n, nm: T + nm, f: 'Token crypto' + CG, c: 'Crypto', w: W }; }, rh = tk('coingecko:slv-robinhood', 'SLV', 'Robinhood Token');
    if (sembunyi) rh.h = 'Tersembunyi';
    return [{ key: 'saham:SLV', n: 'SLV', nm: 'iShares Silver Trust', f: 'ETF BlackRock · bursa AS' + YF, c: 'Perak' }, { key: 'saham:SLVP', n: 'SLVP', nm: 'iShares MSCI Global Silver and Metals Miners ETF', f: 'ETF · bursa AS' + YF, c: 'Saham' },
      rh, tk('coingecko:slvon', 'SLVON', 'Ondo Tokenized Stock'), tk('coingecko:slvx', 'SLVX', 'xStock')];
  }
  function kinesis() { return [it('KAU', 'Emas'), it('KAG', 'Perak'), it('KVT', 'Crypto')]; }
  root.HF = root.HF || {};
  root.HF.demoInfo = { IA: IA, it: it, slv: slv, kinesis: kinesis };
})(typeof globalThis !== 'undefined' ? globalThis : this);
