// npm run push: kirim kode yang sedang dikerjakan ke Google untuk diuji Ticon.
// 1. Pustaka HartafolioInti: HEAD (tanpa versi baru; versi hanya dibuat oleh tools/rilis.mjs).
// 2. Proyek uji (Sheet "Hartafolio Uji"): salinan tipis dengan developmentMode true, jadi langsung memakai HEAD pustaka.
//    Hanya pemilik pustaka (Ticon) yang bisa memakai developmentMode; salinan keluarga selalu memakai versi bernomor.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { root, clasp, siapkan, pustaka, scriptUji } from './clasp-kirim.mjs';

execFileSync(process.execPath, [join(root, 'tools/build.mjs')], { stdio: 'inherit' });
const P = pustaka();
siapkan(join(root, 'dist-inti'), P.libraryId);
console.log(clasp(join(root, 'dist-inti'), ['push', '--force']).trim().split('\n').slice(-1)[0], '(pustaka HEAD)');
const uji = join(root, 'dist-uji');
siapkan(uji, scriptUji(), join(root, 'dist-salinan'));
const man = JSON.parse(readFileSync(join(uji, 'appsscript.json'), 'utf8'));
man.dependencies.libraries.forEach((l) => { l.developmentMode = true; });
writeFileSync(join(uji, 'appsscript.json'), JSON.stringify(man, null, 2) + '\n');
console.log(clasp(uji, ['push', '--force']).trim().split('\n').slice(-1)[0], '(proyek uji, pustaka mode pengembangan)');
