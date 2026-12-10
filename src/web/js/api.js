/* Jembatan layar ke server. Di Apps Script memanggil fungsi api* lewat google.script.run.
   Di `npm run dev` (tanpa Google) memakai tiruan sederhana di localStorage, hanya agar layar bisa dicoba.
   Aturan sebenarnya ada di src/gas/Master.js dan diuji di tests/gas.test.js; tiruan ini BUKAN logika produksi. */
(function (root) {
  'use strict';
  var run = root.google && root.google.script && root.google.script.run;

  /* Panggilan yang hanya MEMBACA diberi batas waktu (detik): kalau Google tidak menjawab, janji ditolak dengan pesan, jadi layar tidak
     menunggu selamanya. Panggilan yang MENULIS tidak diberi batas: jawabannya bisa datang terlambat padahal datanya sudah tersimpan. */
  var BATAS = { apiAsetCari: 25, apiHargaSeri: 40, apiHargaSegarkan: 60, apiPembaruanCek: 40, apiSheetInfo: 30 };
  function remote(name, args) {
    return new Promise(function (resolve, reject) {
      var t = BATAS[name] ? setTimeout(function () { reject(new Error('Server Google tidak menjawab. Coba lagi sebentar lagi.')); }, BATAS[name] * 1000) : null;
      run.withSuccessHandler(function (r) { clearTimeout(t); resolve(r); })
        .withFailureHandler(function (e) { clearTimeout(t); reject(new Error(String((e && e.message) || e).replace(/^Error:\s*/, ''))); })[name].apply(run, JSON.parse(JSON.stringify(args || []))); // buang nilai undefined: google.script.run menolaknya
    });
  }

  var KEY = 'hf-dev-state', mem = null;
  /* Hanya mode dev: buka halaman dengan ?reset untuk memulai Setup dari awal. */
  if (!run && /[?&]reset\b/.test(root.location ? root.location.search : '')) {
    try { root.localStorage.removeItem(KEY); root.history.replaceState(null, '', root.location.pathname); } catch (e) { /* abaikan */ }
  }
  function load() {
    if (mem) return mem;
    try { mem = JSON.parse(root.localStorage.getItem(KEY)); } catch (e) { mem = null; }
    return (mem = mem || { pengaturan: {}, anggota: [], lokasi: [] });
  }
  function save() { try { root.localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* penyimpanan diblokir: tetap jalan di memori */ } }
  function id(prefix, rows, key) {
    var max = 0; rows.forEach(function (r) { var m = /-(\d+)$/.exec(r[key]); if (m) max = Math.max(max, +m[1]); });
    return prefix + '-' + ('00' + (max + 1)).slice(-3);
  }
  function clean(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function dupe(rows, nama, skip, key) {
    return rows.some(function (r) { return r.aktif !== false && r[key] !== skip && r.nama.toLowerCase() === nama.toLowerCase(); }); // sama seperti Master.js: yang sudah dihapus (aktif tidak) tidak dihitung
  }
  function K_num(x) { return root.HF.kelola ? root.HF.kelola.num(x) : Number(x) || 0; }
  function fail(msg) { return Promise.reject(new Error(msg)); }

  var dev = {
    apiState: function () {
      var s = JSON.parse(JSON.stringify(load()));
      s.aset = s.aset || (root.HF.catalog ? root.HF.catalog.all() : []); s.transaksi = s.transaksi || []; s.piutang = s.piutang || []; s.harga = s.harga || { terakhir: {}, kursSeries: [] }; s.zakatBayar = s.zakatBayar || []; s.snapshot = s.snapshot || []; s.riwayatNilai = s.riwayatNilai || []; return Promise.resolve(s);
    },
    apiTransaksiTambah: function (list) {
      var s = load(); s.transaksi = s.transaksi || []; var ok = [], dup = [], bad = [];
      var ctx = { asetIds: (s.aset || (root.HF.catalog ? root.HF.catalog.all() : [])).map(function (a) { return a.aset_id; }), anggotaIds: s.anggota.map(function (a) { return a.anggota_id; }), lokasiIds: s.lokasi.map(function (a) { return a.lokasi_id; }) };
      list.forEach(function (t) {
        if (s.transaksi.some(function (x) { return x.trx_id === t.trx_id; })) return dup.push(t.trx_id);
        t.status = 'aktif'; ctx.trxList = s.transaksi; var e = root.HF.ledger.validate(t, ctx);
        if (e.length) return bad.push({ trx_id: t.trx_id, error: e[0] });
        s.transaksi.push(t); ok.push(t.trx_id);
      });
      save(); return Promise.resolve({ diterima: ok, duplikat: dup, ditolak: bad });
    },
    /* Koreksi transaksi: aturan sama dengan Repo.js lewat HF.ledger.terapkan (galat jadi penolakan berisi kalimat untuk pengguna). */
    koreksi: function (id, aksi, isi) {
      var s = load(), L = root.HF.ledger; s.transaksi = s.transaksi || [];
      var all = s.aset || (root.HF.catalog ? root.HF.catalog.all() : []);
      var now = new Date(), p2 = function (n) { return ('0' + n).slice(-2); }, stamp = now.getFullYear() + '-' + p2(now.getMonth() + 1) + '-' + p2(now.getDate()) + ' ' + p2(now.getHours()) + ':' + p2(now.getMinutes());
      var r = L.terapkan(s.transaksi, id, aksi, isi, { asetIds: all.map(function (a) { return a.aset_id; }), anggotaIds: s.anggota.map(function (a) { return a.anggota_id; }), lokasiIds: s.lokasi.map(function (a) { return a.lokasi_id; }) }, stamp);
      if (r.error) return fail(L.pesan(r.error));
      var t = s.transaksi.filter(function (x) { return x.trx_id === id; })[0]; Object.keys(r.patch).forEach(function (k) { t[k] = r.patch[k]; });
      save(); return Promise.resolve({ id: id, diubah_pada: stamp });
    },
    apiTransaksiUbah: function (id, isi) { return dev.koreksi(id, 'ubah', isi); },
    apiTransaksiHapus: function (id) { return dev.koreksi(id, 'hapus', null); },
    apiTransaksiPulihkan: function (id) { return dev.koreksi(id, 'pulihkan', null); },
    apiHargaSeri: function () { return Promise.resolve({ seri: {} }); }, // dev tidak punya sumber harga: tanpa riwayat, garis datar
    apiHargaSegarkan: function () { return Promise.resolve({ diperbarui: false, alasan: 'baru' }); },
    apiBootState: function () { return dev.apiState(); },
    apiAnggotaTambah: function (d) {
      var s = load(), nama = clean(d.nama);
      if (!nama) return fail('Nama anggota wajib diisi.');
      if (dupe(s.anggota, nama, null, 'anggota_id')) return fail('Sudah ada anggota bernama "' + nama + '".');
      var pertama = !s.anggota.some(function (a) { return a.is_pengelola; }), hub = pertama ? 'Diri sendiri' : clean(d.hubungan);
      if (!pertama && (!hub || hub === 'Diri sendiri')) return fail('Pilih hubungan dengan Anda.');
      var a = { anggota_id: id('PM', s.anggota, 'anggota_id'), nama: nama, hubungan: hub, is_pengelola: pertama, aktif: true };
      s.anggota.push(a); save(); return Promise.resolve(a);
    },
    /* Zakat: aturan sama dengan src/gas/Zakat.js lewat HF.zakatBayar. */
    apiZakatBayar: function (d, trxId) {
      var s = load(), n = new Date(), p2 = function (x) { return ('0' + x).slice(-2); }, now = n.getFullYear() + '-' + p2(n.getMonth() + 1) + '-' + p2(n.getDate()) + ' ' + p2(n.getHours()) + ':' + p2(n.getMinutes());
      var st = { transaksi: s.transaksi || [], aset: s.aset || root.HF.catalog.all(), anggota: s.anggota, lokasi: s.lokasi, pengaturan: s.pengaturan || {}, zakatBayar: s.zakatBayar || [] };
      var r = root.HF.zakatBayar.buat(st, d, { hariIni: now.slice(0, 10), jam: now.slice(11), now: now, trxId: trxId });
      if (r.error) return fail(r.error);
      s.zakatBayar = st.zakatBayar.concat([r.bayar]); if (r.trx) { s.transaksi = st.transaksi.concat([r.trx]); }
      save(); return Promise.resolve(r);
    },
    /* Piutang: aturan sama dengan src/gas/Piutang.js lewat HF.piutangCatat. */
    piutangO: function (trxId) { var n = new Date(), p2 = function (x) { return ('0' + x).slice(-2); }, now = n.getFullYear() + '-' + p2(n.getMonth() + 1) + '-' + p2(n.getDate()) + ' ' + p2(n.getHours()) + ':' + p2(n.getMinutes()); return { hariIni: now.slice(0, 10), jam: now.slice(11), now: now, trxId: trxId }; },
    piutangS: function () { var s = load(); s.transaksi = s.transaksi || []; s.piutang = s.piutang || []; return { s: s, st: { transaksi: s.transaksi, aset: s.aset || root.HF.catalog.all(), anggota: s.anggota, lokasi: s.lokasi, piutang: s.piutang } }; },
    apiPiutangTambah: function (d, trxId) {
      var x = dev.piutangS(), r = root.HF.piutangCatat.tambah(x.st, d, dev.piutangO(trxId)); if (r.error) return fail(r.error);
      x.s.piutang.push(r.piutang); x.s.transaksi.push(r.trx); save(); return Promise.resolve(r);
    },
    apiPiutangTerima: function (id, jumlah, lokasiId, trxId) {
      var x = dev.piutangS(), r = root.HF.piutangCatat.terima(x.st, id, jumlah, lokasiId, dev.piutangO(trxId)); if (r.error) return fail(r.error);
      x.s.transaksi.push(r.trx); if (r.patch) x.s.piutang.forEach(function (p) { if (p.piutang_id === id) Object.assign(p, r.patch); }); save(); return Promise.resolve(r);
    },
    apiPiutangRencana: function (id, d) {
      var x = dev.piutangS(), r = root.HF.piutangCatat.rencana(x.st, id, d, dev.piutangO('')); if (r.error) return fail(r.error);
      x.s.piutang.forEach(function (p) { if (p.piutang_id === id) Object.assign(p, r.patch); }); save(); return Promise.resolve(r);
    },
    /* Import / Export di dev: aturan sama (HF.impor); file export dev berupa CSV karena .xlsx dibuat Google di server. */
    apiImpor: function (book, opt) {
      var st = load(), n = new Date(), p2 = function (x) { return ('0' + x).slice(-2); }, now = n.getFullYear() + '-' + p2(n.getMonth() + 1) + '-' + p2(n.getDate()) + ' ' + p2(n.getHours()) + ':' + p2(n.getMinutes());
      st.aset = st.aset || root.HF.catalog.all(); st.transaksi = st.transaksi || []; st.riwayatNilai = st.riwayatNilai || [];
      var h = root.HF.impor.analisis(st, book, opt || {}); if (h.masalah) return fail('Ini bukan template Hartafolio.');
      var r = root.HF.impor.baris(st, h, { now: now, batch: (opt && opt.batch) || 'DEV', opsi: opt || {} });
      st.anggota = (st.anggota || []).concat(r.anggota); st.lokasi = (st.lokasi || []).concat(r.lokasi);
      st.aset = st.aset.concat(r.aset); st.transaksi = st.transaksi.concat(r.trx); st.riwayatNilai = st.riwayatNilai.concat(r.nilai);
      st.harga = st.harga || { terakhir: {}, kursSeries: [] }; r.harga.forEach(function (x) { st.harga.terakhir[x.aset_id] = x; });
      st.pengaturan.impor_terakhir = (opt && opt.batch) + '|' + now; save();
      return Promise.resolve({ batch: opt && opt.batch, trx: r.trx.length, nilai: r.nilai.length, aset: r.aset.length, anggota: r.anggota.length, lokasi: r.lokasi.length, saldoAwal: r.trx.filter(function (t) { return t.jenis === 'Saldo awal'; }).length, gagal: r.gagal });
    },
    apiImporUrungkan: function (batch) {
      var st = load(), n = 0; (st.transaksi || []).forEach(function (t) { if (String(t.trx_id).indexOf('-IM' + batch) >= 0 && t.status !== 'dihapus') { t.status = 'dihapus'; n++; } });
      var m = (st.riwayatNilai || []).filter(function (r) { return r.anggota_id === 'IMPOR-' + batch; }).length; st.riwayatNilai = (st.riwayatNilai || []).filter(function (r) { return r.anggota_id !== 'IMPOR-' + batch; });
      var waktu = String((st.pengaturan || {}).impor_terakhir || '').split('|')[1]; st.pengaturan = st.pengaturan || {}; st.pengaturan.impor_batal = String(st.pengaturan.impor_batal || '').split(',').filter(Boolean).concat([batch]).join(','); var pakai = function (k1, k2, v) { return (st.transaksi || []).some(function (t) { return t.status !== 'dihapus' && (t[k1] === v || t[k2] === v); }); };
      (st.anggota || []).forEach(function (a) { if (a.dibuat_pada === waktu && !a.is_pengelola && !pakai('anggota_id', 'anggota_tujuan_id', a.anggota_id)) a.aktif = false; });
      (st.lokasi || []).forEach(function (l) { if (l.dibuat_pada === waktu && !pakai('lokasi_id', 'lokasi_tujuan_id', l.lokasi_id)) l.aktif = false; });
      save(); return Promise.resolve({ batch: batch, baris: n + m });
    },
    apiPembaruanCek: function () { return Promise.resolve({ sekarang: { versi: 1, tanggal: '2026-12-01' }, terbaru: { versi: 1, tanggal: '2026-12-01', catatan: [] }, editor: '#' }); },
    apiPdf: function (html, nama) { return Promise.resolve({ file: nama + '.html', mime: 'text/html', data: root.btoa(unescape(encodeURIComponent(html))), ukuran: '1 KB' }); }, // dev: HTML apa adanya (PDF dibuat Google)
    apiSheetInfo: function () { return Promise.resolve({ nama: 'Hartafolio · Keluarga (dev)', url: '#' }); },
    apiZakatBatal: function (id) {
      var s = load(), r = root.HF.zakatBayar.batal({ zakatBayar: s.zakatBayar || [] }, id);
      if (r.error) return fail(r.error);
      s.zakatBayar.forEach(function (b) { if (b.bayar_id === id) b.status = 'dihapus'; });
      (s.transaksi || []).forEach(function (t) { if (r.trxId && t.trx_id === r.trxId) t.status = 'dihapus'; });
      save(); return Promise.resolve({ id: id });
    },
    apiPengaturanUbah: function (kunci, nilai) {
      var s = load(), v = String(nilai == null ? '' : nilai).trim();
      if (kunci === 'nisab_emas_gram' || kunci === 'nisab_perak_gram') { var n = /^\d+([.,]\d{1,3})?$/.test(v) ? parseFloat(v.replace(',', '.')) : NaN; if (!(n >= 1 && n <= 100000)) return fail('Isi nishob dengan angka gram, mis. 85 atau 595.'); v = String(n); }
      else if (kunci === 'mata_uang_kedua') { if (['', 'USD', 'SGD', 'EUR', 'GBP', 'JPY'].indexOf(v) < 0) return fail('Mata uang kedua tidak dikenal.'); }
      else if (kunci === 'pengingat_zakat') { if (v !== 'tidak' && !/^[01]{5}$/.test(v)) return fail('Pilihan pengingat tidak dikenal.'); }
      else return fail('Pengaturan tidak dikenal.');
      s.pengaturan = s.pengaturan || {}; s.pengaturan[kunci] = v; save(); return Promise.resolve(v);
    },
    apiAnggotaUbah: function (aid, p) {
      var s = load(), a = s.anggota.filter(function (x) { return x.anggota_id === aid; })[0];
      if (!a) return fail('Anggota tidak ditemukan.');
      var nama = clean(p.nama);
      if (!nama) return fail('Nama anggota wajib diisi.');
      if (dupe(s.anggota, nama, aid, 'anggota_id')) return fail('Sudah ada anggota bernama "' + nama + '".');
      a.nama = nama; if (!a.is_pengelola && p.hubungan) a.hubungan = clean(p.hubungan);
      save(); return Promise.resolve(a);
    },
    apiLokasiTambah: function (d) {
      var s = load(), nama = clean(d.nama);
      if (!nama) return fail('Nama lokasi wajib diisi.');
      if (!clean(d.jenis)) return fail('Pilih jenis lokasi.');
      if (dupe(s.lokasi, nama, null, 'lokasi_id')) return fail('Sudah ada lokasi bernama "' + nama + '".');
      var l = { lokasi_id: id('LK', s.lokasi, 'lokasi_id'), nama: nama, jenis: clean(d.jenis), aktif: true };
      s.lokasi.push(l); save(); return Promise.resolve(l);
    },
    apiLokasiUbah: function (lid, p) {
      var s = load(), l = s.lokasi.filter(function (x) { return x.lokasi_id === lid; })[0];
      if (!l) return fail('Lokasi tidak ditemukan.');
      var nama = clean(p.nama);
      if (!nama) return fail('Nama lokasi wajib diisi.');
      if (dupe(s.lokasi, nama, lid, 'lokasi_id')) return fail('Sudah ada lokasi bernama "' + nama + '".');
      l.nama = nama; l.jenis = clean(p.jenis) || l.jenis; save(); return Promise.resolve(l);
    },
    apiAnggotaHapus: function (aid) {
      var s = load(), a = s.anggota.filter(function (x) { return x.anggota_id === aid; })[0];
      if (!a) return fail('Anggota tidak ditemukan.');
      if (a.is_pengelola) return fail('Pengelola tidak bisa dihapus.');
      a.aktif = false; save(); return Promise.resolve(true);
    },
    apiLokasiHapus: function (lid) {
      var s = load(), l = s.lokasi.filter(function (x) { return x.lokasi_id === lid; })[0];
      if (!l) return fail('Lokasi tidak ditemukan.');
      l.aktif = false; save(); return Promise.resolve(true);
    },
    apiAsetTambah: function (d) {
      var s = load(); s.aset = s.aset || (root.HF.catalog ? root.HF.catalog.all() : []);
      var nama = clean(d.nama); if (!nama) return fail('Nama aset wajib diisi.');
      if (s.aset.some(function (a) { return a.nama.toLowerCase() === nama.toLowerCase(); })) return fail('Sudah ada aset bernama "' + nama + '".');
      var a = { aset_id: id('AS', s.aset, 'aset_id'), simbol: nama, nama: nama, kelas: d.kelas, bentuk: 'Fisik', satuan: d.satuan, gram_per_unit: null, mata_uang_harga: 'IDR', sumber_harga: 'manual', kunci_manual: true, status: 'aktif' };
      s.aset.push(a); s.harga = s.harga || { terakhir: {}, kursSeries: [] };
      if (K_num(d.harga) > 0) s.harga.terakhir[a.aset_id] = { harga: K_num(d.harga), mata_uang: 'IDR', sumber: 'manual', status: 'manual', waktu: dev.stamp() };
      save(); return Promise.resolve(a);
    },
    /* Kelola aset: aturan sama dengan src/gas/AsetKelola.js lewat HF.kelola (cekStatus, mataManual, namaSimpan). */
    asetCari: function (aid) { var s = load(); s.aset = s.aset || root.HF.catalog.all(); return { s: s, a: s.aset.filter(function (x) { return x.aset_id === aid; })[0] }; },
    apiAsetUbah: function (aid, d) {
      var c = dev.asetCari(aid), s = c.s, a = c.a, K = root.HF.kelola;
      if (!a || a.status === 'dihapus') return fail('Aset tidak ditemukan.');
      var nama = clean(d.nama); if (!nama) return fail('Nama aset wajib diisi.');
      if (d.otomatis && (!K.canAuto(a) || a.sumber_harga === 'tetap')) return fail('Aset ini tidak punya sumber harga otomatis.');
      var simpan = K.namaSimpan({ id: a.aset_id, a: K.lab(a), nama: a.nama }, nama);
      if (s.aset.some(function (x) { return x.aset_id !== aid && x.status !== 'dihapus' && (K.lab(x).toLowerCase() === nama.toLowerCase() || x.nama.toLowerCase() === simpan.toLowerCase()); })) return fail('Sudah ada aset bernama "' + nama + '".');
      if (d.kelas !== undefined || d.gram !== undefined) { // jenis token (sama dengan AsetKelola_jenis_ di server)
        if (a.sumber_harga !== 'coingecko') return fail('Jenis hanya bisa diubah untuk token crypto.');
        var kl = clean(d.kelas === undefined ? a.kelas : d.kelas), gr = K.num(d.gram), lg = kl === 'Emas' || kl === 'Perak';
        if (['Crypto', 'Emas', 'Perak'].indexOf(kl) < 0) return fail('Pilih Crypto, Emas, atau Perak.');
        if (lg && !(gr > 0) && !(a.gram_per_unit > 0)) return fail('Isi setara gram per token.');
        if (lg && gr > 0) a.gram_per_unit = gr;
        if (kl !== a.kelas) {
          var lama = a.kategori_zakat || root.HF.catalog.zakatKategori(a), baru = root.HF.catalog.zakatKategori({ kelas: kl });
          a.kelas = kl; a.kategori_zakat = baru; if (lama !== baru) { a.kategori_zakat_lama = lama; a.jenis_berlaku = dev.stamp().slice(0, 10); }
        }
      }
      s.harga = s.harga || { terakhir: {}, kursSeries: [] };
      var harga = K.num(d.harga);
      if (!d.otomatis && !(harga > 0) && !(s.harga.terakhir[aid] && s.harga.terakhir[aid].harga > 0)) return fail('Isi harga per ' + a.satuan + '.');
      if (simpan !== a.nama) { a.nama = simpan; if (a.bentuk !== 'Fisik' && a.sumber_harga !== 'manual') a.simbol = simpan; }
      a.kunci_manual = !d.otomatis;
      if (!d.otomatis && harga > 0) s.harga.terakhir[aid] = { harga: harga, mata_uang: K.mataManual(a), sumber: 'manual', status: 'manual', waktu: dev.stamp() };
      if (!d.otomatis && harga > 0 && a.sumber_harga === 'kurs' && (a.kode_sumber || 'USD') === 'USD') { // Dolar AS: kurs seluruh aplikasi dibaca dari seri USDIDR (sama dengan server)
        var w = dev.stamp(); s.harga.kursSeries = (s.harga.kursSeries || []).concat([{ waktu: w, harga: harga }]);
        s.harga.terakhir.USDIDR = { harga: harga, mata_uang: 'IDR', sumber: 'manual', status: 'manual', waktu: w };
      }
      save(); return Promise.resolve(a);
    },
    apiAsetStatus: function (aid, aksi) {
      var c = dev.asetCari(aid), K = root.HF.kelola, a = c.a;
      if (!a) return fail('Aset tidak ditemukan.');
      var st = K.stats({ transaksi: c.s.transaksi || [], piutang: c.s.piutang || [] });
      var e = K.cekStatus({ a: K.lab(a), own: !!st.held[aid], n: st.jml[aid] || 0 }, a.status || 'aktif', aksi);
      if (e) return fail(e);
      a.status = aksi === 'tampilkan' ? 'aktif' : (aksi === 'sembunyikan' ? 'tersembunyi' : 'dihapus'); save(); return Promise.resolve(a);
    },
    apiAsetKatalogTambah: function (aid) {
      var c = dev.asetCari(aid), cat = root.HF.catalog.katalog().filter(function (x) { return x.aset_id === aid; })[0];
      if (!cat) return fail('Aset tidak ada di katalog.');
      if (c.a && c.a.status !== 'dihapus' && c.a.status !== 'tersembunyi') return fail(cat.simbol + ' sudah ada di daftar.');
      if (c.a) { c.a.status = 'aktif'; c.a.kunci_manual = false; } else c.s.aset.push(cat);
      save(); return Promise.resolve(c.a || cat);
    },
    /* Dev: tidak ada pengambil harga, jadi tambah dari pencarian tidak mengecek harga (di Google ditolak bila harga belum bisa diambil). Saham: daftar tetap saja (Yahoo butuh server). */
    apiAsetCari: function (tipe, q) { var s = load(); return Promise.resolve(tipe === 'saham' ? root.HF.populer.cariTetap(q, 'Saham', s.aset || root.HF.catalog.all()) : []); },
    apiAsetCariTambah: function (pilih) {
      var c = dev.asetCari('-'), s = c.s, P = root.HF.populer, k = String(pilih && pilih.key || '');
      var ada = s.aset.filter(function (x) { return k && P.kunci(x) === k; })[0];
      if (ada && ada.status === 'aktif') return fail(ada.simbol + ' sudah ada di daftar.');
      if (ada) { ada.status = 'aktif'; ada.kunci_manual = false; save(); return Promise.resolve(ada); }
      var b = P.jadiAset(pilih); if (!b) return fail('Aset tidak dikenal.');
      if (s.aset.some(function (x) { return x.status !== 'dihapus' && (x.simbol.toLowerCase() === b.simbol.toLowerCase() || x.nama.toLowerCase() === b.nama.toLowerCase()); })) return fail('Sudah ada aset bernama "' + b.nama + '".');
      var kat = root.HF.catalog.katalog().filter(function (x) { return P.kunci(x) === k; })[0];
      b.aset_id = kat ? kat.aset_id : id('AS', s.aset, 'aset_id'); b.dibuat_pada = dev.stamp(); s.aset.push(b); save(); return Promise.resolve(b);
    },
    stamp: function () { var n = new Date(), p2 = function (x) { return ('0' + x).slice(-2); }; return n.getFullYear() + '-' + p2(n.getMonth() + 1) + '-' + p2(n.getDate()) + ' ' + p2(n.getHours()) + ':' + p2(n.getMinutes()); },
    apiBuktiUnggah: function (trxId) { return Promise.resolve({ url: 'https://drive.google.com/file/d/dev-' + trxId + '/view' }); },
    apiSetupSelesai: function () {
      var s = load(); s.pengaturan.setup_selesai = 'ya'; save(); return Promise.resolve(true);
    }
  };

  function call(name) {
    var args = Array.prototype.slice.call(arguments, 1);
    var p = run ? remote(name, args) : dev[name].apply(null, args);
    return root.HF.sibuk ? root.HF.sibuk.bungkus(p) : p; // umpan balik menunggu (sibuk.js)
  }
  root.HF = root.HF || {};
  root.HF.api = { call: call, isDev: !run, resetDev: function () { mem = null; try { root.localStorage.removeItem(KEY); } catch (e) { /* abaikan */ } } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
