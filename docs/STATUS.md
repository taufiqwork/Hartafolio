# Status Hartafolio (diperbarui 22 Des 2026)

Dokumen serah-terima antar sesi. Baca ini dulu, lalu `CLAUDE.md`, `docs/ARCHITECTURE.md`, `docs/REGRESSION.md`. Rincian tiap putaran ada di `docs/CHANGELOG.md`; versi lama dokumen ini ada di riwayat git.

## Ringkas
- **Aplikasi HP selesai dan dipakai klien.** Rilis 10 (22 Des 2026): perbaikan aset berkode sama (SLV), nama lengkap dan sumber harga di semua daftar aset. Klien masih perlu memperbarui salinannya ke versi 10.
- **Garansi bug 30 hari: 22 Des 2026 sampai 21 Jan 2027** (keputusan Ticon 22 Des 2026: dihitung mulai 22 Des).
- **Menunggu Ticon:** lihat tampilan tiga baris di HP (belum terverifikasi di Google sungguhan). Pesan cara memperbarui ke versi 10 untuk klien sudah dibuat (22 Des).
- **SLV lama klien (token):** saldonya dibuat nol lewat transaksi Jual lalu disembunyikan; menurut Ticon tidak akan dikembalikan. Yang masih perlu ditanyakan ke klien: hasil Jual itu masuk ke aset tercatat (mis. USDT atau Rupiah) atau "luar". Bila masuk ke aset tercatat padahal bukan penjualan sungguhan, saldo aset itu terlalu besar.
- **Sudah di kode, menunggu rilis 11 (22 Des):** 22 ETF emas/perak fisik (15 bursa AS, 7 BEI) masuk Emas/Perak dan dihitung zakat; hasil pencarian saham tidak lagi memakai baris buatan versi lama; baris dari daftar tetap bisa dipilih di Catat.
- **Batas yang diketahui:** ETF yang sudah ditambah sebagai Saham dan masih aktif (mis. GLDM) tetap Saham. Yang disembunyikan atau dihapus dibetulkan saat ditambah lagi. Membetulkan yang masih aktif perlu keputusan Ticon (belum ada tempatnya di layar Ubah).
- **Tiap rilis:** cocokkan gram ETF BEI di `HF.catalog.ETF` dengan PCF harian di idx.co.id (Data Pasar › Data ETF › iNAV, kolom PCF).
- **Ditunda Ticon 22 Des: pilihan desain grafik Beranda** (halaman "Pilihan Beranda" di artifact) dan **tata letak tablet dan PC** (belum dimulai; lihat di bawah).

## Yang terpasang
| Bagian | Keadaan |
|---|---|
| Pustaka HartafolioInti | Versi 10 |
| Web app Hartafolio Rilis | Menjawab versi 10 (diperiksa 22 Des) |
| Template induk (Sheet yang disalin keluarga baru) | Pustaka versi 10 (dijalankan Ticon 22 Des) |
| Proyek uji "Hartafolio Uji" | Web app @102. Memakai pustaka mode pengembangan (HEAD), jadi selalu menjalankan kode terbaru; ini BUKAN perilaku salinan keluarga |
| Skema Sheet | Versi 3 |

Merilis dan memperbarui template: `rilis/README.md`. Salinan keluarga tidak berubah sendiri; Pengelola memilih versi baru lalu Deploy ulang.

## Selesai
- Semua layar HP: Setup, Beranda, Aset, Kelola aset, Catat, Riwayat, Alat, Laporan, Zakat mal, Nishob, Piutang, Harga terkini, Import / Export, Anggota dan lokasi, Google Sheet, Pembaruan aplikasi.
- Import: Gabungkan / Tambah anggota dan lokasi, Dilewati, Gagal simpan, konfirmasi keluar, Urungkan (1 Des).
- Harga otomatis, ETF emas/perak dengan gram otomatis, reksa dana Majoris, cadangan mingguan, antrean offline.
- Serah terima: template induk, panduan (`docs/PANDUAN_KLIEN.md` dan artifact), video (`docs/handoff/hartafolio-handoff.mp4`).
- Uji: `npm test` 218 lulus (22 Des). Piksel semua layar HP 341/342 lulus (22 Des).

## Sedang diminta: tablet dan PC
- **Sekarang:** tampilan dikunci seperti HP (kolom 480 px di tengah) di semua perangkat (2 Des 2026).
- **Bahan:** 50 board (30 `WD-*` desktop 1440, 20 `WT-*` tablet 1024), aturan di `docs/design/design-system.md` bagian "Desktop and tablet", kode menu samping yang disimpan di `docs/design/lebar.css` dan `src/web/js/shell-lebar.js`.
- **Alat piksel:** skenario `lebar` di `tools/pixel/scenarios.mjs` baru berisi WD-Beranda dan WT-Beranda.
- **Menunggu jawaban Ticon sebelum kode ditulis:**
  1. Board lebar dibuat 12 Nov dan sebagian tertinggal dari aplikasi. Contoh: WD-GSheet masih memuat "Ganti sheet" dan "Keluar", yang dihapus 1 Des; WD-Lainnya (Alat) tidak memuat Piutang.
  2. Tidak ada board lebar untuk Piutang, Pembaruan aplikasi, serta Setup langkah 1, 3, dan 5.
  3. Batas lebar berbeda: design-system menulis 768 dan 1280 px, kode yang disimpan memakai 744 dan 1200 px.

## Ditutup, tidak dibangun
- **Ganti sheet, Keluar dari akun Google, Hubungkan ulang**: dihapus dari board dan aplikasi (disetujui Ticon 1 Des 2026). Satu salinan aplikasi terikat ke satu Sheet. Board-nya di halaman Arsip dengan alasannya. Keadaan **Terputus sudah dibangun** (17.f dan 00-Splash-2a, dengan tombol Coba lagi).
- **Pengiriman pengingat ke anggota**: pengingat hanya untuk Pengelola. Teks lembar Pengingat zakat sudah "Muncul di Beranda untuk Pengelola." (1 Des).
- **Teks layar Pembaruan aplikasi**: usul perubahan dibatalkan Ticon (22 Des).
- **Pembaruan sekali ketuk**: tidak mungkin, Apps Script API mati di proyek bawaan (diuji 1 Des).

## Diketahui, dibiarkan
- 14.a · Anggota "Hapus anggota", bingkai 120 ms: beda 0,42% (garis 1 px Chrome saat lembar bergerak). Hanya terlihat di alat piksel.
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
- Banner, lonceng, dan tautan piutang di Beranda tablet dan desktop belum final; sitemap A1 belum memuat Piutang.
- Prototype klien hanya diterbitkan atas permintaan Ticon.

Mockup, Design System, prototype, dan riset ada di artifact (`docs/LINKS.md`); folder `reference/` hanya cadangan.
