# Status Hartafolio (diperbarui 24 Des 2026)

Dokumen serah-terima antar sesi. Baca ini dulu, lalu `CLAUDE.md`, `docs/ARCHITECTURE.md`, `docs/REGRESSION.md`. Rincian tiap putaran ada di `docs/CHANGELOG.md`; versi lama dokumen ini ada di riwayat git.

## Ringkas
- **Aplikasi HP selesai dan dipakai klien.** Klien sudah memakai rilis 11 (22 Des 2026).
- **Desain Beranda baru sudah jadi di board dan kode, BELUM dirilis** (pilihan B variasi 5: kartu hijau dengan titik geser). Menunggu Ticon mengecek di web app uji, lalu keputusan rilis 12.
- **Juga belum dirilis (23 Des 2026):** perbaikan jenis aset yang hilang di tab Aset (Reksa dana, Properti, Lainnya; rilis 11 terkena), tab Aset menampilkan aset tanpa harga dan menyebut aset tanpa saldo, dan tombol tengah "Catat".
- **Garansi bug 30 hari: 22 Des 2026 sampai 21 Jan 2027** (keputusan Ticon 22 Des 2026: dihitung mulai 22 Des).
- **SLV lama klien: selesai.** Hasil Jual-nya keluar dari Hartafolio, jadi tidak ada saldo lain yang ikut bertambah (konfirmasi Ticon 22 Des).
- **Batas yang diketahui:** ETF yang sudah ditambah sebagai Saham dan masih aktif (mis. GLDM) tetap Saham. Yang disembunyikan atau dihapus dibetulkan saat ditambah lagi. Membetulkan yang masih aktif perlu keputusan Ticon (belum ada tempatnya di layar Ubah).
- **Tiap rilis:** cocokkan gram ETF BEI di `HF.catalog.ETF` dengan PCF harian di idx.co.id (Data Pasar › Data ETF › iNAV, kolom PCF).
- **"Harga aset" sudah menjadi kode (23 Des 2026), belum dirilis:** satu layar menggantikan Harga terkini dan Kelola aset; tab Aset punya lembar rincian per aset. Board: 03.a sampai 03.h dan 04.a sampai 04.r di halaman Phone (halaman "Harga aset" dihapus 24 Des 2026). Menunggu Ticon mengecek di Hartafolio Uji. Board lama (Harga terkini, Kelola aset, tab Aset lama) ada di halaman Arsip.
- **Rincian aset di HP mengikuti saringan (24 Des 2026), belum dirilis:** pilihan "Milik Azlan | Semua anggota", sama dengan PC dan tablet. Batang gulir mengambang dan batang bertumpuk yang membulat juga sudah di aplikasi HP.
- **Laporan di HP disamakan dengan PC (24 Des 2026), board dan aplikasi, belum dirilis:** Bulanan | Triwulan di dalam kartu diagram; anggota dan USD di judul layar dan berlaku untuk semua kartu termasuk Riwayat bulanan; jumlah batang di kaki diagram.
- **Nilai dolar (24 Des 2026), board dan aplikasi HP, belum dirilis:** Beranda per anggota, Riwayat, Zakat mal, Nishob, Piutang, Rincian bulan, dan ekspor; zakat bisa dicatat dalam USD (disimpan dalam Rupiah, kolom Sheet tidak berubah).
- **Board PC dan tablet: 38 komentar Ticon dikerjakan dalam enam putaran, ditambah catatan di sesi (24 Des 2026). Struk Catat disetujui dan dipakai di semua formulir sejenis (struk, kertas jepit, label), dengan latar redup dan pertanyaan "Buang isian ini?"; menunggu persetujuan Ticon atas hasilnya.** Belum ada kode layar lebar. Gerak yang sama dipasang di aplikasi HP dan semua board (belum dirilis). Lihat "Berikutnya: tablet dan PC" di bawah.

## Yang terpasang
| Bagian | Keadaan |
|---|---|
| Pustaka HartafolioInti | Versi 11 |
| Web app Hartafolio Rilis | Menjawab versi 11 (diperiksa 22 Des) |
| Template induk (Sheet yang disalin keluarga baru) | Pustaka versi 11 (dijalankan Ticon 22 Des) |
| Proyek uji "Hartafolio Uji" | Web app @102. Memakai pustaka mode pengembangan (HEAD), jadi selalu menjalankan kode terbaru; ini BUKAN perilaku salinan keluarga |
| Skema Sheet | Versi 3 |

Merilis dan memperbarui template: `rilis/README.md`. Salinan keluarga tidak berubah sendiri; Pengelola memilih versi baru lalu Deploy ulang.

## Selesai
- Semua layar HP: Setup, Beranda, Aset, Harga aset, Catat, Riwayat, Alat, Laporan, Zakat mal, Nishob, Piutang, Import / Export, Anggota dan lokasi, Google Sheet, Pembaruan aplikasi.
- Import: Gabungkan / Tambah anggota dan lokasi, Dilewati, Gagal simpan, konfirmasi keluar, Urungkan (1 Des).
- Harga otomatis, ETF emas/perak dengan gram otomatis, reksa dana Majoris, cadangan mingguan, antrean offline.
- Serah terima: template induk, panduan (`docs/PANDUAN_KLIEN.md` dan artifact), video (`docs/handoff/hartafolio-handoff.mp4`).
- Uji: `npm test` 232 lulus. Piksel semua layar HP 385/385 skenario lulus (24 Des, setelah susunan baru Laporan); jalankan paralel: `PIXEL_BAGIAN=1/6` sampai `6/6 node tools/pixel/run.mjs`.

## Berikutnya: tablet dan PC
- **Sekarang:** tampilan dikunci seperti HP (kolom 480 px di tengah) di semua perangkat (2 Des 2026).
- **Urutan kerja (aturan Ticon):** board dulu, disetujui, baru kode, lalu bandingkan piksel semua keadaan.
- **Bahan:** 154 board (77 `WD-*` PC 1440, 77 `WT-*` tablet 1024) di artifact dan `reference/mockups/src`, dihasilkan `tools/papan-lebar` dari board HP; aturan di `docs/design/design-system.md` bagian "Desktop and tablet"; CSS di `docs/design/lebar.css`; kode menu samping lama di `src/web/js/shell-lebar.js` (isinya belum mengikuti board baru).
- **Langkah berikutnya:** Ticon melihat hasil komentarnya di kanvas, menyetujui, baru kode. Saat kode dibangun, terapkan juga aturan gerak saat ukuran layar berubah (design-system.md "Gerak" nomor 6); board tidak bisa memperlihatkannya.
- **Diputuskan Ticon 23 Des:** isi sama dengan HP (tanpa "Ganti sheet" dan "Keluar"); kartu total hijau dengan titik geser, pilihan periode dihapus; tambahan khusus layar lebar tetap (Transaksi terakhir, Zakat mal, batang per jenis aset, seret file, panel kolom template), tombol Export di Riwayat dihapus; menu bernama "Alat", Piutang masuk menu samping PC; Anggota dan Lokasi satu halaman; form Harga aset di samping daftar; tablet mulai 744 px, PC mulai 1200 px; keadaan yang susunannya sama dengan HP tidak digambar ulang.
- **Alat piksel:** skenario `lebar` (WD-Beranda, WT-Beranda; hanya jalan bila disebut namanya atau `PIXEL_LEBAR=1`) sekarang pasti gagal: board-nya sudah baru, kodenya belum. Ditulis ulang saat kode layar lebar dibangun.

## Ditutup, tidak dibangun
- **Ganti sheet, Keluar dari akun Google, Hubungkan ulang**: dihapus dari board dan aplikasi (disetujui Ticon 1 Des 2026). Satu salinan aplikasi terikat ke satu Sheet. Board-nya di halaman Arsip dengan alasannya. Keadaan **Terputus sudah dibangun** (17.f dan 00-Splash-2a, dengan tombol Coba lagi).
- **Pengiriman pengingat ke anggota**: pengingat hanya untuk Pengelola. Teks lembar Pengingat zakat sudah "Muncul di Beranda untuk Pengelola." (1 Des).
- **Teks layar Pembaruan aplikasi**: usul perubahan dibatalkan Ticon (22 Des).
- **Pembaruan sekali ketuk**: tidak mungkin, Apps Script API mati di proyek bawaan (diuji 1 Des).

## Diketahui, dibiarkan
- Harga Majoris dibaca dari halaman Cermati Invest, bukan layanan data resmi. Bila halamannya berubah, harga berstatus "gagal" dan harga terakhir yang baik tetap dipakai. Syarat penggunaan situs belum dibaca tuntas.
- Banner biru Google di atas web app tidak bisa dimatikan dari kode.

## Keputusan yang sudah diambil (jangan tanya ulang)
- Stack: Google Apps Script web app + Google Sheet, template salinan, library pusat plus pembungkus tipis. Hanya Pengelola login.
- Pindah = satu baris (dua sisi dihitung engine). Biaya Pindah = kolom `biaya` di baris Pindah (28 Nov). Jadwal piutang diturunkan (tanpa tab Piutang_Jadwal).
- Jenis aset memakai 8 pilihan dari form "Aset manual" (Emas, Perak, Crypto, Saham, Reksa dana, Mata uang, Properti, Lainnya); mockup menang atas DATA_MODEL.md (yang menulis 5).
- Kolom Transaksi: `harga_mata_uang` dan `kurs` (bukan `mata_uang`/`kurs_usdidr` v1), `alat_bayar_lokasi_id` (skema v2). Aset punya `status` (aktif|tersembunyi|dihapus) dan `mata_uang_harga`.
- Sheet menyimpan; `apiState()` mengirim seluruh data ke klien; klien menghitung layar dengan engine yang sama. Penulisan selalu lewat `api*` di server, yang memvalidasi ulang.
- Antrean offline: `queue.js` + localStorage; kirim lewat `apiTransaksiTambah` dengan `trx_id` dari `schema.newTrxId`.
- Data contoh (`?demo`) terpisah di `src/demo/` dan tidak pernah tersimpan ke Sheet.

## Urusan sesi desain (bukan tugas build)
- DATA_MODEL.md masih menulis 5 kelas aset dan kolom v1 di beberapa tempat.
- Sitemap A1 belum memuat Piutang.
- Prototype klien hanya diterbitkan atas permintaan Ticon.

Mockup, Design System, prototype, dan riset ada di artifact (`docs/LINKS.md`); folder `reference/` hanya cadangan.
