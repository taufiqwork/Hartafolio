// Skenario perbandingan piksel: tiap board mockup dipasangkan dengan keadaan aplikasi yang sama.
// seed = isi data dev (localStorage); step = paksa langkah Setup (hanya mode dev); js = klik/ketik sesudah dimuat.
// Aturan: tiap layar baru WAJIB menambah skenario untuk semua state-nya di sini (lihat docs/REGRESSION.md).
import { SEEDS } from './real-seeds.mjs';
const A = (nama, rel, mgr, i) => ({ anggota_id: 'PM-00' + i, nama, hubungan: rel, is_pengelola: !!mgr, aktif: true });
const L = (nama, jenis, i) => ({ lokasi_id: 'LK-00' + i, nama, jenis, aktif: true });
const seed = (anggota, lokasi) => ({ pengaturan: {}, anggota: anggota || [], lokasi: lokasi || [] });

const AZLAN = [A('Azlan', 'Diri sendiri', true, 1)];
const TIGA = [A('Azlan', 'Diri sendiri', true, 1), A('M. Yahya', 'Anak', false, 2), A('Al Ghafiqi', 'Anak', false, 3)];
const BASE = [L('Binance', 'Exchange crypto', 1), L('Bybit', 'Exchange crypto', 2), L('Pluang', 'Aplikasi investasi', 3), L('Brankas', 'Simpanan fisik', 4)];

// kegagalan/penundaan server yang disuntikkan
const TAHAN = (nama) => `HF.api.call=(n,...a)=>n==='${nama}'?new Promise(()=>{}):orig(n,...a);`;
const GAGAL = (nama) => `HF.api.call=(n,...a)=>n==='${nama}'?Promise.reject(new Error('Service timed out')):orig(n,...a);`;


// Beranda: sentuh grafik kartu total pada persen lebar tertentu (selektor sama di board dan aplikasi).
const TITIK = (p, jenis = 'pointerdown') => `{const u=document.querySelector('.br-tren-usap'),b=document.querySelector('.br-tren-plot').getBoundingClientRect();u.dispatchEvent(new PointerEvent('${jenis}',{bubbles:true,pointerId:1,buttons:1,clientX:b.left+b.width*${p}/100,clientY:b.top+20}));}`;
// Catat transaksi (?demo&mulai=...: data contoh dan keadaan awal sama dengan prop `mulai` board). Patch 2n: lihat deviasi di docs/CHANGELOG.
const CT = (id, mulai, extra) => Object.assign({ id: '04-Catat' + id, board: '04-Catat' + id, query: 'demo&mulai=' + mulai, hash: '#/catat' }, extra || {});
const TOMBOL_40 = [['width: auto; height: 44px; padding: 0; font: inherit', 'width: auto; height: 40px; padding: 0; font: inherit'], ['width: auto; height: 44px; font: inherit', 'width: auto; height: 40px; font: inherit'], ['right: 4px; top: 4px; width: 44px; height: 44px', 'right: 4px; top: 4px; width: 40px; height: 40px'], ['width: 44px; height: 44px; border: 1px solid var(--line); border-radius: 12px', 'width: 40px; height: 40px; border: 1px solid var(--line); border-radius: 12px']];
const SCROLL = `document.querySelector('.hf-scroll').scrollTop = 99999;`;
const DEV_FOTO = []; // Pajak, catatan kini aktif; Lampirkan foto masih dimatikan tetapi tampil sama dengan board
export const catatScenarios = [
  CT('', 'beli'), CT('-2a-Jual', 'jual'), CT('-2b-Masuk', 'masuk'), CT('-2k-Keluar', 'keluar'), CT('-2m-Beli-Dari-Luar', 'beli-luar'),
  CT('-2o-Pilih-Alat-Bayar', 'bayar-lain'), CT('-2p-Bayar-Dengan-BTC', 'bayar-btc'), CT('-2q-Bayar-Dari-Bybit', 'bayar-bybit'),
  CT('-2r-Tanggal-Lalu', 'tanggal-lalu'), CT('-2s-Kurs-Manual', 'kurs-manual'),
  CT('-2n-Pilih-Tanggal', 'pilih-tanggal', { patch: TOMBOL_40 }),
  // putaran B dan C
  CT('-2c-Pindah', 'pindah'), CT('-2e-Pindah-Anggota', 'pindah-anggota'), CT('-2f-Pindah-Anggota-Beda-Lokasi', 'pindah-anggota-lokasi'),
  CT('-2d-Saldo-Awal', 'awal'), CT('-2g-Saldo-Awal-Lanjut', 'awal-lanjut'), CT('-2h-Cari-Aset', 'cari-aset'), CT('-3g-Cari-Token', 'cari-token'), CT('-3h-Cari-Chip-Lain', 'cari-lain'), CT('-3i-Nama-Lengkap', 'nama-lengkap'), CT('-2i-Lokasi-Baru', 'lokasi-baru'), CT('-2j-Aset-Manual', 'aset-manual'), CT('-2l-Ubah', 'ubah')
];

// Animasi Catat: klik di board dan di aplikasi, bekukan pada T ms. Selektor berdasarkan teks tombol (sama di keduanya).
const KLIK = (txt) => `[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===${JSON.stringify(txt)}).click();`;
const CTF = (id, mulai, act, at) => ({ id: '04-Catat@' + id, board: '04-Catat' + (mulai === 'pilih-tanggal' ? '' : ''), query: 'demo&mulai=beli', hash: '#/catat', frames: { act, at } });
// Tiap board form digulir: tengah (400 px) dan dasar, supaya bagian di bawah lipatan layar ikut dibandingkan.
const FORM = [['', 'beli'], ['-2a-Jual', 'jual'], ['-2b-Masuk', 'masuk'], ['-2k-Keluar', 'keluar'], ['-2m-Beli-Dari-Luar', 'beli-luar'], ['-2p-Bayar-Dengan-BTC', 'bayar-btc'], ['-2q-Bayar-Dari-Bybit', 'bayar-bybit'], ['-2r-Tanggal-Lalu', 'tanggal-lalu'], ['-2s-Kurs-Manual', 'kurs-manual'],
  ['-2c-Pindah', 'pindah'], ['-2e-Pindah-Anggota', 'pindah-anggota'], ['-2f-Pindah-Anggota-Beda-Lokasi', 'pindah-anggota-lokasi'], ['-2d-Saldo-Awal', 'awal'], ['-2g-Saldo-Awal-Lanjut', 'awal-lanjut'], ['-2l-Ubah', 'ubah']];
const MID = `document.querySelector('.hf-scroll').scrollTop = 400;`;
export const catatScroll = FORM.flatMap(([id, mulai]) => [
  CT(id + '@tengah', mulai, { board: '04-Catat' + id, boardJs: MID, js: MID }),
  CT(id + '@bawah', mulai, { board: '04-Catat' + id, boardJs: SCROLL, js: SCROLL, deviasi: DEV_FOTO })]);
// Interaksi Catat: aksi yang sama dijalankan di board dan aplikasi (boardJs = js), lalu keduanya dibandingkan.
const SET = (sel, v) => `{const i=document.querySelector(${JSON.stringify(sel)});i.value=${JSON.stringify(v)};i.dispatchEvent(new Event('input',{bubbles:true}));}await new Promise(r=>setTimeout(r,60));`;
const KLIKI = (txt) => `[...document.querySelectorAll('button')].find(b=>b.textContent.includes(${JSON.stringify(txt)})).click();await new Promise(r=>setTimeout(r,80));`;
const KLIKT = (txt) => KLIK(txt) + `await new Promise(r=>setTimeout(r,80));`;
const ACT = (id, board, mulai, act, extra) => CT(id, mulai, Object.assign({ board, boardJs: act, js: act }, extra || {}));
export const catatActions = [
  ACT('@x-jual-lebih-saldo', '04-Catat-2a-Jual', 'jual', SET('#jml', '99')),
  ACT('@x-keluar-lebih-saldo', '04-Catat-2k-Keluar', 'keluar', SET('#jml', '700')),
  ACT('@x-pindah-lebih-saldo', '04-Catat-2c-Pindah', 'pindah', SET('#jml', '9')),
  ACT('@x-bayar-tak-cukup', '04-Catat-2q-Bayar-Dari-Bybit', 'bayar-bybit', SET('#jml', '10')),
  ACT('@x-kurs-diketik', '04-Catat', 'beli', SET('#kurs', '16.100') + SCROLL, { deviasi: DEV_FOTO }),
  ACT('@x-kurs-reset', '04-Catat-2s-Kurs-Manual', 'kurs-manual', `document.querySelector('[aria-label="Kembali ke kurs otomatis"]').click();await new Promise(r=>setTimeout(r,80));` + SCROLL, { deviasi: DEV_FOTO }),
  ACT('@x-jenis-masuk-asal', '04-Catat-2b-Masuk', 'masuk', KLIK('Warisan')),
  ACT('@x-hari-dipilih', '04-Catat-2n-Pilih-Tanggal', 'pilih-tanggal', KLIKT('5'), { patch: TOMBOL_40 }),
  ACT('@x-jam-dipilih', '04-Catat-2n-Pilih-Tanggal', 'pilih-tanggal', `[...document.querySelectorAll('.hf-wheel')].filter(b=>b.textContent.trim()==='15')[0].click();await new Promise(r=>setTimeout(r,80));`, { patch: TOMBOL_40 }),
  ACT('@x-sekarang', '04-Catat-2n-Pilih-Tanggal', 'pilih-tanggal', KLIKT('Sekarang'), { patch: TOMBOL_40 }),
  ACT('@x-cari-bri', '04-Catat-2h-Cari-Aset', 'cari-aset', SET('#cariA', 'bri')),
  ACT('@x-cari-filter-saham', '04-Catat-2h-Cari-Aset', 'cari-aset', KLIK('Saham')),
  ACT('@x-cari-pilih-eth', '04-Catat-2h-Cari-Aset', 'cari-aset', KLIKI('Ethereum')),
  ACT('@x-cari-dipakai-anggota', '04-Catat-2h-Cari-Aset', 'cari-aset', KLIKT('Yumna')),
  ACT('@x-cari-slv-saham', '04-Catat-3i-Nama-Lengkap', 'nama-lengkap', KLIKT('Saham')),
  ACT('@x-cari-keluarga', '04-Catat-2h-Cari-Aset', 'cari-aset', KLIKT('Mata uang')),
  ACT('@x-lokasi-jenis-terbuka', '04-Catat-2i-Lokasi-Baru', 'lokasi-baru', `document.querySelector('.hf-select-btn').click();await new Promise(r=>setTimeout(r,120));`),
  ACT('@x-manual-jenis-crypto', '04-Catat-2j-Aset-Manual', 'aset-manual', `document.querySelector('.hf-select-btn').click();await new Promise(r=>setTimeout(r,80));[...document.querySelectorAll('[role=option]')].find(b=>b.textContent.includes('Crypto')).click();await new Promise(r=>setTimeout(r,120));`),
  ACT('@x-manual-satuan-oz', '04-Catat-2j-Aset-Manual', 'aset-manual', KLIK('oz')),
  ACT('@x-bayar-pilih-bybit', '04-Catat-2o-Pilih-Alat-Bayar', 'bayar-lain', KLIKI('USDT · Bybit')),
  ACT('@x-pindah-ke-lokasi-baru', '04-Catat-2c-Pindah', 'pindah', KLIKI('Lokasi') ),
  ACT('@x-awal-pilih-aset', '04-Catat-2d-Saldo-Awal', 'awal', KLIK('BTC') + KLIK('Bybit')),
  ACT('@x-beli-ganti-anggota', '04-Catat', 'beli', KLIK('Yumna')),
  ACT('@x-beli-lokasi-lain', '04-Catat', 'beli', KLIK('Bybit'))
];
// Boards foto dan pajak (dibuat 25 Nov, 05.u sampai 05.y). Keadaan awal = prop mulai board.
export const catatBukti = [['-2t-Foto-Pilih', 'foto-pilih', false], ['-2z-Foto-Kamera', 'foto-kamera', false], ['-2u-Foto-Terlampir', 'foto-terlampir', true], ['-2v-Foto-Gagal', 'foto-gagal', true], ['-2w-Pajak-Catatan', 'pajak-catatan', true], ['-2x-Pajak-Catatan-Terisi', 'pajak-terisi', true]]
  .map(([id, mulai, gulir]) => CT(id, mulai, gulir ? { boardJs: SCROLL, js: SCROLL, deviasi: [] } : {}));
// Toast foto di Beranda (boards Main-2s dan Main-2t, dibuat 25 Nov).
export const berandaFoto = [{ id: 'Main-2s-Foto-Gagal', board: 'Main-2s-Foto-Gagal', query: 'demo=foto-gagal' }, { id: 'Main-2t-Foto-Terunggah', board: 'Main-2t-Foto-Terunggah', query: 'demo=foto-terunggah' }];
export const catatBelumPilih = [CT('-3f-Saldo-Awal-Belum-Lengkap', 'awal', { js: `[...document.querySelectorAll('button')].find(b=>b.textContent.trim().startsWith('Simpan')).click();await new Promise(r=>setTimeout(r,120));` })];
export const catatLengkap = [CT('-2y-Belum-Lengkap', 'belum-lengkap', { boardJs: `document.querySelector('.hf-scroll').scrollTop = 300;`, js: `document.querySelector('.hf-scroll').scrollTop = 300;` })];
// Pajak dibuka: layar menggulir halus ke bawah (diukur setelah gulir selesai).
const BUKA_PAJAK = KLIK('Pajak, catatan') + `await new Promise(r=>setTimeout(r,900));`;
export const catatPajakGulir = [ACT('@x-pajak-gulir', '04-Catat-2u-Foto-Terlampir', 'foto-terlampir', SCROLL + BUKA_PAJAK)];
// Angka diformat otomatis dan galat penulisan (boards 3a sampai 3d, dibuat 25 Nov).
const GULIR300 = `document.querySelector('.hf-scroll').scrollTop = 300;`;
export const catatAngka = [['-3a-Angka-Format', 'angka-format'], ['-3b-Angka-Titik-Desimal', 'angka-titik'], ['-3c-Angka-Format-Inggris', 'angka-inggris'], ['-3d-Angka-Banyak-Koma', 'angka-koma']]
  .map(([id, mulai]) => CT(id, mulai, { boardJs: GULIR300, js: GULIR300 }));
export const catatAsetAngka = [CT('-3e-Aset-Manual-Angka', 'aset-manual-angka')];

// Riwayat (?demo=<keadaan>#/riwayat: data contoh src/demo/riwayat-demo.js, keadaan awal sama dengan prop `mulai` board). Ubah dimatikan sampai putaran E.
const RW = (id, mulai, extra) => Object.assign({ id: '05-Riwayat' + id, board: '05-Riwayat' + id, query: 'demo=' + mulai, hash: '#/riwayat' }, extra || {});
const UBAH = {}; // Ubah aktif sejak putaran E
const RWF = (id, mulai, board, act, at, extra) => Object.assign({ id: '05-Riwayat@' + id, board, query: 'demo=' + mulai, hash: '#/riwayat', frames: { act, at } }, extra || {});
export const riwayatFrames = [
  RWF('buka-menu', 'default', '05-Riwayat', `document.querySelectorAll('.hf-chip')[1].click();`, [0, 100, 300]),
  RWF('buka-detail', 'default', '05-Riwayat', `document.querySelectorAll('.hf-detail[role=button]')[2].click();`, [0, 150, 400], UBAH),
  RWF('hapus', 'detail', '05-Riwayat-2b-Detail', `document.querySelector('.hf-btn-danger').click();`, [0, 150, 400]),
  RWF('pilih-filter', 'filter', '05-Riwayat-2a-Filter', `document.querySelectorAll('.hf-select-opt')[1].click();`, [0, 150, 400])
];
export const riwayat = [RW('', 'default'), RW('-2a-Filter', 'filter'), RW('-2b-Detail', 'detail', UBAH), RW('-2c-Terhapus', 'terhapus'), RW('-2d-Kosong', 'kosong'), RW('-2e-Daftar-Terhapus', 'daftar-terhapus'),
  RW('-2f-Tersimpan', 'tersimpan'), RW('-2g-Diubah', 'diubah'), RW('-2h-Detail-Zakat', 'detail-zakat', UBAH), RW('-2i-Detail-Pinjamkan', 'detail-pinjam', UBAH), RW('-2j-Detail-Cicilan', 'detail-cicilan', UBAH),
  RW('-2k-Detail-Pelunasan', 'detail-lunas', UBAH), RW('-2l-Detail-Pindah', 'detail-pindah', UBAH)];

export const catatFrames = [
  CTF('pilih-jual', 'beli', KLIK('Jual'), [0, 80, 150, 300]), CTF('pilih-aset-btc', 'beli', KLIK('BTC'), [0, 80, 150, 300]),
  CTF('buka-tanggal', 'beli', `document.querySelector('button.hf-input').click();`, [0, 100, 250, 450]),
  CTF('buka-bayar', 'beli', KLIK('Aset lain…'), [0, 100, 250, 450]), CTF('buka-aset', 'beli', KLIK('Aset lain'), [0, 100, 250, 450])
];

// Tab Aset (?demo=<keadaan>#/aset: data contoh src/demo/aset-demo.js). Board 03.a sampai 03.h: satu board per keadaan; sisanya klik yang sama di board 03.a dan aplikasi.
const BAWAH = `const m=document.querySelector('main');m.scrollTop=m.scrollHeight;`;
const HH = '03-Aset', HA = '14-Harga-Aset', T80 = `await new Promise(r=>setTimeout(r,80));`;
/** Keadaan yang tidak punya board sendiri: salinan board induk dengan nilai awal `mulai` diganti (fungsi yang sama yang menggambar board induknya). */
const mulaiB = (m) => [["?? 'default'", `?? '${m}'`], ['"default":"default"}', `"default":"${m}"}`], ['"default": "default"}', `"default": "${m}"}`]];
const AS = (id, mulai, board, x) => Object.assign({ id: 'Aset' + id, board: board || HH, query: 'demo=' + mulai, hash: '#/aset' }, x || {});
const ASK = (id, act) => AS('@' + id, 'default', HH, { js: act + T80, boardJs: act + T80 }); // klik yang sama di board dan aplikasi
/** Klik yang sama, mulai dari rincian yang sudah terbuka saat daftar disaring ke Azlan (03.e). */
const SARING = '03-Aset-2h-Rincian-Disaring', ASR = (id, act) => AS('@' + id, 'rincian-satu', SARING, { js: act + T80, boardJs: act + T80 });
const ANGGOTA = (i) => `document.querySelectorAll('[role=group][aria-label="Anggota"] .hf-chip')[${i}].click();`;
const ASF = (id, act, at, mulai, board) => ({ id: 'Aset@' + id, board: board || HH, query: 'demo=' + (mulai || 'default'), hash: '#/aset', frames: { act, at } });
/** Lembar sudah terbuka dan klik hanya mengganti isinya: animasi buka lembar yang sudah selesai tidak diputar ulang (lihat run.mjs). */
const lanjut = (s) => Object.assign(s, { frames: Object.assign(s.frames, { lanjut: true }) });
const BARIS = (n) => `[...document.querySelectorAll('button.hf-detail')].find(b=>b.textContent.trim().startsWith('${n}')).click();`;
const LEMBAR_BAWAH = `const k=document.querySelector('.hf-sheet > div');k.scrollTop=k.scrollHeight;`;
export const aset = [AS('', 'default'), AS('-Satu-Anggota', 'satu', '03-Aset-2a-Satu-Anggota'), AS('-Lokasi-Menu', 'lokasi', '03-Aset-2b-Lokasi-Menu'), AS('-Rincian', 'rincian', '03-Aset-2g-Rincian'),
  AS('-Rincian-Disaring', 'rincian-satu', SARING), AS('-Pilih-Saldo', 'pilih-saldo', '03-Aset-2f-Pilih-Saldo'), AS('-Tersimpan', 'tersimpan', '03-Aset-2d-Tersimpan'), AS('-Kosong', 'kosong', '03-Aset-2c-Kosong'),
  ASR('bagian-semua', KLIK('Semua anggota')), ASR('bagian-bolak-balik', KLIK('Semua anggota') + T80 + KLIK('Milik Azlan')),
  ASK('rincian-panjang', ANGGOTA(2) + T80 + `document.querySelector('.hf-chip[aria-haspopup]').click();` + T80 + `document.querySelectorAll('.hf-select-opt')[2].click();` + T80 + BARIS('BTC')),
  ASK('tengah', `document.querySelector('main').scrollTop=520;`), ASK('bawah', BAWAH), ASK('pilih-lokasi-bybit', `document.querySelector('.hf-chip[aria-haspopup]').click();` + T80 + `document.querySelectorAll('.hf-select-opt')[2].click();`),
  ASK('rincian-perlu-harga', BARIS('GFI')), ASK('rincian-rupiah', BARIS('IDR')), ASK('rincian-properti', BARIS('Rumah Depok')), ASK('rincian-turun', BARIS('Perak fisik')), ASK('rincian-paxg-bawah', BARIS('PAXG') + T80 + LEMBAR_BAWAH)];
export const asetFrames = [
  ASF('buka-lokasi', `document.querySelector('.hf-chip[aria-haspopup]').click();`, [0, 100, 300]), ASF('pilih-anggota', `document.querySelectorAll('[role=group] .hf-chip')[1].click();`, [0, 150, 400]),
  ASF('pilih-lokasi', `document.querySelector('.hf-chip[aria-haspopup]').click();` + T80 + `document.querySelectorAll('.hf-select-opt')[1].click();`, [0, 150, 400]),
  ASF('buka-rincian', BARIS('BTC'), [0, 100, 250, 450, 700, 1000]), ASF('buka-pilih-saldo', BAWAH + `document.querySelector('button.hf-card').click();`, [0, 100, 300]), lanjut(ASF('ganti-bagian', KLIK('Semua anggota'), [0, 80, 150, 300], 'rincian-satu', SARING))];

// Harga aset (?demo=<keadaan>#/harga: data contoh src/demo/harga-aset-demo.js). Board 04.a sampai 04.r; lembar tanpa board sendiri digambar board 04.a dengan `mulai` lain.
const HR = (id, mulai, board, x) => Object.assign({ id: 'Harga-Aset' + id, board: board || HA, query: 'demo=' + mulai, hash: '#/harga' }, board || mulai === 'default' ? {} : { patch: mulaiB(mulai) }, x || {});
/** Board menggulir baris chip (dan lembar 04.f, 04.g) sebelum font selesai dimuat, jadi meleset 2 sampai 3 px: digulir ulang dengan rumus yang sama di kedua sisi. */
const CHIP = `const c=document.querySelector('[aria-label="Jenis aset"] [aria-pressed="true"]');c.parentElement.scrollLeft=c.offsetLeft-160;`, GC = { js: CHIP, boardJs: CHIP }, GB = { js: LEMBAR_BAWAH, boardJs: LEMBAR_BAWAH };
const HRK = (id, act, mulai, board) => HR('@' + id, mulai || 'default', board, { js: act + T80, boardJs: act + T80 });
/** Lembar pencarian Tambah aset (04.k sampai 04.r). */
const CARI = (id, mulai) => HR(id, mulai, '14-Harga-Aset' + id);
export const harga = [HR('', 'default'), HR('-B-Crypto', 'semua-crypto', '14-Harga-Aset-2a-Crypto', GC), HR('-C-Properti', 'properti', '14-Harga-Aset-2b-Properti', GC), HR('-D-Offline', 'offline', '14-Harga-Aset-2c-Tidak-Terhubung'),
  HR('-E-Ubah', 'ubah-otomatis', '14-Harga-Aset-2d-Otomatis'), HR('-F-Belum-Dimiliki', 'ubah-belum', '14-Harga-Aset-2g-Belum-Dimiliki'), HR('-G-Tersimpan', 'harga-tersimpan', '14-Harga-Aset-2i-Tersimpan', GC),
  HR('-K-Jenis-Emas', 'ubah-emas', '14-Harga-Aset-2e-Jenis-Emas', GB), HR('-L-Jenis-Crypto', 'ubah-crypto', '14-Harga-Aset-2f-Jenis-Crypto', GB),
  HR('-Ubah-Manual', 'ubah-manual'), HR('-Isi-Harga', 'isi-harga', '14-Harga-Aset-2h-Isi-Harga'), HR('-Tambah', 'tambah'), HR('-Tambah-Manual', 'tambah-manual'), HR('-Tambah-Digital', 'tambah-digital'), HR('-Tanya-Saldo', 'tanya-saldo'),
  HR('-Hapus-Ditolak', 'hapus-ditolak'), HR('-Hapus-Sembunyikan', 'hapus-sembunyikan'), HR('-Hapus-Konfirmasi', 'hapus-konfirmasi'), HR('-Tersembunyi', 'tersembunyi'), HR('-Ditampilkan', 'ditampilkan'), HR('-Saldo-Tersimpan', 'saldo-tersimpan'),
  HR('-Dari-Aset', 'default', null, { query: 'demo=default&dari=aset', patch: [['</svg>Alat</a>', '</svg>Aset</a>']] }),
CARI('-3a-Populer', 'tambah-teratas'), CARI('-3b-Mencari', 'cari-mencari'), CARI('-3c-Cari-Crypto', 'cari-crypto'), CARI('-3d-Cari-Saham', 'cari-saham'), CARI('-3e-Cari-Token', 'cari-token'), CARI('-3f-Nama-Lengkap', 'nama-lengkap'), CARI('-3g-Chip-Lain', 'cari-lain'), CARI('-3h-Tidak-Tersambung', 'cari-gagal')];
const SEMUA = KLIK('Semua aset'); // lembar Rupiah tidak dibandingkan: board 04.a menggambar lembar umum (ada pilihan Manual), aplikasi memakai aturan Rupiah yang sudah ada (selalu Rp 1)
export const hargaAksi = [HRK('tengah', `document.querySelector('main').scrollTop=420;`), HRK('bawah', BAWAH), HRK('semua-aset', SEMUA), HRK('semua-aset-tengah', SEMUA + T80 + `document.querySelector('main').scrollTop=560;`), HRK('semua-aset-bawah', SEMUA + `await new Promise(r=>setTimeout(r,400));` + BAWAH),
  HRK('chip-emas', KLIK('Emas')), HRK('chip-saham', KLIK('Saham')), HRK('chip-reksa-semua', SEMUA + T80 + KLIK('Reksa dana')), HRK('offline-semua', SEMUA, 'offline', '14-Harga-Aset-2c-Tidak-Terhubung'), HRK('coba-lagi', KLIK('Coba lagi'), 'offline', '14-Harga-Aset-2c-Tidak-Terhubung'),
  HRK('ubah-otomatis-bawah', LEMBAR_BAWAH, 'ubah-otomatis', '14-Harga-Aset-2d-Otomatis'), HRK('ubah-paxg', KLIKI('PAX Gold')), HRK('ubah-paxg-bawah', KLIKI('PAX Gold') + T80 + LEMBAR_BAWAH), HRK('ubah-rumah-bawah', KLIKI('Rumah Depok') + T80 + LEMBAR_BAWAH),
  HR('@simpan-harga-hasil', 'isi-harga', '14-Harga-Aset-2i-Tersimpan', { js: KLIK('Simpan harga') + `await new Promise(r=>setTimeout(r,700));` + KLIK('Saham') + T80 + CHIP, boardJs: CHIP })];
const HRF = (id, act, at, mulai, board) => ({ id: 'Harga-Aset@' + id, board: board || HA, query: 'demo=' + (mulai || 'default'), hash: '#/harga', frames: { act, at } });
export const hargaFrames = [
  HRF('buka-ubah', KLIKI('Bitcoin'), [0, 100, 250, 450]), HRF('buka-tambah', KLIK('Tambah aset'), [0, 100, 250, 450]), HRF('saklar', SEMUA, [0, 80, 150, 300]), HRF('chip', KLIK('Saham'), [0, 80, 150, 300]),
  lanjut(HRF('ke-hapus', KLIK('Hapus aset'), [0, 120, 300], 'ubah-otomatis', '14-Harga-Aset-2d-Otomatis')), lanjut(HRF('pilih-manual', KLIKI('Anda isi sendiri'), [0, 150, 400], 'ubah-otomatis', '14-Harga-Aset-2d-Otomatis')),
  HRF('tutup', `document.querySelector('.hf-scrim').click();`, [0, 100, 300], 'ubah-otomatis', '14-Harga-Aset-2d-Otomatis')];
export const alat = [{ id: '09-Lainnya', board: '09-Lainnya', query: 'demo=default', hash: '#/alat' }];
// Anggota dan Lokasi (boards 12-Anggota*, 13-Lokasi*): enam keadaan tiap layar.
const MS = [['', 'default'], ['-2a-Tambah', 'tambah'], ['-2b-Ubah', 'ubah'], ['-2c-Hapus-Ditolak', 'hapus-ditolak'], ['-2d-Hapus-Konfirmasi', 'hapus-konfirmasi'], ['-2e-Tambah-Selesai', 'tambah-selesai']];
const MF = (b, h, id, act, at, mulai, board) => ({ id: b + '@' + id, board: board || b, query: 'demo=' + (mulai || 'default'), hash: '#/' + h, frames: { act, at } });
export const masterFrames = [MF('12-Anggota', 'anggota', 'buka-ubah', KLIKI('Al Ghafiqi'), [0, 100, 250, 450]), MF('12-Anggota', 'anggota', 'buka-tambah', KLIK('Tambah anggota'), [0, 100, 250, 450]),
  MF('12-Anggota', 'anggota', 'ke-hapus', KLIKI('Al Ghafiqi') + `await new Promise(r=>setTimeout(r,700));` + KLIK('Hapus anggota'), [0, 120, 300]),
  MF('13-Lokasi', 'lokasi', 'buka-ubah', KLIKI('Binance'), [0, 100, 250, 450]), MF('13-Lokasi', 'lokasi', 'buka-tambah', KLIK('Tambah lokasi'), [0, 100, 250, 450])];
// Nishob (16-Nishob*) dan lembar Alat (09-Lainnya-2a, 2c, 2d).
export const pengaturan = [['', 'default'], ['-2a-Ubah-Emas', 'ubah-emas'], ['-2b-Ubah-Perak', 'ubah-perak'], ['-2c-Diubah', 'diubah']].map(([id, m]) => ({ id: '16-Nishob' + id, board: '16-Nishob' + id, query: 'demo=' + m, hash: '#/nishob' }))
  .concat([{ id: '16-Nishob-2d-Dari-Zakat', board: '16-Nishob-2d-Dari-Zakat', query: 'demo=default&dari=zakat', hash: '#/nishob' },
    { id: '09-Lainnya-2a-Mata-Uang', board: '09-Lainnya-2a-Mata-Uang', query: 'demo=sheet-mata-uang', hash: '#/alat' }, { id: '09-Lainnya-2c-Pasang-Di-HP', board: '09-Lainnya-2c-Pasang-Di-HP', query: 'demo=sheet-pwa', hash: '#/alat' },
    { id: '09-Lainnya-2d-Tersimpan', board: '09-Lainnya-2d-Tersimpan', query: 'demo=tersimpan', hash: '#/alat' }]);
export const pengaturanFrames = [MF('16-Nishob', 'nishob', 'buka-emas', KLIKI('Nishob emas'), [0, 100, 250, 450]), { ...MF('09-Lainnya', 'alat', 'x', KLIKI('Mata uang utama'), [0, 100, 250, 450]), id: '09-Lainnya@buka-mata-uang' }, { ...MF('09-Lainnya', 'alat', 'x', KLIKI('Pasang di layar HP'), [0, 100, 250, 450]), id: '09-Lainnya@buka-pwa' }];
export const master = [['12-Anggota', 'anggota'], ['13-Lokasi', 'lokasi']].flatMap(([b, h]) => MS.map(([id, m]) => ({ id: b + id, board: b + id, query: 'demo=' + m, hash: '#/' + h })));


// Zakat mal (08-Zakat*): satu board per keadaan `mulai`; 2s = dibuka dari Beranda.
export const zakat = [['', 'default'], ['-2a-Belum-Nisab', 'belum-nisab'], ['-2b-Jatuh-Tempo', 'jatuh-tempo'], ['-2c-Dibayar', 'dibayar'], ['-2d-Riwayat', 'riwayat'], ['-2e-Info', 'info'],
  ['-2f-Kosong', 'kosong'], ['-2g-Mendekati', 'mendekati'], ['-2h-Terlambat', 'terlambat'], ['-2i-Pengingat', 'pengingat'], ['-2j-Catat-Pembayaran', 'bayar'], ['-2k-Dibayar-Toast', 'dibayar-toast'],
  ['-2l-Bayar-Dari-Aset', 'bayar-aset'], ['-2m-Pilih-Aset', 'pilih-aset'], ['-2n-Dibayar-Dari-Aset', 'dibayar-aset-toast'], ['-2o-Pilih-Aset-Bawah-Nishob', 'pilih-aset-bawah'],
  ['-2p-Bayar-Aset-Bawah-Nishob', 'bayar-aset-bawah'], ['-2q-Dibayar-Haul-Menunggu', 'dibayar-aset-bawah'], ['-2r-Nishob-Tercapai-Lagi', 'nishob-tercapai'], ['-2s-Dari-Beranda', 'default&dari=beranda'], ['-2t-Bayar-Dolar', 'bayar-usd']]
  .map(([id, m]) => ({ id: '08-Zakat' + id, board: '08-Zakat' + id, query: 'demo=' + m, hash: '#/zakat' }));
// Board 08-Zakat menggambar tautan "Ubah nishob" di lembar Info tanpa target sentuh 44px; board 2e (keadaan Info sendiri) memakai hf-tap 44px.
// Aplikasi mengikuti 2e. Pada animasi dari board utama, tautan board disamakan dengan 2e (hanya di board; aplikasi tidak punya tautan 16-Nishob).
const PATCH_NISHOB = `document.querySelectorAll('a[href="16-Nishob-2d-Dari-Zakat.dc.html"]').forEach(a=>{a.className='hf-tap';a.setAttribute('style','display: inline-flex; align-items: center; min-height: 44px; font-size: 14px; font-weight: 600; text-decoration: underline; align-self: flex-start; line-height: 20px;');});`;
export const zakatFrames = [MF('08-Zakat', 'zakat', 'buka-info', KLIKI('Apa itu nishob') + PATCH_NISHOB, [0, 100, 250, 450]), MF('08-Zakat', 'zakat', 'buka-pengingat', KLIKI('Atur'), [0, 100, 250, 450]),
  MF('08-Zakat-2b-Jatuh-Tempo', 'zakat', 'buka-bayar', KLIKI('Catat pembayaran'), [0, 100, 250, 450], 'jatuh-tempo'), MF('08-Zakat-2l-Bayar-Dari-Aset', 'zakat', 'buka-pilih', KLIKI('Aset yang dikurangi'), [0, 100, 250, 450], 'bayar-aset'),
  MF('08-Zakat-2j-Catat-Pembayaran', 'zakat', 'simpan', KLIKI('Simpan pembayaran'), [0, 100, 250, 450], 'bayar')];


// Piutang (18-Piutang*): satu board per keadaan `mulai`. 2l: board menggulir lembar ke bawah saat dibuka (componentDidMount); aplikasi digulir sama.
const PT_GULIR = `await new Promise(r=>setTimeout(r,120));const e=document.querySelector('.hf-sheet > div');if(e)e.scrollTop=e.scrollHeight;await new Promise(r=>setTimeout(r,80));`;
export const piutang = [['', 'daftar'], ['-2a-Kosong', 'kosong'], ['-2b-Lunas', 'lunas'], ['-2c-Catat-Sekali-Bayar', 'tambah'], ['-2d-Catat-Cicilan', 'tambah-cicil'], ['-2e-Detail', 'detail'],
  ['-2f-Terima-Cicilan', 'cicilan'], ['-2g-Cicilan-Tersimpan', 'cicilan-tersimpan'], ['-2k-Terlambat', 'terlambat'], ['-2l-Catat-Mulai-Melunasi', 'tambah-mulai'], ['-2m-Ubah-Rencana', 'ubah-rencana'],
  ['-2n-Ubah-Rencana-Terlambat', 'ubah-rencana-terlambat'], ['-2o-Pilih-Tanggal-Mulai', 'tambah-tanggal'], ['-2p-Catat-Pilih-Pemberi', 'tambah-pemilik']]
  .map(([id, m]) => Object.assign({ id: '18-Piutang' + id, board: '18-Piutang' + id, query: 'demo=' + m, hash: '#/piutang' }, m === 'tambah-mulai' ? { js: PT_GULIR, boardJs: `await new Promise(r=>setTimeout(r,300));` } : {}));

const AT = [0, 100, 250, 450];
export const piutangFrames = [MF('18-Piutang', 'piutang', 'buka-catat', KLIKI('Catat'), AT, 'daftar'), MF('18-Piutang-2e-Detail', 'piutang', 'buka-terima', KLIKI('Catat cicilan diterima'), AT, 'detail'),
  MF('18-Piutang-2e-Detail', 'piutang', 'buka-rencana', KLIKI('Ubah rencana'), AT, 'detail'), MF('18-Piutang-2c-Catat-Sekali-Bayar', 'piutang', 'buka-pemberi', KLIKI('Azlan'), AT, 'tambah'),
  MF('18-Piutang-2f-Terima-Cicilan', 'piutang', 'simpan', KLIKI('Catat cicilan'), AT, 'cicilan'), MF('18-Piutang', 'piutang', 'buka-detail', KLIKI('Pak Rahman'), AT, 'daftar')];


// Laporan (07-Laporan*): satu board per keadaan `mulai`; 2g dari Beranda; 2h = export dengan Data lengkap; 3, 3a, 3b = rincian bulan.
export const laporan = [['', 'default'], ['-2a-Triwulan', 'triwulan'], ['-2b-Menu-Anggota', 'menu-anggota'], ['-2c-Satu-Anggota', 'satu-anggota'], ['-2d-USD', 'usd'], ['-2e-Export', 'export'],
  ['-2f-Kosong', 'kosong'], ['-2g-Dari-Beranda', 'default&dari=beranda'], ['-2h-Export-Data-Lengkap', 'export-lengkap']]
  .map(([id, m]) => ({ id: '07-Laporan' + id, board: '07-Laporan' + id, query: 'demo=' + m, hash: '#/laporan' }))
  .concat([{ id: '07-Laporan-3-Bulan', board: '07-Laporan-3-Bulan', query: 'demo=default', hash: '#/bulan/default' }, { id: '07-Laporan-3a-Bulan-Import', board: '07-Laporan-3a-Bulan-Import', query: 'demo=default', hash: '#/bulan/import' }, { id: '07-Laporan-3b-Bulan-USD', board: '07-Laporan-3b-Bulan-USD', query: 'demo=default', hash: '#/bulan/usd' }]);

// Isi layar yang berubah oleh pilihan (24 Des 2026): Riwayat bulanan ikut anggota dan USD (digulir ke bawah), bulan dan triwulan lain, bulan tanpa perubahan.
const LPB = `await new Promise(r=>setTimeout(r,250));document.querySelector('main').scrollTop=9999;`, OPSI = (n) => KLIKI('Semua anggota') + `document.querySelectorAll('[role=option]')[${n}].click();await new Promise(r=>setTimeout(r,250));`;
const LP = (id, act) => ({ id: '07-Laporan@' + id, board: '07-Laporan', query: 'demo=default', hash: '#/laporan', js: act, boardJs: act });
export const laporanPilih = [LP('bawah', LPB), LP('satu-anggota-bawah', OPSI(1) + LPB), LP('usd-bawah', KLIKI('USD') + LPB), LP('anggota-usd-bawah', OPSI(2) + KLIKI('USD') + LPB), LP('yumna-tetap', OPSI(4)), LP('yumna-bawah', OPSI(4) + LPB),
  LP('yahya-triwulan', OPSI(3) + KLIKI('Triwulan') + `document.querySelectorAll('.hf-barcol')[0].click();`), LP('pilih-jun', `document.querySelectorAll('.hf-barcol')[0].click();`)];

export const laporanFrames = [MF('07-Laporan', 'laporan', 'buka-export', KLIKI('Export'), AT, 'default'), MF('07-Laporan', 'laporan', 'menu-anggota', KLIKI('Semua anggota'), AT, 'default'),
  MF('07-Laporan', 'laporan', 'triwulan', KLIKI('Triwulan'), [0, 100, 300, 800], 'default'), MF('07-Laporan', 'laporan', 'pilih-okt', `document.querySelectorAll('.hf-barcol')[4].click();await new Promise(r=>setTimeout(r,80));`, AT, 'default'),
  MF('07-Laporan', 'laporan', 'ganti-anggota', KLIKI('Semua anggota') + `document.querySelectorAll('[role=option]')[1].click();await new Promise(r=>setTimeout(r,80));`, [0, 100, 300, 800], 'default'), MF('07-Laporan', 'laporan', 'ganti-usd', KLIKI('USD'), AT, 'default')];


// Alat › Import / Export (10-Import*, board utama ALAT): satu board per keadaan `mulai`.
export const impor = [['', 'belum'], ['-2k-Template', 'template'], ['-2a-File-Dipilih', 'file'], ['-2b-Membaca-File', 'membaca'], ['-2e-Periksa', 'periksa'], ['-2f-Lengkapi-Aset', 'lengkapi'], ['-2g-Periksa-Lengkap', 'siap'],
  ['-2h-Menyimpan', 'menyimpan'], ['-2i-Selesai', 'selesai'], ['-2j-Diurungkan', 'diurungkan'], ['-3a-Export', 'export'], ['-3c-Export-Ringkasan', 'export-ringkasan'], ['-3e-Export-Membuat', 'export-membuat'],
  ['-3b-Export-Selesai', 'export-berhasil'], ['-3d-Export-Berhasil', 'export-berhasil-ringkasan'], ['-3f-Export-Gagal', 'export-gagal'],
  ['-4g-File-Kosong', 'file-kosong'], ['-4h-Bukan-Template', 'bukan-template'], ['-4i-Tidak-Terbaca', 'tidak-terbaca'],
  ['-4j-Banyak-Dilengkapi', 'banyak'], ['-4k-Anggota-Tak-Dikenal', 'tentukan'], ['-4r-Gabungkan-Anggota', 'gabung'], ['-4s-Sudah-Digabung', 'digabung'], ['-4t-Tambah-Anggota', 'tambah-anggota'], ['-4u-Lokasi-Tak-Dikenal', 'tentukan-lokasi'],
  ['-4l-Baris-Dilewati', 'dilewati'], ['-4m-Rincian-Dilewati', 'rincian'], ['-4n-Tidak-Ada-Yang-Siap', 'tidak-siap'], ['-4o-Gagal-Simpan', 'gagal-simpan'], ['-4p-Konfirmasi-Keluar', 'keluar'], ['-4q-Sudah-Ada', 'sudah-ada']]
  .map(([id, m]) => Object.assign({ id: '10-Import' + id, board: '10-Import' + id, query: 'demo=' + m, hash: '#/impor' }, {}));


// Alat › Google Sheet (17-Google-Sheet*): satu board per keadaan `mulai`.
export const gsheet = [['', 'default'], ['-2f-Terputus', 'terputus'], ['-2h-Unduh-Data-Lengkap', 'data-lengkap']] // 2a, 2b, 2c, 2d, 2g diarsipkan (Ticon 1 Des 2026)
  .map(([id, m]) => ({ id: '17-Google-Sheet' + id, board: '17-Google-Sheet' + id, query: 'demo=' + m, hash: '#/gsheet' }));

export const pembaruan = [['', 'terbaru'], ['-2a-Ada', 'ada'], ['-2b-Memeriksa', 'memeriksa'], ['-2c-Gagal', 'gagal']]
  .map(([id, m]) => ({ id: '20-Pembaruan' + id, board: '20-Pembaruan' + id, query: 'demo=' + m, hash: '#/pembaruan' }));
export const gsheetFrames = [MF('17-Google-Sheet', 'gsheet', 'buka-export', KLIKI('Export'), AT, 'default')];

export const scenarios = [
  { id: '00-Splash', board: '00-Splash', hold: true },
  { id: '00-Splash-2a-Terputus', board: '00-Splash-2a-Terputus', query: 'putus' },
  { id: '01-Setup-1-Akun', board: '01-Setup-1-Akun', seed: seed(), step: 1, },
  { id: '01-Setup-2a-Kosong', board: '01-Setup-2a-Kosong', seed: seed(), step: 2 },
  { id: '01-Setup', board: '01-Setup', seed: seed(TIGA), step: 2 },
  { id: '01-Setup-2b-Hubungan-Terbuka', board: '01-Setup-2b-Hubungan-Terbuka', seed: seed(TIGA), step: 2,
    js: `q('[data-act=add]').click();await sleep(80);type('Yumna');await pick('Anak');await open();` },
  { id: '01-Setup-3a-Kosong', board: '01-Setup-3a-Kosong', seed: seed(AZLAN), step: 3 },
  { id: '01-Setup-3-Lokasi', board: '01-Setup-3-Lokasi', seed: seed(AZLAN, BASE), step: 3 },
  { id: '01-Setup-3b-Ubah', board: '01-Setup-3b-Ubah', seed: seed(AZLAN, BASE), step: 3,
    js: `document.querySelectorAll('.su-edit')[1].click();await sleep(80);` },
  { id: '01-Setup-3c-Pintasan', board: '01-Setup-3c-Pintasan', seed: seed(AZLAN, BASE), step: 3,
    js: `q('[data-act=quick][data-nama=Bank]').click();await sleep(120);` },
  { id: '01-Setup-3d-Lokasi-Lain', board: '01-Setup-3d-Lokasi-Lain', seed: seed(AZLAN, BASE), step: 3,
    js: `q('[data-act=add]').click();await sleep(80);type('Tokopedia Emas');await pick('Emas digital');` },
  { id: '01-Setup-3e-Jenis-Terbuka', board: '01-Setup-3e-Jenis-Terbuka', seed: seed(AZLAN, BASE), step: 3,
    js: `document.querySelectorAll('.su-edit')[1].click();await sleep(80);await open();` },
  { id: '01-Setup-4a-Belum-Pilih', board: '01-Setup-4a-Belum-Pilih', seed: seed(AZLAN, [L('Binance', 'Exchange crypto', 1)]), step: 4 },
  // Simpan ke Sheet (flow 18)
  { id: '19-Simpan', board: '19-Simpan', seed: seed(AZLAN), step: 2,
    js: `${TAHAN('apiAnggotaTambah')}q('[data-act=add]').click();await sleep(80);type('Yumna');await pick('Anak');q('[data-act=fm-save]').click();await sleep(120);` },
  { id: '19-Simpan-2a-Gagal-Form', board: '19-Simpan-2a-Gagal-Form', seed: seed(AZLAN), step: 2,
    js: `${GAGAL('apiAnggotaTambah')}q('[data-act=add]').click();await sleep(80);type('Yumna');await pick('Anak');q('[data-act=fm-save]').click();await sleep(200);` },
  { id: '19-Simpan-2b-Nama-Ganda', board: '19-Simpan-2b-Nama-Ganda', seed: seed(AZLAN), step: 2,
    js: `q('[data-act=add]').click();await sleep(80);type('Azlan');await pick('Anak');q('[data-act=fm-save]').click();await sleep(200);` },
  { id: '19-Simpan-2c-Gagal-Tambah-Cepat', board: '19-Simpan-2c-Gagal-Tambah-Cepat', seed: seed(AZLAN, [L('Binance', 'Exchange crypto', 1), L('Brankas', 'Simpanan fisik', 2)]), step: 3,
    js: `${GAGAL('apiLokasiTambah')}q('[data-act=quick][data-nama=Pluang]').click();await sleep(200);` },
  { id: '19-Simpan-2d-Gagal-Lewati', board: '19-Simpan-2d-Gagal-Lewati', seed: seed(AZLAN, [L('Binance', 'Exchange crypto', 1)]), step: 4,
    js: `${GAGAL('apiSetupSelesai')}q('.su-foot [data-act=next]').click();await sleep(300);` },
  { id: '19-Simpan-2e-Lokasi-Menyimpan', board: '19-Simpan-2e-Lokasi-Menyimpan', seed: seed(AZLAN, BASE), step: 3,
    js: `${TAHAN('apiLokasiTambah')}q('[data-act=quick][data-nama=Bank]').click();await sleep(200);` },
  { id: '01-Setup-5-Persiapan', board: '01-Setup-5-Persiapan', query: 'siap=2' },
  // Beranda tahap A (data contoh src/demo; kosong memakai data nyata tanpa transaksi)
  { id: 'Main', board: 'Main', query: 'demo' },
  { id: 'Main-2a-Per-Aset', board: 'Main-2a-Per-Aset', query: 'demo', js: `q('[data-act=mode][data-mode=aset]').click();await sleep(80);` },
  { id: 'Main-2b-Menu-Anggota', board: 'Main-2b-Menu-Anggota', query: 'demo', js: `q('[data-act=menu]').click();await sleep(80);` },
  { id: 'Main-2c-Satu-Anggota', board: 'Main-2c-Satu-Anggota', query: 'demo', js: `q('[data-act=menu]').click();await sleep(60);document.querySelectorAll('[data-act=opt]')[1].click();await sleep(80);` },
  // Beranda data nyata (tampilan akhir tanpa grafik, "dari bulan lalu", dan kartu Harga): data uji di tools/pixel/real-seeds.mjs
  { id: 'Main-2u-Data-Nyata', board: 'Main-2u-Data-Nyata', seed: SEEDS.awal },
  { id: 'Main-2v-Data-Nyata-Lonceng', board: 'Main-2v-Data-Nyata-Lonceng', seed: SEEDS.lonceng, js: `q('[data-act=bell]').click();await sleep(300);` },
  { id: 'Main-2w-Data-Nyata-Tanpa-Kurs', board: 'Main-2w-Data-Nyata-Tanpa-Kurs', seed: SEEDS.tanpaKurs },
  { id: 'Main-2d-Kosong', board: 'Main-2d-Kosong', seed: { pengaturan: { setup_selesai: 'ya' }, anggota: AZLAN, lokasi: [L('Binance', 'Exchange crypto', 1)] } },
  { id: 'Main-2k-Banyak-Anggota', board: 'Main-2k-Banyak-Anggota', query: 'demo=banyak' },
  { id: 'Main-2l-Banyak-Sisanya', board: 'Main-2l-Banyak-Sisanya', query: 'demo=banyak', js: `document.querySelectorAll('[data-act=row]')[4].click();await sleep(80);` },
  { id: 'Main-2m-Satu-Anggota-Pilih', board: 'Main-2m-Satu-Anggota-Pilih', query: 'demo', js: `q('[data-act=menu]').click();await sleep(60);document.querySelectorAll('[data-act=opt]')[1].click();await sleep(60);document.querySelectorAll('[data-act=row]')[0].click();await sleep(80);` },
  { id: 'Main-2n-Per-Aset-Pilih', board: 'Main-2n-Per-Aset-Pilih', query: 'demo', js: `q('[data-act=mode][data-mode=aset]').click();await sleep(60);document.querySelectorAll('[data-act=row]')[0].click();await sleep(80);` },
  // Animasi Beranda: bekukan pada waktu tertentu setelah klik (board vs aplikasi). Selector kelas dipakai bersama oleh board dan aplikasi.
  { id: 'Main@sorot-baris', board: 'Main', query: 'demo', frames: { act: `document.querySelectorAll('.hf-legend')[1].click();`, at: [0, 80, 150, 300] } },
  { id: 'Main@tampilan-aset', board: 'Main', query: 'demo', frames: { act: `document.querySelector('button[aria-label="Per jenis aset"]').click();`, at: [0, 150, 400, 800, 1200] } },
  { id: 'Main@pilih-anggota', board: 'Main', query: 'demo', frames: { act: `document.querySelector('.br-pilih-btn').click();await new Promise(r=>setTimeout(r,80));document.querySelectorAll('.hf-select-opt')[1].click();`, at: [0, 150, 400, 800, 1200] } },
  { id: 'Main@buka-menu', board: 'Main', query: 'demo', frames: { act: `document.querySelector('.br-pilih-btn').click();`, at: [0, 100, 300] } },
  // Grafik kartu total: titik besar menelusuri garis ke bulan yang diketuk (Nov ke Jun, lalu disela) atau mengikuti jari
  { id: 'Main-2x-Geser-Bulan', board: 'Main-2x-Geser-Bulan', query: 'demo', js: TITIK(40) + `await sleep(700);` },
  { id: 'Main-2y-Nilai-Turun', board: 'Main-2y-Nilai-Turun', query: 'demo=turun' },
  { id: 'Main-2z-Dua-Bulan', board: 'Main-2z-Dua-Bulan', query: 'demo=dua-bulan' },
  { id: 'Main@bawah', board: 'Main', query: 'demo', boardJs: SCROLL, js: SCROLL },
  { id: 'Main-2u@bawah', board: 'Main-2u-Data-Nyata', seed: SEEDS.awal, boardJs: SCROLL, js: SCROLL },
  { id: 'Main@ketuk-juni', board: 'Main', query: 'demo', frames: { act: TITIK(4), at: [0, 100, 200, 350, 500, 700] } },
  { id: 'Main@ketuk-oktober', board: 'Main', query: 'demo', frames: { act: TITIK(76), at: [0, 100, 200, 350] } },
  { id: 'Main@geser-jari', board: 'Main', query: 'demo', frames: { act: TITIK(94) + TITIK(58, 'pointermove'), at: [0, 60, 120, 250] } },
  // Beranda tahap B (banner, lonceng, toast; keadaan awal dari data contoh)
  { id: 'Main-2e-Zakat-Hari-H', board: 'Main-2e-Zakat-Hari-H', query: 'demo=zakat-hari-h' },
  { id: 'Main-2f-Zakat-Terlambat', board: 'Main-2f-Zakat-Terlambat', query: 'demo=zakat-terlambat' },
  { id: 'Main-2g-Zakat-Mendekati', board: 'Main-2g-Zakat-Mendekati', query: 'demo=zakat-mendekati' },
  { id: 'Main-2h-Tersimpan', board: 'Main-2h-Tersimpan', query: 'demo=tersimpan' },
  { id: 'Main-2i-Perhatian', board: 'Main-2i-Perhatian', query: 'demo=perhatian' },
  { id: 'Main-2j-Perhatian-Kosong', board: 'Main-2j-Perhatian-Kosong', query: 'demo=perhatian-kosong' },
  { id: 'Main-2o-Piutang-Hari-H', board: 'Main-2o-Piutang-Hari-H', query: 'demo=piutang-hari-h' },
  { id: 'Main-2p-Piutang-Terlambat', board: 'Main-2p-Piutang-Terlambat', query: 'demo=piutang-terlambat' },
  { id: 'Main-2q-Zakat-Dan-Piutang', board: 'Main-2q-Zakat-Dan-Piutang', query: 'demo=zakat-dan-piutang' },
  { id: 'Main-2r-Perhatian-Zakat-Piutang', board: 'Main-2r-Perhatian-Zakat-Piutang', query: 'demo=perhatian-zakat-piutang' },
  { id: 'Main@buka-lonceng', board: 'Main', query: 'demo', frames: { act: `document.querySelector('.hf-iconbtn').click();`, at: [0, 100, 250, 450] } }
  ,...catatScenarios, ...catatScroll, ...catatActions, ...catatBukti, ...catatLengkap, ...catatBelumPilih, ...catatAngka, ...catatAsetAngka, ...catatPajakGulir, ...berandaFoto, ...catatFrames, ...riwayat, ...riwayatFrames, ...aset, ...asetFrames, ...harga, ...hargaAksi, ...hargaFrames, ...alat, ...master, ...masterFrames, ...pengaturan, ...pengaturanFrames, ...zakat, ...zakatFrames, ...piutang, ...piutangFrames, ...laporan, ...laporanPilih, ...laporanFrames, ...impor, ...gsheet, ...pembaruan, ...gsheetFrames
];

/** Tablet (1024) dan desktop (1440): board WT-* dan WD-* (ukuran sesuai board). Skenario lebar memakai `w`/`h`. */
export const lebar = [
  ['WD-Beranda', 1440, 1307, 'demo=default#/beranda'], ['WT-Beranda', 1024, 1656, 'demo=default#/beranda']
].map(([board, w, h, q]) => ({ id: board, board, w, h, query: q.split('#')[0], hash: '#' + q.split('#')[1] }));
