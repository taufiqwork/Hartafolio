// Alat bersama tools/push.mjs dan tools/rilis.mjs: menjalankan clasp di satu folder berisi .clasp.json sendiri.
// clasp 3 menolak rootDir di luar folder .clasp.json, dan mencari .clasp.json ke folder induk, jadi tiap proyek
// dikirim dari folder salinan sendiri (dist-inti, dist-uji, dist-info) dengan rootDir ".".
import { execFileSync } from 'node:child_process';
import { writeFileSync, readFileSync, mkdirSync, rmSync, readdirSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const CLASP = join(root, 'node_modules/.bin/clasp');

/** Jalankan clasp di folder dir; mengembalikan keluaran teks. */
export function clasp(dir, args) {
  return execFileSync(CLASP, args, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}
/** Siapkan folder kirim: salin isi src ke dir (bila src) dan tulis .clasp.json untuk scriptId. */
export function siapkan(dir, scriptId, src) {
  if (src) { rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true }); for (const f of readdirSync(src)) if (!f.startsWith('.')) copyFileSync(join(src, f), join(dir, f)); }
  writeFileSync(join(dir, '.clasp.json'), JSON.stringify({ scriptId, rootDir: '.' }) + '\n');
}
export const pustaka = () => JSON.parse(readFileSync(join(root, 'rilis/pustaka.json'), 'utf8'));
export const simpanPustaka = (j) => writeFileSync(join(root, 'rilis/pustaka.json'), JSON.stringify(j, null, 2) + '\n');
/** scriptId proyek uji Ticon (Sheet "Hartafolio Uji"), dari .clasp.json di akar (git-ignored). */
export const scriptUji = () => JSON.parse(readFileSync(join(root, '.clasp.json'), 'utf8')).scriptId;
