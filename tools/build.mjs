// Membangun dist/ untuk Apps Script (clasp rootDir = dist) dan uji lokal.
// - Index.html dan Components.html berisi CSS dan JS inline (HtmlService tidak melayani file statis).
// - src/gas/*.js dan appsscript.json disalin apa adanya; src/engine/*.js ikut dikirim agar bisa dipakai server.
// Sumber CSS: docs/design/tokens.css + docs/design/bundle.css + src/web/css/shell.css (Design System tetap satu-satunya sumber gaya komponen).
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist');
const read = (p) => readFileSync(join(root, p), 'utf8');

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

// Font Plus Jakarta Sans (SIL OFL, lihat src/web/fonts/OFL-LICENSE.txt) ditanam sebagai data URI:
// tidak bergantung pada jaringan atau Google Fonts, dan tetap tampil di dalam sandbox HtmlService.
const fontCss = [400, 500, 600, 700, 800].map((w) => {
  const b64 = readFileSync(join(root, `src/web/fonts/plus-jakarta-sans-latin-${w}-normal.woff2`)).toString('base64');
  return `@font-face{font-family:"Plus Jakarta Sans";font-style:normal;font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${b64}) format("woff2");}`;
}).join('\n');

const css = [`/* font */\n${fontCss}`, ...['docs/design/tokens.css', 'docs/design/bundle.css', 'src/web/css/shell.css']
  .map((p) => `/* ${p} */\n` + read(p))].join('\n');

function page(srcFile, outName) {
  let html = read(srcFile);
  html = html.replace('<!-- @css -->', () => `<style>\n${css}\n</style>`);
  html = html.replace(/<!-- @js:([^>]+?) -->/, (_, list) => {
    const js = list.split(',').map((p) => `/* ${p.trim()} */\n` + read('src/' + p.trim())).join('\n');
    return `<script>\n${js.replace(/<\/script/gi, '<\\/script')}\n</script>`;
  });
  writeFileSync(join(out, outName), html);
}

page('src/web/index.html', 'Index.html');
page('src/web/components.html', 'Components.html');

for (const f of readdirSync(join(root, 'src/gas'))) copyFileSync(join(root, 'src/gas', f), join(out, f));
for (const f of readdirSync(join(root, 'src/engine'))) copyFileSync(join(root, 'src/engine', f), join(out, 'engine_' + f));

// Salinan untuk server dev statis.
copyFileSync(join(out, 'Index.html'), join(out, 'index.html'));
copyFileSync(join(out, 'Components.html'), join(out, 'components.html'));
console.log('dist/ siap:', readdirSync(out).join(', '));

// ---- Pustaka pusat dan salinan keluarga (pembaruan, keputusan Ticon 1 Des 2026) ----
// dist-inti/   : pustaka "HartafolioInti" (semua kode server dan tampilan). Dirilis Ticon: tools/rilis.mjs.
// dist-salinan/: proyek di tiap Sheet keluarga, hanya manifest + Salinan.js yang meneruskan tiap fungsi ke pustaka.
// Fungsi berakhiran _ tidak terlihat oleh pemakai pustaka (aturan Apps Script), jadi hanya fungsi publik yang diteruskan.
{
  const inti = join(root, 'dist-inti'), salinan = join(root, 'dist-salinan');
  for (const d of [inti, salinan]) { rmSync(d, { recursive: true, force: true }); mkdirSync(d, { recursive: true }); }
  for (const f of readdirSync(out)) if (f !== 'index.html' && f !== 'components.html') copyFileSync(join(out, f), join(inti, f));
  const pustaka = JSON.parse(read('rilis/pustaka.json'));
  // Versi pustaka yang dibangun (Alat › Pembaruan aplikasi membandingkannya dengan web app Hartafolio Rilis).
  const versiJs = `var HF_VERSI = ${JSON.stringify({ versi: pustaka.version, tanggal: pustaka.tanggal, infoUrl: pustaka.infoUrl || '' })};\n`;
  writeFileSync(join(inti, 'Versi.js'), versiJs); writeFileSync(join(out, 'Versi.js'), versiJs);
  const nama = [];
  for (const f of readdirSync(join(root, 'src/gas'))) if (f.endsWith('.js')) for (const m of read('src/gas/' + f).matchAll(/^function ([A-Za-z][A-Za-z0-9]*)\s*\(/gm)) if (!m[1].endsWith('_') && !nama.includes(m[1])) nama.push(m[1]);
  const S = pustaka.simbol;
  // Menu Hartafolio dibuat langsung di salinan (butirnya disalin dari src/gas/Menu.js): onOpen yang diteruskan ke pustaka membuat menu muncul paling akhir.
  const daftarMenu = /var HF_MENU = (\[[\s\S]*?\n\]);/.exec(read('src/gas/Menu.js'));
  if (!daftarMenu) throw new Error('HF_MENU tidak ditemukan di src/gas/Menu.js');
  const menuKode = `var HF_MENU = ${daftarMenu[1]};
function Menu_isi_(menu, butir) {
  butir.forEach(function (b) {
    if (!b) menu.addSeparator();
    else if (typeof b[1] === 'string') menu.addItem(b[0], b[1]);
    else { var sub = SpreadsheetApp.getUi().createMenu(b[0]); Menu_isi_(sub, b[1]); menu.addSubMenu(sub); }
  });
}
function onOpen(e) {
  var menu = SpreadsheetApp.getUi().createMenu('Hartafolio');
  Menu_isi_(menu, HF_MENU);
  menu.addToUi();
}`;
  const kode = `/* Hartafolio · salinan keluarga. Seluruh kode ada di pustaka ${S} (menu kiri Pustaka, versi yang dipilih).
   Berkas ini dibuat otomatis oleh tools/build.mjs; jangan diubah. Pemicu, menu, dan google.script.run memanggil nama-nama di sini. */
function doGet(e) { return ${S}.doGet(e); }
${menuKode}
` + nama.filter((n) => n !== 'doGet' && n !== 'onOpen').map((n) => `function ${n}() { return ${S}.${n}.apply(null, arguments); }`).join('\n') + '\n';
  writeFileSync(join(salinan, 'Salinan.js'), kode);
  const man = JSON.parse(read('src/gas/appsscript.json'));
  man.dependencies = Object.assign({}, man.dependencies, { libraries: [{ userSymbol: S, libraryId: pustaka.libraryId, version: String(pustaka.version), developmentMode: false }] });
  writeFileSync(join(salinan, 'appsscript.json'), JSON.stringify(man, null, 2) + '\n');
  console.log('dist-inti/ dan dist-salinan/ siap:', nama.length, 'fungsi diteruskan ke', S, 'versi', pustaka.version);
}
