# REGRESSION — yang tidak boleh rusak

Jalankan daftar ini **sebelum bilang "selesai"** pada tahap apa pun. Satu cek gagal = belum selesai. Tunjukkan hasilnya ke Ticon, jangan hanya menulis "sudah dicek".

Aturan main:
- Klaim "beres" harus punya bukti: keluaran `npm test`, angka hasil ukur, atau diff.
- Yang tidak bisa dicek otomatis (klik di HP, tampilan di Google sungguhan) ditulis **"BELUM TERVERIFIKASI, minta Ticon cek"**. Jangan pasang perbaikan buta lalu bilang beres.
- Probe sementara (console.log, alert) boleh dipasang untuk uji, lalu dihapus. Pastikan bersih: `grep -rn "console.log\|debugger" src/`.

## 1. Selalu dijalankan (otomatis)

```bash
npm test
```
Harus: semua lulus, jumlahnya tidak berkurang dari sebelumnya (sekarang 44). Jumlah uji turun = ada uji yang dihapus, tanyakan kenapa.

```bash
npm run build
```
Harus: berhasil dan `dist/` berisi `Index.html`, `Components.html`, `Code.js`, `Repo.js`, `Setup.js`, `appsscript.json`, dan `engine_*.js`.

## 2. Hitungan inti (dijaga uji di `tests/`)

Perubahan di `src/engine/` wajib menambah atau memperbarui uji, bukan hanya lolos uji lama.

- [ ] **Saldo** per anggota × aset × lokasi benar untuk Beli, Jual, Masuk, Keluar, Pindah, Saldo awal. Jual melebihi saldo ditolak. Uji: `tests/ledger.test.js`.
- [ ] **Hapus = status "dihapus"**, baris tidak hilang, tidak ikut dihitung. Uji: "baris dihapus diabaikan".
- [ ] **Zakat hanya emas dan perak**: nisab 85 g / 595 g, haul 354 hari, tarif 2,5%, per anggota per logam. USDT dan saham tidak dihitung. Emas yang dipinjamkan tidak dihitung. Uji: 8 uji zakat di `tests/engine.test.js`.
- [ ] **Kurs dibekukan** per transaksi; manual menang atas otomatis. Uji: "kurs: hari ini live…".
- [ ] **Piutang tidak mengurangi total harta**; cicilan paling lama dilunasi dulu; "terlambat" dihitung, tidak disimpan. Uji: 4 uji piutang.
- [ ] **Antrean offline tidak menggandakan transaksi**: `trx_id` sama dikirim dua kali = satu baris. Uji: "antrean offline…" dan "apiTransaksiTambah: idempoten…".

## 3. Lapisan Google Sheet

Diuji dengan Sheet tiruan di `tests/gas.test.js`. Sheet tiruan **meniru batas grid Google (1000 baris × 26 kolom)**. Jangan longgarkan batas itu.

- [ ] Siapkan sheet membuat 11 tab, dua kali jalan tidak menggandakan apa pun (Pengaturan 7 baris sejak 24 Nov 2026, Aset tetap).
- [ ] Header salah = menolak baca dan tulis (data tidak rusak diam-diam).
- [ ] Setiap tulis di luar grid didahului `Repo_ensureGrid_`.
- [ ] Penulisan lewat `api*` di server, yang memvalidasi ulang.

**Terverifikasi di Google sungguhan pada 24 Nov 2026** (Sheet uji milik Ticon): Siapkan sheet menghasilkan 11 tab urut benar, Aset 13 baris, Pengaturan 8 baris, Transaksi 28 kolom; dijalankan dua kali tidak dobel; "Header Hartafolio" terlindungi di tab Transaksi.

**Masih BELUM TERVERIFIKASI di Google:** `doGet`, `apiState`, `apiTransaksiTambah`, `apiTransaksiUbah`, menu Periksa struktur, penguncian di tab selain Transaksi. Ulangi cek di atas setiap kali `Setup.js`, `Repo.js`, atau `schema.js` berubah.

## 4. Layar harus identik dengan mockup

Aturan Ticon: tidak ada beda kecil. Tiap layar yang selesai:

- [ ] **`npm run pixel` lulus untuk semua skenario** (perbandingan piksel penuh board vs aplikasi, 390×844 @1x). Terukur 24 Nov 2026: 17 state Setup dan Simpan ke Sheet, 0 piksel beda (2 dengan penyimpangan tercatat: tombol Import dimatikan). Layar atau state baru tanpa skenario = belum selesai.
- [ ] Buka board mockupnya di artifact (nama board ada di `docs/MOCKUPS.md`), **termasuk state kosong, error, menu terbuka, toast, sheet**.
- [ ] **Teks disalin dari mockup, bukan diketik ulang** (satu contoh nyata di proyek lain: panjang sandi diketik 8, mockup menulis 12). Bandingkan tiap kalimat.
- [ ] **Ukur, bukan lihat**: buka layar di `npm run dev`, baca nilai nyata dari halaman (ukuran, jarak, warna, radius, font) dan cocokkan dengan nilai di mockup. Jangan menilai dari tangkapan layar. Cantumkan angkanya di laporan: berapa elemen diukur, berapa yang beda.
- [ ] **Elemen yang digambar mockup sebagai garis harus berupa elemen**, bukan `border-top` (border tidak punya kotak, tidak bisa diukur).
- [ ] **Ikon berupa `<svg>` nyata**, bukan CSS mask.
- [ ] **Tidak ada gaya inline per layar**. Komponen baru masuk `docs/design/design-system.md` dan `docs/design/bundle.css`.
- [ ] Angka gaya Indonesia: "Rp 174,2 jt", "Rp 2.380.000", koma desimal, minus asli "−". Kategori: Emas, Perak, Crypto, Saham, Mata uang. Tanpa emoji dan tanda seru.
- [ ] Mockup dan dokumen teks bentrok = ikuti mockup, lalu **laporkan** ke Ticon. Keadaan yang tidak digambar mockup = **tanya, jangan menebak**.
- [ ] Layar punya banyak jalan masuk (mis. Harga aset dibuka dari Alat, Aset, Beranda, dan Zakat): sebut tiap jalan masuk di laporan, tandai yang belum dicoba "BELUM TERVERIFIKASI".

Yang tidak bisa saya cek sendiri di Google Apps Script: tampilan di HP sungguhan dan di dalam sandbox HtmlService. Tandai "BELUM TERVERIFIKASI".

## 4b. Setup (Tahap 4), tiap perubahan di `setup*.js`, `Master.js`, atau `api.js`
Dijalankan di `npm run dev` (ukuran 390×844) dan dibandingkan dengan `reference/mockups/png/01-Setup-*.png`:
- [ ] Langkah 1, 2 (kosong dan 3 anggota), 3 (kosong dan 4 lokasi) sama dengan mockup. Terukur 24 Nov 2026: posisi dan tinggi tiap elemen sama sampai piksel (bar, kartu, daftar, garis pemisah, chip, tombol, footer).
- [ ] Form (tambah anggota, hubungan terbuka, ubah lokasi, jenis terbuka): sheet, kolom, daftar pilihan, tombol sama dengan mockup **setelah animasi selesai** (`document.getAnimations().forEach(a => a.finish())`; tanpa itu angka meleset 24px karena animasi masuk).
- [ ] **Kecepatan:** dengan `HF.api.call` ditunda 4 detik, simpan anggota, tambah cepat lokasi, dan "Lewati, mulai dari nol" mengubah tampilan dalam <100 ms; kegagalan server membatalkan perubahan dan memunculkan kartu notice sesuai board 18.a sampai 18.e (`19-Simpan*`): baris "Menyimpan…" dengan ikon putar dan tombol ubah redup; form dibuka lagi dengan notice, isian tetap, tombol "Coba lagi"; nama ganda "Nama sudah dipakai"; Tambah cepat gagal dan Lewati gagal (kembali ke langkah 4). Terukur 24 Nov 2026: 41 sampai 62 ms.
- [ ] Memilih hubungan/jenis tidak menggambar ulang sheet (nama yang diketik tidak hilang).
- [ ] Nama ganda ditolak server; Pengelola tetap "Diri sendiri" dan tidak bisa dihapus; hapus = aktif "tidak"; muat ulang tetap melanjutkan dari langkah terakhir.
- [ ] Langkah 4 (tahap Pilih file): kartu dua langkah, pemisah, footer, 3 tanda di bar sama dengan `01-Setup-4a-Belum-Pilih.png`; "Lewati, mulai dari nol" mengisi `setup_selesai` dan membuka shell.
- [ ] Uji server: `tests/gas.test.js` (anggota, lokasi, hapus, Setup selesai).

Belum terukur: tahap Periksa/Lengkapi/Simpan Import (belum dibangun) dan mode gelap (alat baru memotret mode terang).

## 4c. Beranda (Tahap 4A)
- [ ] `npm run pixel`: Main, 2a, 2b, 2c, 2d, 2k, 2l, 2m, 2n = 0 piksel beda (terukur 25 Nov 2026).
- [ ] `npm test`: `tests/beranda.test.js` (urutan terbesar, Sisanya, sorotan, kosong tanpa transaksi).
- [ ] **Animasi** sama dengan board: 4 skenario `frames` (`Main@sorot-baris`, `@tampilan-aset`, `@pilih-anggota`, `@buka-menu`; 17 frame) = 0 piksel beda. Terbukti alat mendeteksi: kode lama yang menggambar ulang kartu gagal di 80 ms (donut).
- [ ] Menyorot baris hanya mengubah gaya lingkaran (transisi); mengganti tampilan memutar ulang sapuan donut dan baris naik; membuka menu tidak menyentuh yang lain. Hitung naik di total tidak mengulang.
- [ ] Tanpa `?demo` dan tanpa transaksi = Beranda kosong; dengan `?demo` = data contoh. Data contoh tidak pernah menulis ke Sheet.
- [ ] Tanpa `?demo` dan dengan transaksi = Beranda dari data nyata (`HF.beranda.fromState`): total sama dengan jumlah aset x harga yang diisi, aset tanpa harga muncul di lonceng, banner zakat dan piutang dari data. Setelah Setup gagal simpan lalu dibuka lagi, Beranda yang telat tiba tidak boleh menimpa Setup (skenario piksel `19-Simpan-2d-Gagal-Lewati`). Tab Harga kosong = harga Beli terakhir jadi perkiraan (bukan Rp 0). Skenario piksel `Main-2u/2v/2w` (data nyata) harus 0 beda.
- [ ] **Tahap B** `npm run pixel`: Main-2e, 2f, 2g, 2h, 2i, 2j, 2o, 2p, 2q, 2r + animasi `Main@buka-lonceng` = 0 piksel beda (terukur 25 Nov 2026). Seluruh suite: 57 perbandingan, 0 gagal.
- [ ] **Grafik kartu total** (22 Des 2026) `npm run pixel`: Main-2x, 2y, 2z, `Main@ketuk-juni`, `@ketuk-oktober`, `@geser-jari`, `@bawah` = 0 piksel beda. Titik besar menelusuri garis, tidak melompat; total besar di kiri tidak berubah; label emas membuka Laporan, baris piutang membuka Piutang, tombol kembali menuju Beranda.
- [ ] Lebar 360 px: angka total tetap satu baris.
- [ ] Banner: zakat menang atas piutang; piutang yang kalah tetap ada di lonceng. Angka lonceng merah (`is-loss`) bila zakat atau piutang terlambat.

## 4d. Catat (Tahap 5 A sampai C), tiap perubahan di `catat*.js`, `morph.js`, `catat-save.js`, `catat-demo.js`
- [ ] `npm run pixel`: semua skenario `04-Catat*` (19 board, 28 gulir, 22 interaksi, 5 animasi) = 0 piksel beda. Deviasi sah: tombol Pajak, catatan dimatikan (`DEV_FOTO`), board 2n memakai `patch` 44 ke 40 px.
- [ ] `npm test`: `tests/catat.test.js` (total sama dengan board, saldo kurang, bayar tidak cukup, kalender, data nyata, baris lolos `ledger.validate`, bayar lokasi lain diblokir, data contoh tidak pernah memanggil server).
- [ ] Rupiah (AS-IDR) sebagai kas: ada di Saldo awal, Masuk, Keluar, Pindah dan sebagai alat bayar; tidak ada di pilihan Beli/Jual (uji "Rupiah sebagai kas").
- [ ] Data contoh (`?demo`) tidak pernah ke Sheet. Data nyata: baris masuk antrean (`hf-queue`) lalu `apiTransaksiTambah`; `trx_id` tetap.
- [ ] Foto: skenario 2t, 2u, 2v = 0 piksel beda; `apiBuktiUnggah` diuji (folder sekali, tautan di `bukti`). Izin tetap `drive.file`, jangan melebar ke `drive`.
- [ ] Pembaruan layar di tempat (`HF.morph`): mengetik tidak menghilangkan fokus; animasi lembar hanya memutar saat lembar baru muncul.

## 5. Data dan aturan produk

- [ ] Tidak ada hapus fisik data, tidak ada purge otomatis.
- [ ] Tidak ada fitur di luar mockup. Piutang hanya ke orang luar.
- [ ] Transaksi tetap satu-satunya sumber kebenaran. Saldo, nilai, snapshot, zakat dihitung engine, tidak disimpan sebagai angka mandiri.
- [ ] Hanya Pengelola yang login.

## Catatan jebakan
Daftar jebakan lengkap ada di `CLAUDE.md` bagian "Jebakan". Tambahkan di sana tiap kali menemukan yang baru.

## Riwayat (putaran D)
- [ ] `npm run pixel`: 13 state Riwayat (05-Riwayat dan 2a sampai 2l) dan 4 skenario animasi (`05-Riwayat@...`) lulus, tanpa deviasi (Ubah aktif sejak putaran E).
- [ ] Tanpa `?demo`: Riwayat dari data nyata (`HF.riwayat.fromState`): terbaru di atas, Pindah lokasi dan Pindah anggota dibedakan, transaksi berstatus "dihapus" tidak tampil di daftar tetapi dihitung di "Terhapus (n)".
- [ ] Dengan `?demo=...`: data contoh, tidak pernah menulis ke Sheet. Hapus dan Pulihkan hanya di layar; Ubah membuka layar contoh.
- [ ] Filter Anggota, Jenis (termasuk Pindah = kedua jenis, Piutang = tiga jenis), Bulan, dan kotak cari; kosong dan "tidak ada yang cocok" tampil benar.
- [ ] Toast setelah Catat menyimpan tampil di Riwayat bila tab Riwayat yang dibuka lagi. BELUM TERVERIFIKASI di Google sungguhan.

## Ubah, Hapus, Pulihkan (putaran E)
- [ ] `npm test`: `tests/koreksi.test.js` (aturan di `HF.ledger.terapkan`), tes `gas.test.js` (koreksi lewat Repo.js), tes Ubah di `catat.test.js` (baris kembali sama), `riwayat.test.js` (bendera `edit`).
- [ ] `npm run pixel`: `04-Catat-2l-Ubah` (tiga posisi gulir) 0 piksel beda.
- [ ] Aturan: Hapus atau Ubah ditolak dengan "saldo tidak cukup untuk transaksi sesudahnya" bila ada penjualan, keluar, atau pindah sesudahnya yang jadi minus (urutan tanggal dan jam, bukan saldo akhir). Pulihkan juga dicek. Data lama yang sudah minus tidak menghalangi perubahan lain.
- [ ] Jenis, id, dan status tidak berubah lewat Ubah; nomor referensi diganti tetapi tautan foto tetap; Zakat, Pinjamkan, Cicilan, Pelunasan terkunci; Saldo awal hanya bisa dihapus (Ubah dimatikan).
- [ ] Uji dev (`rep8`): Hapus Beli yang dijual lagi ditolak, Hapus Jual lalu Pulihkan berfungsi, Ubah jumlah ke bawah batas ditolak di form, ke atas tersimpan dan Riwayat ikut berubah.
- [ ] BELUM TERVERIFIKASI di Google sungguhan: `apiTransaksiUbah`, `apiTransaksiHapus`, `apiTransaksiPulihkan` (diuji dengan Sheet tiruan).

## Cadangan mingguan
- [ ] `npm test`: tes cadangan di `gas.test.js` (satu jadwal Minggu 03.00, simpan 8, yang lama ke sampah, galat pindah/buang dicatat, galat salin dicatat sebagai "GAGAL").
- [ ] BELUM TERVERIFIKASI di Google: menu Nyalakan membuat jadwal; salinan muncul di folder "Hartafolio Cadangan"; Minggu berikutnya salinan baru muncul; salinan ke-9 membuang yang tertua.
- [ ] Beranda nyata: tidak ada grafik, "dari Okt", atau kartu Harga (Main-2u, 2v, 2w lulus piksel tanpa parameter khusus).
- [ ] Biaya Pindah satu baris: `koreksi.test.js` (saldo, hapus/pulihkan/ubah, gabung data lama), `gas.test.js` (rapikanBiayaPindah), piksel Pindah (2c, 2e, 2f) dan Riwayat detail Pindah lulus.

## Menu bawah
- [ ] Tombol tengah: ikon papan jepit dan pena (`clipboard-pen`), label "Catat" segaris dengan label tab lain; mengetuk ikon maupun label membuka Catat. Toast di Beranda, Aset, Riwayat, Alat berjarak 16 px dari lingkaran.
- [ ] Selama layar berganti (animasi masuk 0,24 detik) lingkaran Catat tetap utuh di atas isi layar. Uji: `aset.test.js` "menu bawah di atas isi layar".

## Aset (tab)
- [ ] Rincian aset mengikuti saringan: saring ke Azlan lalu buka BTC, nilainya sama dengan jumlah baris BTC di daftar, ada "Milik Azlan | Semua anggota", dan "n% dari seluruh BTC". Pindah ke Semua anggota menampilkan semua pemilik; membuka aset lain kembali ke bagian yang disaring. Tanpa saringan, atau bila hanya satu orang yang punya aset itu, pilihan itu tidak ada.
- [ ] `npm run pixel`: `Aset`, `Aset-*`, `Aset@*` (board 03.a sampai 03.h) lulus, termasuk bingkai animasi buka rincian, menu Lokasi, dan lembar pilih saldo.
- [ ] `npm test` (`aset.test.js`): demo = board (11 posisi, Rp 1,02 M, urutan kelas), filter, data nyata (saldo x harga, satuan, tanpa harga), rincian per pemilik.
- [ ] Mengetuk baris membuka lembar rincian: jumlah sekeluarga (bukan hasil saringan), satu kartu per pemilik urut bagian terbesar, "< 1%" bila di bawah satu persen, lokasi beserta jumlahnya bila lebih dari satu. "Atur di Harga aset" membuka lembar Ubah aset itu; tautan kembalinya "Aset". Uji: `aset.test.js` "rincian satu aset".
- [ ] Semua jenis di skema (termasuk Reksa dana, Properti, Lainnya) tampil di Aset dan masuk totalnya. Uji: `aset.test.js` "semua jenis di skema".
- [ ] Tanpa `?demo`: total Aset = total Beranda untuk aset yang punya harga.
- [ ] Aset yang dimiliki tetapi belum punya harga tetap tampil dengan "Perlu diisi", tidak masuk total, dan pemberitahuan emas menuju Harga aset; kelompok yang isinya hanya itu menulis "—" dan "belum dihitung". Titik merah di tombol Harga tetap ada. Uji: `aset.test.js` "dimiliki tetapi tanpa harga".
- [ ] Baris "n aset belum punya saldo" di bawah daftar menyebut aset aktif bersaldo nol, jenis yang belum tampil lebih dulu; hilang saat difilter dan saat tab kosong. Uji: `aset.test.js` "aset di daftar tanpa saldo".
- [ ] Mengetuk baris itu membuka lembar pilihan (03.g), bukan Harga aset; memilih aset membuka Catat saldo awal dengan aset itu terpilih; bila hanya satu aset, langsung ke Catat. Uji: `aset.test.js` "kartu belum punya saldo", piksel `Aset-Pilih-Saldo` dan `Aset@buka-pilih-saldo`.
- [ ] Toast "tersimpan" setelah Catat dari tab Aset tampil di Aset. BELUM TERVERIFIKASI di Google sungguhan.


## Harga aset (gabungan Kelola aset dan Harga terkini)
- [ ] `npm run pixel`: `Harga-Aset*` (board 04.a sampai 04.r, lembar lain, dan animasi) lulus.
- [ ] `npm test`: `tests/harga-aset.test.js` (urutan kelompok, isi baris, harga lama dengan tanggal, chip "Lainnya", ringkas untuk tab Aset).
- [ ] Tidak ada aset yang hilang dari daftar: jumlah baris di Semua aset = semua aset aktif; aset manual, terkunci, dan Rupiah ikut tampil; "Belum punya harga" paling atas; "Aset tersembunyi" paling bawah.
- [ ] Aset manual tidak punya garis tren dan bertanda pensil dengan tanggalnya; aset otomatis tanpa harga kemarin tidak menulis perubahan palsu.
- [ ] Bagian "Jenis aset" di lembar Ubah menulis catatan zakat hanya setelah jenis diganti, dua arah. Uji: `kelola.test.js` "Ubah token crypto".
- [ ] Alamat lama `#/kelola` tetap membuka Harga aset.
- [ ] Tanpa `?demo`: Ubah ke Manual lalu Simpan menaruh baris Harga berstatus manual dan mengunci aset; Ubah kembali ke Otomatis mematikan kunci.
- [ ] Aset yang dimiliki tidak bisa dihapus atau disembunyikan; yang terjual habis hanya bisa disembunyikan; yang tidak punya riwayat bisa dihapus. Hapus tidak menghilangkan baris di Sheet.
- [ ] Tampilkan lagi memunculkan aset di daftar, Catat, dan Aset. Tambah dari katalog dua kali ditolak; menambah ulang aset yang dihapus tidak membuat baris ganda.
- [ ] Kode sama dari sumber berbeda (token SLV dan ETF SLV): keduanya bisa ditambah, yang baru berkode "SLV (Perak)", juga saat yang lama tersembunyi; sumber yang sama tetap ditolak. Uji: `gas.test.js` "Kode sama dari sumber berbeda", `catat.test.js` "chip Perak".
- [ ] Tiga baris (kode, nama lengkap, jenis dan sumber harga) sama di Catat dan lembar Tambah aset; pill "Tersembunyi" pada aset yang disembunyikan; Ubah menampilkan nama lengkap; mengganti nama tidak menghapus nama lengkap. Uji: `tests/aset-info.test.js`, `kelola.test.js` "namaPatch"; piksel 04-Catat-3i, 14-Aset-2y.
- [ ] ETF emas/perak fisik (22 kode di `HF.catalog.ETF`, bursa AS per lembar dan BEI per lot) masuk Emas/Perak dengan gram; dana tambang, opsi, dan campuran tetap Saham. Uji: `kelola.test.js` "Semua ETF emas/perak fisik", `engine.test.js` "ETF emas BEI per lot".
- [ ] Cache pencarian saham menyimpan data mentah Yahoo, bukan baris jadi: sesudah rilis, pencarian lama tidak menampilkan format lama. Uji: `gas.test.js` "simpanan versi lama tidak dipakai".
- [ ] Catat › Tambah aset: baris yang hanya ada di daftar tetap (mis. ketik "xmes" tanpa jawaban Yahoo) bisa dipilih.
- [ ] Penolakan server mengembalikan daftar ke keadaan sebelumnya dengan pesan.
- [ ] BELUM TERVERIFIKASI di Google sungguhan: semua tulis ke Sheet dari layar ini.

## Harga otomatis
- [ ] `npm test`: `tests/harga-fetch.test.js` dan kasus harga di `tests/gas.test.js` lulus.
- [ ] Aset manual atau `kunci_manual` tidak pernah ditimpa pengambilan otomatis; yang gagal berstatus `gagal` dan harga terakhir yang baik tetap dipakai.
- [ ] BELUM TERVERIFIKASI di Google sungguhan: izin `script.external_request`, menu Nyalakan harga otomatis, jadwal 3 jam, pengambilan saat dibuka, padatkan mingguan, tiap sumber (CoinGecko dan cadangan llama, gold-api, Yahoo, open.er-api).
- [ ] Dolar AS manual mengubah kurs di Beranda dan Aset; terkunci manual = USDIDR tidak ditulis. Kurs Ubah transaksi: ganti kurs = kurs_waktu baru, tidak disentuh = lama.
- [ ] Tab Harga: gagal tidak ditulis, harga sama sehari tidak ditulis ulang, padatkan menyisakan satu baris per aset per hari (manual utuh).

## Tambah aset: populer, pencarian, jenis token
- [ ] `npm test`: `tests/kelola.test.js` (picker, Ubah jenis), `tests/gas.test.js` (tambah dari pencarian, mata uang, cari saham, ubah jenis), `tests/engine.test.js` (zakat menurut jenis_berlaku), migrasi v1 ke v3 lulus.
- [ ] Daftar populer: Semua, Crypto, Saham, Emas, Perak, Mata uang; yang sudah ada di daftar tidak tampil; crypto berurut nilai pasar bila CoinGecko terjangkau.
- [ ] Tambah dari hasil pencarian menunggu server (cek harga); harga tidak bisa diambil = ditolak dengan pesan, tidak ada baris baru. Aset yang dihapus dihidupkan lagi, bukan ganda.
- [ ] Ubah token: Jenis aset (Crypto, Emas, Perak), setara gram wajib untuk Emas dan Perak; zakat yang sudah dibayar tidak berubah.
- [ ] Pencarian: hasil crypto tampil tanpa menunggu pencarian saham dari server; selama belum ada hasil tampil "Mencari di sumber harga..." (board 04.w).
- [ ] Saldo awal: keterangan harga beli rata-rata menyebut akibat mengosongkan; kosong = tidak ada untung-rugi untuk bagian itu, nilai tetap dari harga hari ini.
- [ ] BELUM TERVERIFIKASI di Google sungguhan: pencarian CoinGecko dari halaman Apps Script (CORS), pencarian Yahoo di server, migrasi kolom Aset di Sheet nyata (jalankan Hartafolio > Siapkan sheet, atau cukup buka aplikasi: kolom kanan dilengkapi otomatis saat dibaca).

## Alat, garis tren, dan Segarkan
- [ ] `npm test`: `tests/harga-terkini.test.js` (perubahan 24 jam, garis tren, jam pembaruan, harga dianggap lama sesudah 4 jam, Alat), `tests/gas.test.js` (`apiHargaSeri`, jeda Segarkan 2 menit dan 30 menit).
- [ ] Pixel: `09-Lainnya` (board 07.a) lulus. Membuka Harga aset dari tab Alat tidak menampilkan splash.
- [ ] Alat: satu baris "Harga aset" (tidak ada lagi kelompok Pasar), lencana "n perlu diisi" hanya bila ada aset dimiliki tanpa harga.
- [ ] BELUM TERVERIFIKASI di Google sungguhan: `apiHargaSeri` pada Sheet nyata, garis tren dan persen 24 jam dari data nyata, tombol Segarkan (jeda 2 menit, CoinGecko), status "Harga otomatis diperbarui" dan pemberitahuan harga lama, jumlah di Alat.
- [ ] Pixel Anggota dan Lokasi: `12-Anggota`, `2a` sampai `2e`, `13-Lokasi`, `2a` sampai `2e` dan animasi `12-Anggota@*`, `13-Lokasi@*` lulus. Tambah, ubah, dan hapus (ditolak dan konfirmasi) diuji di dev; di Google Sheet BELUM TERVERIFIKASI sampai Ticon mencoba.
- [ ] Tombol kembali layar tumpuk menuju layar asal: Harga aset kembali ke Beranda, Alat, Aset, atau Zakat sesuai pembukanya, dan mundur tidak menambah riwayat peramban.
- [ ] Pixel Nishob dan lembar Alat: `16-Nishob`, `2a` sampai `2d`, `09-Lainnya`, `2a`, `2c`, `2d` dan animasi `16-Nishob@*`, `09-Lainnya@*` lulus. Nishob disimpan lalu Alat menampilkan angka baru (diuji di dev); di Google Sheet BELUM TERVERIFIKASI sampai Ticon mencoba.


## Zakat mal
- [ ] `npm run pixel` untuk `08-Zakat*` (20 board) dan `zakatFrames` (5 animasi lembar) = lulus. Deviasi: tidak ada; lihat PATCH_NISHOB (beda antar-board, bukan beda aplikasi).
- [ ] `npm test`: `tests/zakat-view.test.js` (Rp 712.980, bayar dari luar, dari aset, kosong, pengingat) dan uji gas "zakat: bayar dari aset" (tidak dobel saat dikirim ulang, urungkan menandai dihapus).
- [ ] Dev: Alat › Zakat mal › Catat pembayaran › Simpan: kartu atas jadi "Rp 0 · Terakhir dibayar"; Urungkan mengembalikan "Jatuh tempo hari ini". Alat › Pengingat zakat membuka lembar Pengingat.

## Piutang
- [ ] `npm run pixel` untuk `18-Piutang*` (14 board) dan `piutangFrames` (6 animasi) = lulus.
- [ ] `npm test`: `tests/piutang-view.test.js` (catat, terima sampai lunas, ubah rencana, kalender) dan uji gas "piutang" (tidak dobel saat dikirim ulang).
- [ ] Dev: Alat › Piutang › Catat › simpan; detail › Catat cicilan diterima; Ubah rencana › Sekali bayar: jadwal menyimpan baris "Diterima" lama.

## Laporan
- [ ] `npm run pixel` untuk `07-Laporan*` (11 board), `laporanPilih` (8 keadaan pilihan, termasuk Riwayat bulanan satu anggota dan USD), dan `laporanFrames` (6 animasi) = lulus.
- [ ] Pilih satu anggota atau USD: ketiga kartu ikut berubah, juga Riwayat bulanan dan bulan berjalan; bulan dari file import menulis "—". Bulanan | Triwulan hanya mengubah kartu diagram.
- [ ] `npm test`: `tests/laporan.test.js` (nilai bulanan sekali, transaksi bulan berikutnya tidak ikut, batang dan judul, bulan import, Riwayat bulanan per anggota dan USD, jumlah batang).
- [ ] Nilai bulanan tidak pernah ditulis dua kali untuk bulan yang sama (`Snapshot_catat_` membaca ulang di dalam kunci).

## Import / Export
- [ ] `npm run pixel` untuk `10-Import*` (19 board: tahap 1 sampai 3, export, galat file 4g/4h/4i) = lulus.
- [ ] `npm test`: `tests/impor.test.js` (aturan Periksa, angka seri Excel, Simpan bertanda batch, Urungkan, export Data lengkap bisa di-import lagi).
- [ ] Dev: Import file .xlsx (mis. dibuat openpyxl) › Periksa › Lengkapi aset › Simpan › Urungkan: transaksi berstatus dihapus, nilai bulanan hilang.

## Google Sheet
- [ ] `npm run pixel` untuk `17-Google-Sheet*` (8 board) dan `gsheetFrames` (2 animasi) = 0 px.
- [ ] Data nyata: nama Sheet dan "Buka di Google Sheet" dari `apiSheetInfo`; baris Ganti sheet dan Keluar tidak tampil (lihat CHANGELOG).

## Saldo awal dan layar bersama #app (uji Google 30 Nov 2026)
- [ ] Aset › "Catat saldo awal" dan "Catat aset pertama" membuka Catat dalam mode **Saldo awal** (rute `#/saldo-awal`), bukan Beli.
- [ ] Catat Beli/Masuk › tautan "Punya aset lama… Catat saldo awal." mengganti form ke Saldo awal.
- [ ] Harga aset › tambah aset › "Catat saldo awal": Saldo awal terbuka dengan aset itu terpilih, dan **tetap terbuka lewat 6 detik** (timer toast layar lama tidak boleh menggambar ulang; `HF.listen.own/mine`).
- [ ] Saldo awal › "Simpan & tambah aset lain": tersimpan, daftar "Sudah dicatat · N aset" bertambah, form kosong; "Simpan & selesai" dengan form kosong = tutup.
- [ ] Toast sesudah Saldo awal: "Saldo awal <aset> tersimpan".
- [ ] Layar baru yang memakai timer atau jawaban server untuk menggambar ulang wajib memakai `HF.listen.own(el)` saat dipasang dan `HF.listen.mine(el, tok)` sebelum menggambar.
- [ ] Zakat: sesudah Catat pembayaran, layar tetap di anggota yang membayar. Zakat dari aset mencatat gram bulat (2,5 g, bukan 2,49999993 g).
- [ ] Piutang Rupiah: jumlah bertitik ribuan; tidak ada teks "× Rp 1" atau "dinilai Rp 1".

## Pembaruan salinan keluarga (1 Des 2026)
- [ ] `npm run build` menulis `dist-inti/Versi.js` dan `dist-salinan/Salinan.js` (jumlah penerus = jumlah fungsi publik di `src/gas`; fungsi baru di `src/gas` ikut otomatis).
- [ ] Jangan `clasp push` dari `dist/` ke proyek uji. Pakai `npm run push`.
- [ ] `npm run pixel` untuk `20-Pembaruan*` (4 board) dan `09-Lainnya*` = 0 px.
- [ ] Google: Alat › Pembaruan aplikasi menulis versi terpasang; bila web app Hartafolio Rilis menjawab versi lebih tinggi, muncul "Versi N tersedia" dan langkahnya.

## Gerak (24 Des 2026)
- [ ] `npm run pixel`: semua skenario ber-`frames` lulus, termasuk `Harga-Aset@tutup` (lembar turun), `07-Laporan@triwulan` (segmented control), `Harga-Aset@chip` dan `05-Riwayat@pilih-filter` (isi berganti), `Aset@pilih-anggota`.
- [ ] Batang gulir: di peramban yang batang gulirnya memakan lebar (macOS "Selalu tampilkan", Windows), kelas `hf-gulir` terpasang di `<html>`, lebar isi sebelum dan sesudah digulir sama, batang mengambang muncul saat digulir, bisa ditarik, dan hilang sendiri sekitar 1 detik. Panel atau lembar yang digulir lalu langsung ditutup: batangnya hilang saat itu juga, tidak menunggu 1 detik. Di HP kelas itu tidak ada.
- [ ] Setelah mengubah `gulir.js`, `gerak.js`, blok GERAK di `bundle.css`, atau token `--gerak-*`: `python3 tools/gerak_papan.py`, `python3 tools/papan-lebar/buat.py`, `node tools/build.mjs`. Kalau tidak, board dan aplikasi bergerak berbeda.
- [ ] Tombol Catat di menu bawah tetap utuh selama pindah layar.
- [ ] Tidak ada geser ke samping (lebar halaman tetap 390 px) selama pindah halaman.
- [ ] Dengan "kurangi gerak" menyala, tidak ada yang bergerak dan tidak ada lapisan tertinggal setelah lembar ditutup.
