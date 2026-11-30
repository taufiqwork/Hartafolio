// npm run rilis -- "Catatan 1" "Catatan 2": merilis versi baru pustaka HartafolioInti untuk semua salinan keluarga.
// 1. Nomor versi berikutnya dibaca dari Google (versi pustaka terakhir + 1), lalu rilis/pustaka.json diisi nomor, tanggal, catatan.
// 2. Build (Versi.js berisi nomor itu; dist-salinan memakai versi itu), kirim pustaka, buat versi bernomor.
// 3. Web app "Hartafolio Rilis" diperbarui ke nomor itu, jadi Alat › Pembaruan aplikasi di tiap keluarga melihat versi baru.
// Salinan keluarga TIDAK berubah sendiri: pemiliknya memilih versi baru di Library lalu Deploy ulang (langkah ada di aplikasi).
import { execFileSync } from 'node:child_process';
import { writeFileSync, readFileSync, copyFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { root, clasp, siapkan, pustaka, simpanPustaka } from './clasp-kirim.mjs';

const catatan = process.argv.slice(2).map((s) => s.trim()).filter(Boolean);
if (!catatan.length) { console.error('Tulis catatan rilis, mis.: npm run rilis -- "Export lebih cepat" "Perbaikan Piutang"'); process.exit(1); }
const P = pustaka(), inti = join(root, 'dist-inti');

// Nomor versi berikutnya dari Google (bukan dari berkas lokal: berkas bisa tertinggal).
mkdirSync(inti, { recursive: true }); siapkan(inti, P.libraryId);
const ada = clasp(inti, ['list-versions']).split('\n').map((l) => +((/^(\d+) - /.exec(l) || [])[1] || 0));
const N = Math.max(0, ...ada) + 1;
const hari = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10); // tanggal Jakarta
simpanPustaka(Object.assign(P, { version: N, tanggal: hari, catatan }));

execFileSync(process.execPath, [join(root, 'tools/build.mjs')], { stdio: 'inherit' });
siapkan(inti, P.libraryId);
clasp(inti, ['push', '--force']);
const dibuat = +((/Created version (\d+)/.exec(clasp(inti, ['create-version', `Hartafolio ${N} · ${hari} · ${catatan.join('; ')}`.slice(0, 200)])) || [])[1] || 0);
if (dibuat !== N) { console.error(`Versi yang dibuat Google (${dibuat}) tidak sama dengan ${N}. Periksa rilis/pustaka.json lalu ulangi.`); process.exit(1); }

const info = join(root, 'dist-info');
rmSync(info, { recursive: true, force: true }); mkdirSync(info, { recursive: true });
for (const f of ['Rilis.js', 'appsscript.json']) copyFileSync(join(root, 'rilis/info', f), join(info, f));
writeFileSync(join(info, 'RilisData.js'), `var RILIS = ${JSON.stringify({ versi: N, tanggal: hari, catatan })};\n`);
siapkan(info, P.infoScriptId);
clasp(info, ['push', '--force']);
const vInfo = +((/Created version (\d+)/.exec(clasp(info, ['create-version', `Rilis ${N}`])) || [])[1] || 0);
clasp(info, ['update-deployment', P.infoDeploymentId, '-V', String(vInfo), '-d', `Hartafolio ${N}`]);
writeFileSync(join(root, 'rilis/info/RilisData.js'), readFileSync(join(info, 'RilisData.js')));

console.log(`\nRilis ${N} selesai (${hari}).\n- Pustaka HartafolioInti versi ${N} tersimpan.\n- ${P.infoUrl} sekarang menjawab versi ${N}.\n- Salinan keluarga memperbarui sendiri lewat Alat › Pembaruan aplikasi.\n- Template induk: buka skripnya, Library › HartafolioInti › versi ${N} › Simpan, supaya keluarga baru langsung memakai versi ini.`);
