# ARCHITECTURE — fitur ada di berkas mana

Baca ini sekali, lalu kamu tahu berkas mana yang dibuka untuk satu bug atau fitur. **Perbarui di commit yang sama** saat struktur berubah. Dokumen yang diperbarui belakangan pasti basi.

## 1. Alur dari kode sampai layar

1. `src/engine/*.js`: JS murni, tanpa Google. Diuji di Node. Tiap berkas memasang dirinya di `HF.<nama>` dan tidak memakai `SpreadsheetApp`.
2. `src/gas/*.js`: lapisan Apps Script. Membaca/menulis Sheet dan memanggil engine lewat `HF`.
3. `src/web/`: HTML/CSS/JS tampilan. `tools/build.mjs` menggabungkannya jadi `dist/Index.html` (CSS, JS, font ditanam di dalam satu berkas, karena HtmlService tidak melayani berkas statis).
4. `tools/build.mjs` juga membuat `dist-inti/` (library **HartafolioInti**: semua kode server dan tampilan, plus `Versi.js`) dan `dist-salinan/` (proyek di tiap Sheet keluarga: manifest yang memakai library versi bernomor + `Salinan.js`, satu fungsi penerus per fungsi publik `src/gas`; fungsi berakhiran `_` tidak terlihat oleh pemakai library).
5. `npm run push` (`tools/push.mjs`) = build, kirim HEAD library, kirim salinan ke proyek uji dengan `developmentMode: true`. `npm run rilis` (`tools/rilis.mjs`) = versi library bernomor baru + web app publik **Hartafolio Rilis** (`rilis/info/`, hanya JSON versi) diperbarui. ID di `rilis/pustaka.json`.
6. Di dalam library, `ScriptApp`, `SpreadsheetApp.getActiveSpreadsheet()`, `LockService` dan pemicu tetap milik proyek salinan keluarga (diuji di Google 1 Des 2026: scriptId, Sheet, kunci, dan 3 pemicu adalah milik salinan). `HtmlService` membaca berkas HTML dari library. Kecepatan buka sama atau lebih cepat (apiBootState 1,5 sampai 2,0 dtk).

Urutan muat engine di Apps Script mengikuti abjad nama berkas (`engine_catalog`, `engine_dates`, …). Berkas yang butuh engine lain saat dimuat (`piutang`, `zakat`, `valuation`) hanya boleh bergantung pada berkas yang abjadnya lebih awal. Saat ini terpenuhi.

## 2. Fitur → berkas pemilik

- **Pembaruan aplikasi** (Alat › Pembaruan aplikasi, board 20-Pembaruan*): `src/engine/pembaruan.js` (keadaan dan nilai tampilan, demo dan nyata), `src/web/screens/pembaruan.js`, `src/gas/Pembaruan.js` (`apiPembaruanCek`: versi terpasang dari `HF_VERSI`, versi terbaru dari web app Hartafolio Rilis), rute `#/pembaruan` di `app.js`, baris Alat di `src/engine/alat.js`.
- **File export dan template di perangkat**: `src/web/js/xlsx-tulis.js` (zip + SpreadsheetML), `src/web/js/berkas-klien.js`; PDF lewat `apiPdf` (`src/gas/Berkas.js`).

| Fitur / area bug | Berkas | Yang diekspor / titik masuk |
|---|---|---|
| Format Rupiah, persen, gram, tanggal | `src/engine/format.js` | `HF.format`; dolar dari Rupiah: `dolar(idr, kurs)` |
| Daftar kolom, tipe, pilihan, header, ID baru | `src/engine/schema.js` | `HF.schema` (`TABS`, `colNames`, `checkHeader`, `rowToObj`, `objToRow`, `nextId`, `newTrxId`) |
| Katalog 13 aset bawaan; daftar ETF emas/perak fisik dengan gram dan penerbit | `src/engine/catalog.js` | `HF.catalog` (`ETF`, `gramEtf`, `kodeEtf`, `gramPerUnit`) |
| Saldo, validasi, modal rata-rata | `src/engine/ledger.js` | `balances`, `rollup`, `validate`, `costBasis`, `effects`, `sortTrx` |
| Kurs beku | `src/engine/kurs.js` | `resolve`, `freeze`; kurs dolar pada tanggal lampau, untuk tampilan saja: `pada(state)(tanggal)` |
| Harga ke Rupiah, total 3 tingkat, untung/rugi | `src/engine/valuation.js` | `hargaIdr`, `nilai`, `persenKelas`, `untung` |
| Zakat emas dan perak | `src/engine/zakat.js` | `hitung` |
| Piutang (jadwal, status, penerimaan) | `src/engine/piutang.js` | `jadwal`, `terbayar`, `status`, `trxPinjam`, `trxTerima`, `validasiTerima` |
| Antrean offline | `src/engine/queue.js` | `enqueue`, `pending`, `settle`, `dedupe` |
| Tanggal (tambah bulan, akhir bulan) | `src/engine/dates.js` | `HF.dates` |
| Titik masuk web app | `src/gas/Code.js` | `doGet` (hanya menyajikan halaman) |
| Menu "Siapkan sheet", header terkunci, isi awal | `src/gas/Setup.js` | `onOpen`, `setupHartafolio`, `periksaStruktur` |
| Baca/tulis baris Sheet, batas grid, endpoint data | `src/gas/Repo.js` | `Repo_read_`, `Repo_append_`, `Repo_update_`, `Repo_ensureGrid_`, `apiState`, `apiTransaksiTambah`, `apiTransaksiUbah` |
| Boot: splash lalu Setup atau shell 5 tab, rute | `src/web/js/app.js` | IIFE; Setup bila `pengaturan.setup_selesai` bukan "ya" |
| Jembatan layar ke server (dan tiruan untuk `npm run dev`) | `src/web/js/api.js` | `HF.api.call(nama, ...args)` |
| Beranda: tampilan (kepala, total, kartu Pembagian harta, Harga terkini, kosong) | `src/web/screens/beranda.js` | `HF.berandaScreen.html/bind/overlays` (lembar lonceng dan toast) |
| Beranda: logika kartu (urutan, Sisanya, donut, sorotan, pilihan) dan pengingat (banner, lonceng) | `src/engine/beranda.js` | `HF.beranda.view`, `attention`, `fromState(state, {hariIni})` (kosong bila tanpa transaksi; data nyata dari ledger, valuation, zakat, piutang). Grafik: `tren` (nilai bulanan dari Laporan) dan `view().tren` (label tiap bulan) |
| Beranda: garis grafik kartu total (letak titik, kurva, bulan terdekat, label bulan) | `src/engine/tren-garis.js` | `HF.trenGaris.buat`, `terdekat`, `kelas` |
| Beranda: gambar grafik dan gerak titik (geser, ketuk, papan ketik) | `src/web/js/tren-geser.js` | `HF.trenGeser.html`, `bind`; pembaruan di tempat, titik menelusuri garis dengan Web Animations |
| Data contoh Beranda (bisa dihapus) | `src/demo/demo.js` | `HF.demo.get('' \| 'banyak')`; aktif dengan `?demo` atau `?demo=<keadaan>` (banyak, zakat-hari-h, zakat-terlambat, zakat-mendekati, piutang-hari-h, piutang-terlambat, zakat-dan-piutang, perhatian, perhatian-kosong, perhatian-zakat-piutang, tersimpan, turun, dua-bulan) |
| Catat: logika (vm, reduksi state, kalender, saldo, kurs) | `src/engine/catat.js` | `HF.catat.view(st, ctx, {mulai})`, `reduce`, `calendar` |
| Catat: data nyata → ctx, keadaan layar → baris Transaksi | `src/engine/catat-ctx.js` | `HF.catatCtx.fromState`, `toRows`, `nowOf` |
| Catat: markup form dan lembar | `src/web/screens/catat-view.js`, `catat-sheets.js` | `HF.catatView`, `HF.catatSheets` (form Lokasi baru dan Aset manual memakai `HF.setupForm`) |
| Catat: state, klik, pasang | `src/web/screens/catat.js` | `HF.catatScreen.mount(el, {ctx, mulai, onClose, onSave, onLokasi, onAset})` |
| Catat: simpan (antrean perangkat, kirim, data contoh hanya lokal) | `src/web/js/catat-save.js` | `HF.catatSave.submit/flush/pending` |
| Pembaruan DOM di tempat (transisi dan animasi tetap jalan) | `src/web/js/morph.js` | `HF.morph(el, html)` |
| Riwayat: tampilan (daftar per hari, cari, filter, sheet detail, terhapus, toast) | `src/web/screens/riwayat.js` | `HF.riwayatScreen.mount/flash`; pembaruan di tempat lewat `HF.morph` |
| Koreksi transaksi (Ubah, Hapus, Pulihkan): aturan satu sumber untuk server dan tiruan dev | `src/engine/ledger.js` | `HF.ledger.terapkan`, `shortfalls`, `pesan`; server: `Repo_koreksi_`, `apiTransaksiUbah/Hapus/Pulihkan` di `src/gas/Repo.js` |
| Ubah transaksi: ctx dan isian awal dari baris | `src/engine/catat-ctx.js` | `forUbah(state, trx, now)`, `stateOfTrx(trx, ctx)`; layar: `mulai='ubah'` di `engine/catat.js` dan `#/ubah/<trx_id>` di `app.js` |
| Pendengar layar yang dilepas saat ganti layar | `src/web/js/listen.js` | `HF.listen.on`, `reset`; `own`/`mine` = tanda pemilik `#app` (timer toast dan jawaban server lama tidak menggambar di layar baru) |
| Riwayat: baris dari Sheet, filter, rincian detail | `src/engine/riwayat.js` | `HF.riwayat.fromState`, `view(d, ui)`, `detail`, `ringkas`, `qtext`, `dayLabel` |
| Data contoh Riwayat (bisa dihapus) | `src/demo/riwayat-demo.js` | `HF.riwayatDemo.get(keadaan)`; `?demo=<default\|filter\|detail\|detail-zakat\|detail-pinjam\|detail-cicilan\|detail-lunas\|detail-pindah\|terhapus\|daftar-terhapus\|kosong\|tersimpan\|diubah>#/riwayat` |
| Data contoh Catat (bisa dihapus) | `src/demo/catat-demo.js` | `HF.demo.catat()`; `?demo&mulai=beli\|jual\|masuk\|keluar\|pindah\|awal...` |
| Foto bukti: validasi dan pengecilan di perangkat | `src/web/js/foto.js` | `HF.foto.prepare/pilih` |
| Aset: tampilan (kartu per kelas, chip anggota, menu lokasi, kosong, toast; lembar rincian satu aset) | `src/web/screens/aset.js`, `src/web/screens/aset-rincian.js` | `HF.asetScreen.mount/update/flash`, `HF.asetRincian.html`; pembaruan lewat `HF.morph` |
| Aset: posisi dari Sheet, pengelompokan, filter, rincian per pemilik | `src/engine/aset.js` | `HF.aset.fromState(state, { harga })` (harga satuan dari `HF.hargaAset.ringkas`), `view(d, ui)` (`ui.dt` = aset yang rinciannya terbuka); data contoh `src/demo/aset-demo.js` (`?demo=default\|satu\|lokasi\|kosong\|tersimpan\|pilih-saldo\|rincian#/aset`) |
| Harga aset: tampilan (daftar, klik, simpan) dan HTML lembarnya (Ubah, Hapus, Tambah, Tersembunyi, Saldo, form manual) | `src/web/screens/harga-aset.js`, `src/web/screens/harga-aset-lembar.js` | `HF.hargaAsetScreen.mount/update`, `HF.hargaAsetLembar(S)`; rute `#/harga` (`#/kelola` lama diarahkan ke sini); memakai `HF.setupForm.render` untuk form Aset manual |
| Harga aset: model dan aturan lembar (satu sumber untuk layar, tiruan dev, server) | `src/engine/kelola.js` | `HF.kelola.fromState`, `sheet`, `patch`, `catatanJenis`, `cekStatus`, `cekUbah`, `stats`; data contoh `src/demo/harga-aset-demo.js` (`?demo=<keadaan>#/harga`) |
| Alat (tab): tampilan | `src/web/screens/alat.js` | `HF.alatScreen.mount`; baris yang layarnya belum ada `aria-disabled` |
| Alat: kelompok dan lencana dari data | `src/engine/alat.js` | `HF.alat.fromState`, `groups`; data contoh `src/demo/alat-demo.js` (`?demo=default#/alat`) |
| Anggota dan Lokasi: daftar, ringkasan, teks Hapus | `src/engine/master.js` | `HF.master.fromState(state, 'anggota'|'lokasi')`, `hapusSheet`; data contoh `src/demo/master-demo.js` (`?demo=<keadaan>#/anggota`, `#/lokasi`) |
| Anggota dan Lokasi: tampilan | `src/web/screens/master.js` | `HF.masterScreen.mount`; form dari `HF.setupForm` (sama dengan Setup); tulis lewat `apiAnggota*` / `apiLokasi*` |
| Nishob, Mata uang, Pasang di HP: nilai, teks lembar, pemeriksaan isian | `src/engine/pengaturan.js` | `HF.pengaturan`; tulis lewat `apiPengaturanUbah` (`src/gas/Master.js`, kunci yang diizinkan saja); data contoh `src/demo/nishob-demo.js` |
| Nishob: tampilan; lembar bawah umum | `src/web/screens/nishob.js`, `src/web/screens/lembar.js` | `HF.nishobScreen.mount`, `HF.lembar.html`; lembar Mata uang dan Pasang di HP dibuka dari `src/web/screens/alat.js` |
| Zakat mal: tampilan (kartu, Riwayat haul, lembar Info, Pengingat, Catat pembayaran, Pilih aset) | `src/web/screens/zakat.js` | `HF.zakatScreen.mount({ vals(ui), on })`; data contoh `src/demo/zakat-demo.js` (salinan logika board 08-Zakat) |
| Zakat mal: nilai tampilan dari data nyata; pembayaran dan urungkan | `src/engine/zakat-view.js`, `src/engine/zakat-bayar.js`, `src/web/js/zakat-real.js`, `src/gas/Zakat.js` | `HF.zakatView.fromState`, `HF.zakatView.hargaGram(s)` (harga emas, perak, dan kurs; dipakai juga layar Nishob), `HF.zakatBayar.buat/batal`; server `apiZakatBayar(d, trxId)`, `apiZakatBatal(id)`; pengingat lewat `apiPengaturanUbah('pengingat_zakat')`. Hitungan haul tetap di `zakat.js` (tidak diubah) |
| Piutang: tampilan (daftar, detail, Catat piutang, Terima cicilan, Ubah rencana, kalender) | `src/web/screens/piutang.js` | `HF.piutangScreen.mount({ vals(ui), on })`; data contoh `src/demo/piutang-demo.js` (salinan logika board 18-Piutang) |
| Piutang: nilai tampilan, kalender, penulisan | `src/engine/piutang-view.js`, `src/engine/piutang-catat.js`, `src/web/js/piutang-real.js`, `src/gas/Piutang.js` | `HF.piutangView.fromState`, `HF.piutangView.cal`, `HF.piutangCatat.tambah/terima/rencana`; server `apiPiutangTambah(d, trxId)`, `apiPiutangTerima(id, jumlah, lokasi, trxId)`, `apiPiutangRencana(id, d)`. Jadwal dan status di `piutang.js` |
| Laporan dan Rincian bulan: tampilan; lembar Export (satu sumber) | `src/web/screens/laporan.js`, `src/web/screens/ekspor-lembar.js` | `HF.laporanScreen.mount({ vals(ui), bulan?, on: { ekspor } })`, `HF.eksporLembar.html`; data contoh `src/demo/laporan-demo.js` |
| Laporan: nilai dari Snapshot + Riwayat_Nilai + hari ini; nilai bulanan; logika lembar Export | `src/engine/laporan.js`, `src/engine/snapshot.js`, `src/engine/ekspor.js`, `src/gas/Snapshot.js` | `HF.laporan.fromState/bulan` (satu fungsi nilai per bulan `valOf` untuk diagram dan Riwayat bulanan, ikut anggota dan USD), `HF.snapshot.perlu/buat` (dipanggil `Snapshot_catat_` dari `hargaOtomatis` dan `apiHargaSegarkan`), `HF.ekspor.vals/aksi`. `apiState` kini memuat `snapshot` dan `riwayatNilai` |
| Alat › Import / Export: tampilan (tahap Pilih file, Periksa, Selesai, galat file, tab Export) | `src/web/screens/impor.js` | `HF.imporScreen.mount({ vals(ui), on })`; data contoh `src/demo/impor-demo.js`; data nyata `src/web/js/impor-real.js` |
| Import: baca .xlsx/.csv di perangkat, aturan Periksa, baris Simpan, Urungkan | `src/web/js/xlsx-baca.js`, `src/engine/impor.js`, `src/gas/Impor.js` | `HF.xlsxBaca.baca(file)`, `HF.impor.analisis/baris/gagal/saring`; server `apiImpor(book, opt)`, `apiImporUrungkan(batch)` (Pengaturan `impor_terakhir`, `impor_batal`) |
| Isi file export dan template; pembuatan file | `src/engine/berkas.js`, `src/gas/Berkas.js`, `src/web/js/unduh.js` | `HF.berkas.dataLengkap/template/ringkasan/pdfHtml/csv`; server `apiEkspor(E)`, `apiTemplate()` (Spreadsheet sementara → .xlsx, HTML → PDF, CSV → zip); `HF.unduh.simpan/buka/bagikan` |
| Alat › Google Sheet | `src/web/screens/gsheet.js`, `src/demo/gsheet-demo.js` (juga dipakai data nyata dengan `info.real`) | `HF.gsheetScreen.mount`; server `apiSheetInfo()` (nama dan alamat Sheet); Export lewat lembar satu sumber |
| Harga aset: isi daftar (kelompok, urutan, isi baris, status pembaruan) | `src/engine/harga-aset.js` | `HF.hargaAset.fromState(state, seri)`, `view(d, { grp, own })`, `ringkas(d)` |
| Harga pasar: perubahan 24 jam, garis tren 7 hari, jam pembaruan, kartu "Harga terkini" di Beranda | `src/engine/harga-terkini.js` | `HF.hargaTerkini.fromState(state, seri)`, `status`, `trenAset`, `tren`, `dolar`, `kartu` |
| Harga aset: riwayat harga dan Segarkan (server) | `src/gas/Harga.js` | `apiHargaSeri()` (hanya baca, 8 hari, 60 titik per aset), `apiHargaSegarkan(paksa)` (paksa: jeda 2 menit; dibuka biasa: 30 menit) |
| Harga aset: penulisan ke Sheet | `src/gas/AsetKelola.js` | `apiAsetUbah`, `apiAsetStatus`, `apiAsetKatalogTambah`, `apiAsetCari` (Yahoo), `apiAsetCariTambah`, jenis token di `apiAsetUbah` (area sensitif: penulisan Repo) |
| Nama lengkap dan sumber harga tiap aset (murni; dimuat sebelum `populer.js`) | `src/engine/aset-info.js` | `HF.asetInfo.dariAset(aset, label)` → `{ nm, f, fM }`, `sumber`, `rapi`, `beda`; data contoh `src/demo/info-demo.js` (dijaga sama oleh `tests/aset-info.test.js`) |
| Satu baris pilihan aset (dipakai Catat, Harga aset, dan lembar saldo di Aset) | `src/web/screens/aset-baris.js` | `HF.asetBaris(k, act, v)` |
| Pencarian aset: daftar populer, pencarian, pengurai, kunci pilihan, baris Aset dari pilihan (murni) | `src/engine/populer.js` | `HF.populer.daftar/cariTetap/parse/jadiAset/kunci`; `sudah` (sudah ada menurut sumber harga), `kodeBeda` (kode unik, mis. "SLV (Perak)"), `jenisEtf` (ETF logam yang tersimpan sebagai Saham) |
| Pencarian aset lewat jaringan di browser (CoinGecko) dan server (Yahoo) | `src/web/js/cari-net.js` | `HF.cariNet.crypto/markets/saham` |
| Harga otomatis: rencana, pengurai, penyusun baris Harga (murni) | `src/engine/harga-fetch.js` | `HF.hargaFetch.rencana/urls/parse/susun/saring/padatkan` |
| Harga otomatis: pengambilan, jadwal 3 jam, saat dibuka, padatkan mingguan, menu | `src/gas/Harga.js` | `hargaOtomatis`, `apiHargaSegarkan`, `hargaPadatkan`, `hargaNyalakan`, `hargaMatikan`, `hargaSekarang`; izin `script.external_request` |
| Cadangan Sheet mingguan (jadwal, salinan, folder, simpan 8) | `src/gas/Cadangan.js` | `cadanganNyalakan`, `cadanganMatikan`, `cadanganSekarang`, `cadanganMingguan`, `Cadangan_buat_` |
| Foto bukti: unggah ke Drive (izin `drive.file`) | `src/gas/Bukti.js` | `apiBuktiUnggah` |
| Aset buatan sendiri | `src/gas/Master.js` | `apiAsetTambah` |
| Setup: splash, langkah 1 Akun, 2 Anggota, 3 Lokasi, 4 Import (tahap 1; tombol unduh/pilih file mati sampai Tahap 8) | `src/web/screens/setup.js` | `HF.setup.mount`, `HF.setup.splash` |
| Form bersama tambah/ubah anggota dan lokasi (hfForm) | `src/web/screens/setup-form.js` | `HF.setupForm.render` |
| Tambah/ubah/hapus-lunak anggota dan lokasi, penanda Setup selesai | `src/gas/Master.js` | `apiAnggotaTambah/Ubah/Hapus`, `apiLokasiTambah/Ubah/Hapus`, `apiSetupSelesai` |
| Ikon | `src/web/js/icons.js` | `HF.icon(nama)` |
| Gaya shell | `src/web/css/shell.css` | tipis; gaya komponen **hanya** di `docs/design/` |
| Token dan komponen `.hf-*` | `docs/design/tokens.css`, `docs/design/bundle.css` | disalin ke `dist` oleh build |
| Uji komponen | `src/web/components.html`, `src/web/js/components.js` | `?page=components` |
| Perbandingan piksel board vs aplikasi | `tools/pixel/run.mjs`, `scenarios.mjs`, `diff.py` | `npm run pixel`; runtime board di `reference/mockups/runtime/` |
| Build | `tools/build.mjs` | daftar JS per halaman ada di komentar `<!-- @js:... -->` di `src/web/index.html` |
| Board PC dan tablet (bukan aplikasi) | `tools/papan-lebar/`: `buat.py` (tulis 154 board), `ukur.mjs` (ukur tinggi isi di browser, hasilnya dipakai `buat.py`), `cek.py` (periksa tautan, kelas, sisa ukuran HP), `kanvas.py` (posisi di kanvas), `inti.py` + satu berkas per layar, `isian.py` (formulir di atas kertas: struk, kertas jepit, label; tirai; "Buang isian ini?"), `catat_struk.py` (isi struk Catat), `jendela.js` (batas jendela yang terlihat untuk dialog, tinggi struk) | board `WD-*`/`WT-*` dihasilkan dari board HP; ubah board HP atau generatornya, jangan hasilnya. CSS: `docs/design/lebar.css`, dan `docs/design/lebar-isian.css` untuk board yang punya formulir |
| Batang gulir mengambang (aplikasi dan board) | `src/web/js/gulir.js`, kelas `.hf-gulir*` di blok GERAK `docs/design/bundle.css`; ikut ditanam ke board oleh `tools/gerak_papan.py` | berjalan sendiri; hanya aktif bila batang gulir bawaan peramban memakan lebar. Layar tidak perlu memanggil apa pun |
| Gaya nilai dolar (aplikasi dan board) | blok DOLAR di `docs/design/bundle.css`; `tools/gerak_papan.py` menyalinnya ke runtime board | kelas `.hf-figs-b`, `.hf-setara`, `.rw-isi` |
| Gerak (aplikasi dan board) | token `--gerak-*` di `docs/design/tokens.css`, blok GERAK di `docs/design/bundle.css`, `src/web/js/gerak.js`; `tools/gerak_papan.py` menyalin ketiganya ke board | berjalan sendiri dengan mengamati halaman: lembar, toast, dan menu yang dibuang bergerak keluar; kartu berubah tinggi; baris baru muncul berurutan; kotak segmented control bergeser; arah pindah halaman di `<html data-arah>`. Layar tidak perlu memanggilnya. Aturan: design-system.md "Gerak" |

## 3. Satu jalur antar-bagian

- **Server ↔ layar**: hanya lewat fungsi `api*` di `Repo.js`. `apiState()` mengirim seluruh data; layar menghitung dengan engine yang sama (engine diinline ke `Index.html`). Penulisan selalu lewat `api*`, yang memvalidasi ulang.
- **Antar-engine**: lewat `HF.<nama>`. Jangan `require` silang di luar pola yang sudah ada.
- **Layar → data**: layar tidak menghitung sendiri. Saldo, nilai, zakat, piutang datang dari `HF.ledger`, `HF.valuation`, `HF.zakat`, `HF.piutang`.
- **Gaya**: layar tidak punya CSS sendiri. Butuh gaya baru = tambah komponen ke Design System dulu.

## 4. Rencana struktur untuk Tahap 4 (belum ada)

`app.js` hanya rute, boot, dan shell. Jangan menumpuk layar di sana. Aturan:

- `src/web/screens/setup.js` (sudah ada), `beranda.js`, dst.: **satu berkas per layar**. Berkas lewat sekitar 400 baris atau mencampur dua urusan = dipecah dulu.
- `app.js` tetap hanya rute dan shell.
- Tiap berkas baru ditambahkan ke daftar `<!-- @js:... -->` di `src/web/index.html`, kalau tidak, tidak ikut `dist/` dan layar kosong tanpa galat.
- Endpoint baru Tahap 4 (tambah anggota, tambah lokasi, simpan setelan) masuk `Repo.js` atau berkas `src/gas/` baru bila `Repo.js` mendekati 400 baris (sekarang 154).
- Setelah Tahap 4 jadi, perbarui tabel §2 di commit yang sama.

## 5. Area sensitif (wajib rencana dan persetujuan Ticon sebelum mengubah)

1. **`ledger.js`**: semua angka lain bergantung padanya.
2. **`zakat.js`**: aturan agama dan uang orang; salah hitung tidak kelihatan.
3. **`queue.js` + `apiTransaksiTambah`**: salah sedikit = transaksi dobel atau hilang.
4. **`schema.js` dan `Setup.js`**: mengubah kolom pada Sheet yang sudah dipakai keluarga bisa merusak data mereka. Perubahan kolom butuh `versi_skema` naik dan jalur migrasi.
5. **`Repo.js` penulisan**: kunci dokumen, idempoten, hapus-lunak.

## 6. Kesehatan berkas (cek tiap akhir tahap, 2 menit)

```bash
find src tools tests -name '*.js' -o -name '*.mjs' | xargs wc -l | sort -rn | head
git log --since="30 days ago" --name-only --pretty=format: | grep '^src/' | sort | uniq -c | sort -rn | head
```
Satu berkas jauh di atas 400 baris atau mendominasi perubahan = jadwalkan dipecah di tugas berikutnya.
