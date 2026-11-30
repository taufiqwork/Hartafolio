// Penulis .xlsx/.zip di perangkat (web/js/xlsx-tulis.js): isi zip terbaca lagi apa adanya, dan susunan template (sheet tersembunyi, dropdown, judul wajib).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const src = (p) => fs.readFileSync(path.join(__dirname, '..', 'src', p), 'utf8');
function E() {
  const ctx = vm.createContext({ console, Math, Date, Object, Array, String, Number, JSON, Intl, RegExp, TextEncoder, TextDecoder, Uint8Array, Uint32Array, DataView, Promise, Blob, Response, CompressionStream, DecompressionStream });
  ctx.globalThis = ctx;
  ['engine/format.js', 'engine/schema.js', 'engine/catalog.js', 'engine/populer.js', 'engine/ledger.js', 'engine/dates.js', 'engine/valuation.js', 'engine/piutang.js', 'engine/zakat.js', 'engine/angka.js',
    'engine/beranda.js', 'engine/pengaturan.js', 'engine/snapshot.js', 'engine/laporan.js', 'engine/berkas.js', 'web/js/xlsx-baca.js', 'web/js/xlsx-tulis.js'].forEach((f) => vm.runInContext(src(f), ctx, { filename: f }));
  return ctx.HF;
}
const teks = (u) => new TextDecoder().decode(u);
async function isi(H, blob) { const z = H.xlsxBaca.unzip(await blob.arrayBuffer()), o = {}; for (const k of Object.keys(z)) o[k] = teks(await z[k]); return o; }

test('zip: isi kembali sama persis (dikompres maupun disimpan), CRC32 benar', async () => {
  const H = E(), panjang = 'Tanggal,Jenis\n'.repeat(500);
  const f = await isi(H, await H.xlsxTulis.zipBlob([{ name: 'a.csv', data: panjang }, { name: 'Nilai bulanan.csv', data: 'x' }]));
  assert.equal(f['a.csv'], panjang); assert.equal(f['Nilai bulanan.csv'], 'x');
  assert.equal(H.xlsxTulis.crc32(new TextEncoder().encode('123456789')), 0xcbf43926);
});

test('template .xlsx: sheet tersembunyi, dropdown boleh nama lain, judul wajib hijau, teks di-escape', async () => {
  const H = E();
  const s = { pengaturan: {}, aset: H.catalog.all(), snapshot: [], riwayatNilai: [], transaksi: [], harga: { terakhir: {} },
    anggota: [{ anggota_id: 'PM-001', nama: 'Azlan & <Yumna>', is_pengelola: true, aktif: true }], lokasi: [{ lokasi_id: 'LK-001', nama: 'Brankas', aktif: true }] };
  const f = await isi(H, await H.xlsxTulis.xlsx(H.berkas.template(s, 'Azlan', '1 Des 2026')));
  const wb = f['xl/workbook.xml'];
  assert.match(wb, /name="Daftar" sheetId="8" state="hidden"/); assert.match(wb, /name="Transaksi" sheetId="2" r:id/);
  const trx = f['xl/worksheets/sheet2.xml'];
  assert.match(trx, /<dataValidation type="list" allowBlank="1" showErrorMessage="0" sqref="C2:C1000"><formula1>'Anggota'!\$A\$2:\$A\$200<\/formula1>/);
  assert.match(trx, /<c r="A1" s="2" t="inlineStr"><is><t xml:space="preserve">Tanggal<\/t>/); // wajib
  assert.match(trx, /<c r="G1" s="1" t="inlineStr">/); // judul biasa, tebal
  assert.match(trx, /state="frozen"/);
  assert.match(f['xl/worksheets/sheet5.xml'], /Azlan &amp; &lt;Yumna&gt;/);
});
