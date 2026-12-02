// npm run template -- <scriptId>: memasang salinan tipis (versi pustaka bernomor, BUKAN mode pengembangan) ke skrip Sheet "Hartafolio" yang akan jadi template induk.
// Keluarga menyalin Sheet itu; salinan mereka memakai pustaka HartafolioInti versi yang tertulis di rilis/pustaka.json (diperbarui oleh `npm run rilis`).
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { root, clasp, siapkan, pustaka } from './clasp-kirim.mjs';

const id = (process.argv[2] || '').trim();
if (!/^[\w-]{20,}$/.test(id)) { console.error('Tulis Script ID, mis.: npm run template -- 1AbC...'); process.exit(1); }
execFileSync(process.execPath, [join(root, 'tools/build.mjs')], { stdio: 'inherit' });
const dir = join(root, 'dist-template');
siapkan(dir, id, join(root, 'dist-salinan'));
const man = JSON.parse(readFileSync(join(dir, 'appsscript.json'), 'utf8')), lib = man.dependencies.libraries[0], P = pustaka();
if (lib.developmentMode || +lib.version !== +P.version) { console.error(`Manifest salah: versi ${lib.version}, mode pengembangan ${!!lib.developmentMode}; harus versi ${P.version} tanpa mode pengembangan.`); process.exit(1); }
console.log(clasp(dir, ['push', '--force']).trim().split('\n').slice(-1)[0], `(template induk, pustaka versi ${lib.version})`);
