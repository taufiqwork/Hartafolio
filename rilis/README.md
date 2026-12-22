# Rilis dan pembaruan salinan keluarga

Dibangun 1 Des 2026 (keputusan Ticon: library + langkah terpandu).

## Bagian-bagian
| Bagian | Di mana | Isi |
|---|---|---|
| Library **HartafolioInti** | Proyek Apps Script milik Ticon, ID di `pustaka.json` (`libraryId`) | Semua kode server dan tampilan (`dist-inti/`). Versi bernomor dibuat oleh `npm run rilis`. |
| Salinan keluarga | Skrip di Sheet tiap keluarga | Manifest memakai library versi N + `Salinan.js` (penerus). Dibangun ke `dist-salinan/`. |
| **Hartafolio Rilis** | Web app publik kecil milik Ticon (`infoScriptId`, `infoUrl`) | Hanya JSON `{ versi, tanggal, catatan }`. Tidak membaca data siapa pun, tanpa izin. |
| Proyek uji | Sheet "Hartafolio Uji" Ticon (`.clasp.json` di akar) | Salinan tipis dengan library mode pengembangan (HEAD). `npm run push`. |

## Merilis versi baru
1. Uji di proyek uji: `npm run push`, buka aplikasi uji.
2. `npm run rilis -- "Catatan singkat 1" "Catatan singkat 2"`. Catatan tampil di layar Pembaruan aplikasi tiap keluarga ("Yang baru di versi N"); tulis dalam bahasa keluarga, bukan bahasa teknis.
3. Template induk (Sheet "Hartafolio" yang disalin keluarga baru): `npm run template -- <ID Skrip>`. ID Skrip ada di editor skrip Sheet itu › Setelan proyek. Memasang salinan tipis dengan pustaka versi N (terakhir dijalankan 22 Des 2026, versi 10).
4. Commit `rilis/pustaka.json` dan `rilis/info/RilisData.js`.

## Sekali saja sebelum keluarga pertama memakai
- **Bagikan library**: di Google Drive Ticon, proyek "Hartafolio Inti (pustaka)" › Bagikan › Siapa saja yang memiliki link: **Pelihat**. Tanpa ini, salinan keluarga gagal memuat library. (Kode library tidak berisi data; data tetap di Sheet keluarga.)
- Web app Hartafolio Rilis sudah publik ("Anyone"); isinya hanya nomor versi dan catatan.

## Bagaimana keluarga memperbarui (tampil di aplikasi)
1. Alat › Pembaruan aplikasi › Buka editor skrip.
2. Library (Libraries) › HartafolioInti › pilih versi N › Simpan.
3. Deploy › Kelola deployment (Manage deployments) › ikon pensil › Versi: Versi baru (New version) › Deploy.
4. Muat ulang aplikasi.
Diuji di Google 1 Des 2026 dari versi 2 ke versi 3: aplikasi menunjukkan "Versi 3 tersedia", lalu "Versi 3 terpasang · Terbaru".

## Kenapa tidak sekali ketuk
Mengganti kode sendiri butuh Apps Script API. Di proyek Google Cloud bawaan tiap skrip, API itu mati dan pemiliknya tidak bisa menyalakannya ("You need additional access", proyek bawaan tersembunyi). Diuji 1 Des 2026.
