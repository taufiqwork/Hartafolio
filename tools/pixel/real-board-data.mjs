// Mencetak JSON hasil HF.beranda.fromState untuk tiap data uji (dibaca pembuat board Beranda data nyata).
import { SEEDS } from './real-seeds.mjs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
globalThis.HF = {};
for (const f of ['format', 'schema', 'catalog', 'aset-info', 'ledger', 'dates', 'valuation', 'beranda', 'harga-terkini']) require('../../src/engine/' + f + '.js');
const out = {};
for (const [k, s] of Object.entries(SEEDS)) {
  const st = JSON.parse(JSON.stringify(Object.assign({}, s, { aset: globalThis.HF.catalog.all() })));
  const d = Object.assign(globalThis.HF.beranda.fromState(st, {}), globalThis.HF.hargaTerkini.kartu(st, {}));
  out[k] = { MEM: d.MEM, CLS: d.CLS, MX: d.MX, AR: d.AR, GM: d.GM, GC: d.GC, usd: d.usd, kurs: d.kurs, att: globalThis.HF.beranda.attention(d) , piutang: d.piutang,
    harga: d.harga || null, live: d.live, hargaStale: !!d.hargaStale };
}
console.log(JSON.stringify(out));
