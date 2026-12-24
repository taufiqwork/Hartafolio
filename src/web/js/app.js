/* Shell aplikasi Hartafolio: rute, bottom bar 5 tab, tombol Catat. Isi layar dibangun per tahap (docs/BUILD_PLAN.md). */
(function () {
  'use strict';
  var ic = HF.icon;

  // Tab sesuai mockup hi-fi: Beranda, Aset, [+ Catat], Riwayat, Alat (ikon kunci inggris).
  var TABS = [
    { id: 'beranda', label: 'Beranda', icon: 'house' },
    { id: 'aset', label: 'Aset', icon: 'grid' },
    { id: 'catat', add: true, label: 'Catat transaksi' },
    { id: 'riwayat', label: 'Riwayat', icon: 'receipt' },
    { id: 'alat', label: 'Alat', icon: 'wrench' }
  ];
  var TITLES = { pembaruan: 'Pembaruan aplikasi', gsheet: 'Google Sheet', impor: 'Import / Export', laporan: 'Laporan', bulan: 'Rincian bulan', piutang: 'Piutang', zakat: 'Zakat mal', nishob: 'Nishob', beranda: 'Beranda', aset: 'Aset', riwayat: 'Riwayat', alat: 'Alat', catat: 'Catat transaksi', 'saldo-awal': 'Catat transaksi', harga: 'Harga aset', anggota: 'Anggota', lokasi: 'Lokasi' };

  var bulanP = null, ubahId = null; // #/ubah/<trx_id>: layar Ubah transaksi (bagian dari alur Riwayat)
  function route() {
    var h = (location.hash || '#/beranda').replace(/^#\//, '');
    if (/^ubah\//.test(h)) { ubahId = decodeURIComponent(h.slice(5)); return 'ubah'; }
    if (h === 'pengingat') return 'zakat';
    if (h === 'kelola') return 'harga'; // alamat lama Kelola aset: sekarang satu layar dengan Harga aset
    if (/^bulan\//.test(h)) { bulanP = decodeURIComponent(h.slice(6)); return 'bulan'; } // #/bulan/2026-10: rincian satu bulan (Laporan) // Alat › Pengingat zakat: Zakat mal dengan lembar Pengingat terbuka (board 08-Zakat-2i)
    return TITLES[h] ? h : 'beranda';
  }

  function nav(current) {
    return '<nav class="hf-nav" aria-label="Menu utama">' + TABS.map(function (t) {
      if (t.add) return '<a href="#/catat" aria-label="' + t.label + '"><span class="hf-add">' + ic('clipboardPen') + '</span>Catat</a>';
      return '<a href="#/' + t.id + '"' + (t.id === current ? ' aria-current="page"' : '') + '>' + ic(t.icon) + t.label + '</a>';
    }).join('') + '</nav>';
  }

  /* Parameter alamat. Di Google, alamat asli tidak terlihat dari dalam halaman, jadi doGet menyuntikkannya ke window.HF_PARAMS. */
  function param(name) {
    var p = window.HF_PARAMS || {};
    if (p[name] !== undefined && p[name] !== null) return p[name];
    var m = new RegExp('[?&]' + name + '(?:=([\\w-]*))?(?:&|$)').exec(location.search);
    return m ? (m[1] || '') : null;
  }
  var demoParam = param('demo'), berandaData = demoParam === null ? null : HF.demo.get(demoParam); // ?demo = data contoh (src/demo)

  /* Data tidak bisa dimuat: board 00-Splash-2a-Terputus. Coba lagi mengulang muat (sebelum shell: apiBootState; sesudahnya: layar yang sama). */
  var shellJalan = false;
  function putus(el, e) { if (window.console) console.warn('Gagal memuat:', e && e.message); el.innerHTML = HF.setup.splashPutus(); }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-act="coba-lagi"]'); if (!b) return; if (shellJalan) render(); else mulaiBoot(); });
  var lastTab = 'beranda', appState = null, loadSeq = 0; // loadSeq: data yang telat tiba tidak boleh menimpa layar yang sudah berganti (mis. Setup yang dibuka lagi)
  /* Beranda dari data nyata: hanya yang benar-benar ada di Sheet (tanpa grafik, persen "dari bulan lalu", dan kartu Harga terkini; ketiganya menunggu sumber harga, Tahap 6). */
  function berandaNyata(s) { var d = HF.beranda.fromState(s, {}); return d ? Object.assign(d, HF.hargaTerkini.kartu(s, hargaSeri || {})) : d; } // d kosong (belum ada aset) tetap kosong
  /* Catat transaksi: layar penuh di atas shell. Data contoh (?demo) atau data nyata dari apiState. */
  /* Unggah foto bukti di belakang layar. Gagal = toast dengan Coba lagi (foto ditahan di memori selama aplikasi terbuka). */
  function unggah(id, photo) {
    HF.api.call('apiBuktiUnggah', id, { nama: photo.nama, mime: photo.mime, base64: photo.base64 }).then(function () {
      flash({ text: 'Foto terunggah' });
    }).catch(function (e) {
      if (window.console) console.warn('Unggah foto gagal:', e && e.message);
      flash({ text: 'Foto belum terunggah. Transaksi sudah tersimpan.', act: 'Coba lagi', on: function () { unggah(id, photo); } });
    });
  }
  /* Toast setelah Catat menyimpan: tampil di tab yang akan dibuka (Beranda atau Riwayat). */
  var hargaToast = null; // toast untuk Harga aset (layar tanpa flash): dipasang saat layarnya dibuka lagi
  function flash(t) { if (lastTab === 'harga') { hargaToast = t.text; return; } (lastTab === 'riwayat' ? HF.riwayatScreen : lastTab === 'aset' ? HF.asetScreen : lastTab === 'alat' ? HF.alatScreen : HF.berandaScreen).flash(t); }
  /* Koreksi data nyata (Ubah, Hapus, Pulihkan): aturan yang sama dengan server dicek di perangkat dulu (jawaban cepat, tanpa menunggu Google),
     lalu layar langsung diperbarui dan server dikirimi; bila server menolak atau gagal, data dimuat ulang dari Sheet. */
  function koreksiLokal(id, aksi, isi) {
    var s = appState; if (!s) return { error: 'Data belum dimuat. Coba lagi sebentar.' };
    var r = HF.ledger.terapkan(s.transaksi || [], id, aksi, isi, { asetIds: (s.aset || []).map(function (a) { return a.aset_id; }), anggotaIds: s.anggota.map(function (a) { return a.anggota_id; }), lokasiIds: s.lokasi.map(function (a) { return a.lokasi_id; }) }, (s.serverWaktu || '').slice(0, 16));
    if (r.error) return { error: HF.ledger.pesan(r.error) };
    s.transaksi = s.transaksi.map(function (t) { return t.trx_id === id ? Object.assign({}, t, r.patch) : t; });
    return { ok: true };
  }
  function kirimKoreksi(api, id, aksi, isi) {
    var c = koreksiLokal(id, aksi, isi); if (c.error) return Promise.reject(new Error(c.error));
    return HF.api.call(api, id, isi).catch(function (e) { appState = null; throw e; }); // ditolak server: muat ulang dari Sheet agar layar sama dengan Sheet
  }
  var riwayatAksi = {
    ubah: function (id) { location.hash = '#/ubah/' + encodeURIComponent(id); },
    hapus: function (id) { return kirimKoreksi('apiTransaksiHapus', id, 'hapus', null); },
    pulihkan: function (id) { return kirimKoreksi('apiTransaksiPulihkan', id, 'pulihkan', null); }
  };
  var catatMulai = null, hargaSeri = null, hargaDari = 'alat', hargaMulai = null, nishobDari = 'alat', zakatDari = 'alat', piutangDari = 'alat', laporanDari = 'alat'; // catatMulai: 'awal' = langsung Catat saldo awal; hargaDari: layar yang membuka Harga aset; hargaMulai: { buka: aset_id yang lembarnya langsung terbuka, ui: { own } }
  var catatAset = null; // aset yang langsung terpilih di Catat saldo awal (dari Harga aset dan tab Aset)
  function saldoAwal(n) { catatMulai = 'awal'; catatAset = n || null; location.hash = '#/catat'; }
  var tokoHapus = null; // id transaksi yang baru dihapus dari layar Ubah: Riwayat menampilkan toast Pulihkan
  function openCatat(ubah) {
    var el = document.getElementById('app'), mulai = ubah ? 'ubah' : (demoParam !== null ? (param('mulai') || 'beli') : (catatMulai || 'beli')), baris = null;
    var awalAset = catatAset; catatMulai = null; catatAset = null;
    function simpanBaru(ctx) {
      return function (res, vm, c, photo, st, opt) {
        if (res.error) return;
        var lanjut = !!(opt && opt.lanjut); // Simpan & tambah aset lain: tetap di Catat
        var done = HF.catatSave.submit(res.rows, ctx.demo);
        // Perbarui data lokal langsung (Beranda dan Catat berikutnya tidak menunggu Google); ditolak server = muat ulang nanti.
        if (appState && done.rows) appState.transaksi = (appState.transaksi || []).concat(done.rows.map(function (t) { return Object.assign({ status: 'aktif' }, t); }));
        else appState = null;
        done.then(function (r) { if ((r.ditolak || []).length) appState = null; }).catch(function () { /* tetap di antrean perangkat; data lokal sudah mencakupnya */ });
        if (photo && !ctx.demo) done.then(function (r) { if (!(r.ditolak || []).length) unggah(r.utama, photo); });
        done.then(function (r) { if ((r.ditolak || []).length) flash({ text: 'Transaksi ditolak server: ' + (/saldo/.test(r.ditolak[0].error) ? 'saldo tidak cukup.' : r.ditolak[0].error) }); })
          .catch(function () { flash({ text: 'Transaksi belum terkirim. Tersimpan di perangkat, dikirim ulang saat aplikasi dibuka.' }); });
        if (lanjut) return { ok: true };
        flash(ctx.demo ? { text: 'Contoh: ' + vm.fJ + ' ' + (vm.fA || '') + ' tidak masuk ke Sheet' } : { text: vm.awal ? 'Saldo awal ' + vm.fA + ' tersimpan' : vm.fJ + ' ' + (vm.fA || '') + ' ' + vm.q + ' tersimpan', act: 'Lihat' });
        location.hash = '#/' + lastTab;
      };
    }
    /* Ubah transaksi nyata: dicek di perangkat (aturan sama dengan server), layar langsung diperbarui, lalu dikirim. Ditolak = tetap di form dengan alasannya. */
    function simpanUbah(res, vm, c, photo, st) {
      if (res.error) return;
      var id = baris.trx_id, isi = Object.assign({}, res.rows[0], { nomor: (st && st.nota) || '' }), extra = res.rows.slice(1);
      HF.catatCtx.kursUbah(isi, baris); // kurs tidak disentuh: sumber, tanggal, waktu lama tetap; kurs diganti: kurs_waktu = jam perubahan
      var k = koreksiLokal(id, 'ubah', isi); if (k.error) return { error: k.error };
      HF.api.call('apiTransaksiUbah', id, isi).then(function () {
        if (extra.length) { var d = HF.catatSave.submit(extra, false); if (appState && d.rows) appState.transaksi = appState.transaksi.concat(d.rows.map(function (t) { return Object.assign({ status: 'aktif' }, t); })); }
        if (photo) unggah(id, photo);
      }).catch(function (e) { appState = null; flash({ text: 'Perubahan belum tersimpan: ' + ((e && e.message) || 'coba lagi') }); });
      flash({ text: 'Perubahan disimpan · saldo dihitung ulang' });
      location.hash = '#/riwayat';
    }
    function hapusDariUbah() {
      var k = koreksiLokal(baris.trx_id, 'hapus', null); if (k.error) return { error: k.error };
      HF.api.call('apiTransaksiHapus', baris.trx_id).catch(function (e) { appState = null; flash({ text: 'Hapus belum tersimpan: ' + ((e && e.message) || 'coba lagi') }); });
      tokoHapus = baris.trx_id; location.hash = '#/riwayat';
    }
    function go(ctx, init) {
      HF.catatScreen.mount(el, { ctx: ctx, mulai: mulai, init: init,
        onClose: function () { location.hash = '#/' + lastTab; },
        onLokasi: ctx.demo ? null : function (nama, jenis) { return HF.api.call('apiLokasiTambah', { nama: nama, jenis: jenis }); },
        onAset: ctx.demo ? null : function (d) { return HF.api.call('apiAsetTambah', d); },
        net: ctx.demo ? null : HF.cariNet,
        onCari: ctx.demo ? null : function (p) { appState = null; return HF.api.call('apiAsetCariTambah', p); }, // aset baru: layar lain (Harga aset, Aset) memuat ulang daftar
        onSave: ubah && !ctx.demo ? simpanUbah : simpanBaru(ctx),
        onHapus: ubah ? (ctx.demo ? function () { location.hash = '#/riwayat'; } : hapusDariUbah) : null });
    }
    if (demoParam !== null) return go(HF.demo.catat());
    function ready(s) {
      appState = s;
      var now = HF.catatCtx.nowOf();
      if (!ubah) { var c0 = HF.catatCtx.fromState(s, now); return go(c0, mulai === 'awal' && awalAset && c0.assets[awalAset] ? { fA: awalAset } : undefined); }
      baris = (s.transaksi || []).filter(function (t) { return t.trx_id === ubahId && t.status !== 'dihapus'; })[0];
      var ctx = baris && ['Beli', 'Jual', 'Masuk', 'Keluar', 'Pindah'].indexOf(baris.jenis) >= 0 && !baris.link_id ? HF.catatCtx.forUbah(s, baris, now) : null;
      if (!ctx) { flash({ text: 'Transaksi ini tidak bisa diubah. Aset, anggota, atau lokasinya sudah tidak ada, atau jenisnya belum didukung.' }); location.hash = '#/riwayat'; return; }
      go(ctx, HF.catatCtx.stateOfTrx(baris, ctx));
    }
    if (appState) ready(appState); else HF.api.call('apiState').then(ready).catch(function (e) { putus(el, e); });
  }

  /* Riwayat: data contoh (?demo=keadaan) atau data nyata dari apiState (transaksi + anggota, lokasi, aset). */
  function renderRiwayat() {
    var el = document.getElementById('app'), seq = ++loadSeq;
    document.title = 'Riwayat · Hartafolio';
    if (demoParam !== null) { var g = HF.riwayatDemo.get(demoParam); return HF.riwayatScreen.mount(el, { data: g.data, ui: g.ui, saved: g.saved, real: false, on: { ubah: riwayatAksi.ubah } }, nav('riwayat')); }
    var ready = function (s) {
      appState = s;
      if (route() !== 'riwayat' || seq !== loadSeq) return;
      var now = new Date(), hari = now.getFullYear() + '-' + ('0' + (now.getMonth() + 1)).slice(-2) + '-' + ('0' + now.getDate()).slice(-2);
      var toast = tokoHapus; tokoHapus = null;
      HF.riwayatScreen.mount(el, { data: HF.riwayat.fromState(s, { hariIni: (s.serverWaktu || '').slice(0, 10) || hari }), real: true, on: riwayatAksi, ui: toast ? { toast: toast } : null }, nav('riwayat'));
    };
    if (appState) return ready(appState);
    el.innerHTML = HF.setup.splash();
    HF.api.call('apiState').then(ready).catch(function (e) { putus(el, e); });
  }

  /* Riwayat harga (garis tren, perubahan 24 jam): dimuat sekali untuk semua layar; ok = perbarui layar yang memintanya di tempat. Gagal = dicoba lagi saat layar dibuka lagi. */
  var seriJanji = null;
  function muatSeri(ok) {
    if (hargaSeri || demoParam !== null) return;
    seriJanji = seriJanji || HF.api.call('apiHargaSeri').then(function (x) { hargaSeri = (x || {}).seri || {}; });
    seriJanji.then(ok).catch(function () { seriJanji = null; });
  }

  /* Aset: data contoh (?demo=keadaan) atau data nyata dari apiState (posisi dari saldo x harga). */
  function renderAset() {
    var el = document.getElementById('app'), seq = ++loadSeq;
    document.title = 'Aset · Hartafolio';
    // saldoAwal: kartu "belum punya saldo"; atur: buka Harga aset, langsung ke lembar satu aset atau ke Semua aset (yang belum dimiliki tidak tampil di Dimiliki)
    var on = { saldoAwal: saldoAwal, atur: function (id) { hargaMulai = id ? { buka: id } : { ui: { own: false } }; location.hash = '#/harga'; } };
    if (demoParam !== null) { var g = HF.asetDemo.get(demoParam); return HF.asetScreen.mount(el, { data: g.data, ui: g.ui, saved: g.saved, real: false, on: on }, nav('aset')); }
    var ready = function (s) {
      appState = s;
      if (route() !== 'aset' || seq !== loadSeq) return;
      var data = function () { return HF.aset.fromState(appState, { harga: HF.hargaAset.ringkas(HF.hargaAset.fromState(appState, hargaSeri || {})) }); };
      HF.asetScreen.mount(el, { data: data(), real: true, on: on }, nav('aset'));
      muatSeri(function () { if (route() === 'aset' && seq === loadSeq && appState) HF.asetScreen.update(data()); }); // perubahan 24 jam di lembar rincian
    };
    if (appState) return ready(appState);
    el.innerHTML = HF.setup.splash();
    HF.api.call('apiState').then(ready).catch(function (e) { putus(el, e); });
  }

  /* Alat › Pembaruan aplikasi: versi pustaka terpasang (HF_PARAMS.versi dari doGet) dan versi terbaru dari web app Hartafolio Rilis (apiPembaruanCek). */
  var pembaruanBaru = 0; // versi lebih baru yang sudah diketahui: lencana di baris Alat
  function renderPembaruan() {
    var el = document.getElementById('app'), seq = ++loadSeq;
    document.title = 'Pembaruan aplikasi · Hartafolio';
    if (demoParam !== null) return HF.pembaruanScreen.mount(el, { cfg: function () { return HF.pembaruan.demo(demoParam); } });
    var o = { memeriksa: true, sekarang: { versi: +(param('versi') || 0), tanggal: '' } };
    function cek() {
      o = Object.assign({}, o, { memeriksa: true, gagal: false }); HF.pembaruanScreen.refresh();
      HF.api.call('apiPembaruanCek').then(function (r) { o = { sekarang: r.sekarang, terbaru: r.terbaru, editor: r.editor }; if (r.terbaru && r.terbaru.versi > r.sekarang.versi) pembaruanBaru = r.terbaru.versi; if (route() === 'pembaruan' && seq === loadSeq) HF.pembaruanScreen.refresh(); })
        .catch(function () { o = Object.assign({}, o, { memeriksa: false, gagal: true }); if (route() === 'pembaruan' && seq === loadSeq) HF.pembaruanScreen.refresh(); });
    }
    HF.pembaruanScreen.mount(el, { cfg: function () { return HF.pembaruan.cfg(o); }, cek: cek });
    cek();
  }

  /* Alat (tab): data contoh (?demo) atau data nyata dari apiState. Baris yang layarnya belum ada tidak bisa diketuk. */
  function renderAlat() {
    var el = document.getElementById('app'), seq = ++loadSeq;
    document.title = 'Alat · Hartafolio';
    var simpan = function (k, v) { appState = null; return HF.api.call('apiPengaturanUbah', k, v); };
    if (demoParam !== null) return HF.alatScreen.mount(el, { data: HF.alatDemo.get(), pengaturan: {}, ui: demoParam === 'sheet-mata-uang' ? { sheet: 'mata-uang' } : (demoParam === 'sheet-pwa' ? { sheet: 'pwa' } : (demoParam === 'tersimpan' ? { saved: { text: 'Beli PAXG 0,0225 tersimpan', act: 'Lihat' } } : null)) }, nav('alat'));
    var ready = function (s) {
      appState = s;
      if (route() !== 'alat' || seq !== loadSeq) return;
      var ver = { versi: +(param('versi') || 0), baru: pembaruanBaru };
      HF.alatScreen.mount(el, { data: HF.alat.fromState(s, ver), pengaturan: s.pengaturan || {}, rebuild: function (p) { return HF.alat.fromState(Object.assign({}, s, { pengaturan: p }), ver); }, on: { simpan: simpan } }, nav('alat'));
    };
    if (appState) return ready(appState);
    el.innerHTML = HF.setup.splash();
    HF.api.call('apiState').then(ready).catch(function (e) { putus(el, e); });
  }

  /* Nishob (layar tumpuk dari Alat atau Zakat): data contoh (?demo=keadaan) atau data nyata dari apiState. Tulis lewat apiPengaturanUbah. */
  function renderNishob() {
    var el = document.getElementById('app'), seq = ++loadSeq, dari = nishobDari;
    document.title = 'Nishob · Hartafolio';
    if (demoParam !== null) { var g = HF.nishobDemo.get(demoParam, param('dari')); return HF.nishobScreen.mount(el, { pengaturan: g.pengaturan, harga: g.harga, ui: g.ui, dari: g.dari }); }
    var ready = function (s) {
      appState = s;
      if (route() !== 'nishob' || seq !== loadSeq) return;
      HF.nishobScreen.mount(el, { pengaturan: s.pengaturan || {}, harga: HF.zakatView.hargaGram(s), dari: dari, on: { simpan: function (k, v) { appState = null; return HF.api.call('apiPengaturanUbah', k, v); } } });
    };
    if (appState) return ready(appState);
    el.innerHTML = HF.setup.splash();
    HF.api.call('apiState').then(ready).catch(function (e) { putus(el, e); });
  }

  /* Alat › Google Sheet: data contoh (?demo=keadaan) atau data nyata (nama sheet, jumlah transaksi, tautan, Export). Ganti sheet dan
     Keluar dari akun tidak tampil di data nyata: satu salinan aplikasi terikat ke satu Sheet (lihat CHANGELOG). */
  function renderGsheet() {
    var el = document.getElementById('app'), seq = ++loadSeq;
    document.title = 'Google Sheet · Hartafolio';
    if (demoParam !== null) return HF.gsheetScreen.mount(el, { vals: function (ui) { return HF.gsheetDemo.vals(demoParam, ui); } });
    var ready = function (s, info) {
      appState = s;
      if (route() !== 'gsheet' || seq !== loadSeq) return;
      var n = (s.transaksi || []).filter(function (t) { return !t.status || t.status === 'aktif'; }).length, jam = String(s.serverWaktu || '').slice(11, 16).replace(':', '.');
      var putus = !!info.gagal; // apiSheetInfo gagal: board 17.f Terputus dengan Coba lagi
      HF.gsheetScreen.mount(el, { vals: function (ui) { var v = HF.gsheetDemo.vals(putus ? 'terputus' : 'default', ui, { real: true, nama: info.nama, url: info.url, sub: (putus ? 'Terakhir sinkron ' + jam : 'Disinkron ' + jam + ' · ' + n + ' transaksi') }); v.ex = v.ex && Object.assign({}, v.ex, { X: Object.assign({}, HF.laporan.fromState(s, {}).exX, { ctx: 'Salinan dari Google Sheet yang tersambung.', jenis: 'lengkap' }) }); return v; },
        on: { ekspor: function (e) { return HF.berkasKlien.ekspor(s, e).then(HF.unduh.simpan); }, coba: function () { if (route() === 'gsheet') renderGsheet(); } } });
    };
    var info = HF.api.call('apiSheetInfo').catch(function () { return { gagal: true }; });
    el.innerHTML = HF.setup.splash();
    Promise.all([appState ? Promise.resolve(appState) : HF.api.call('apiState'), info]).then(function (x) { ready(x[0], x[1] || {}); }).catch(function (e) { putus(el, e); });
  }

  /* Alat › Import / Export: data contoh (?demo=keadaan) atau data nyata (HF.imporLayar: baca file, periksa, simpan, urungkan, export). */
  var importAwal = null; // file template yang dipilih di Setup langkah 4
  function renderImpor() {
    var el = document.getElementById('app'), seq = ++loadSeq;
    document.title = 'Import / Export · Hartafolio';
    if (demoParam !== null) return HF.imporScreen.mount(el, { vals: function (ui) { return HF.imporDemo.vals(demoParam, ui); } });
    var ready = function (s) {
      appState = s;
      if (route() !== 'impor' || seq !== loadSeq) return;
      var real = HF.imporLayar.real(s, { ubah: function (s2) { appState = s2; } });
      HF.imporScreen.mount(el, real);
      if (importAwal) { var f = importAwal; importAwal = null; real.on.muat(HF.imporScreen.state(), f); } // file dari Setup langkah 4 langsung dibaca dan diperiksa
    };
    if (appState) return ready(appState);
    el.innerHTML = HF.setup.splash();
    HF.api.call('apiState').then(ready).catch(function (e) { putus(el, e); });
  }

  /* Laporan dan Rincian bulan (layar tumpuk dari Alat atau Beranda): data contoh (?demo=keadaan) atau data nyata (apiState: Snapshot,
     Riwayat_Nilai, nilai hari ini). Export dibuat di perangkat (HF.berkasKlien). */
  function renderLaporan(isBulan) {
    var el = document.getElementById('app'), seq = ++loadSeq, dari = laporanDari, p = bulanP;
    document.title = (isBulan ? 'Rincian bulan' : 'Laporan') + ' · Hartafolio';
    if (demoParam !== null) { var dp = param('dari'); return HF.laporanScreen.mount(el, { bulan: isBulan, vals: function (ui) { return isBulan ? HF.laporanDemo.bulan(p === 'import' || p === 'usd' ? p : 'default', ui) : HF.laporanDemo.vals(demoParam, ui, dp); } }); }
    var ready = function (s) {
      appState = s;
      if (route() !== (isBulan ? 'bulan' : 'laporan') || seq !== loadSeq) return;
      HF.laporanScreen.mount(el, { bulan: isBulan, vals: function (ui) { return isBulan ? HF.laporan.bulan(s, p, ui) : HF.laporan.fromState(s, ui, { dari: dari }); },
        on: { ekspor: function (e) { return HF.berkasKlien.ekspor(s, e).then(HF.unduh.simpan); } } });
    };
    if (appState) return ready(appState);
    el.innerHTML = HF.setup.splash();
    HF.api.call('apiState').then(ready).catch(function (e) { putus(el, e); });
  }

  /* Piutang (layar tumpuk dari Alat atau Beranda): data contoh (?demo=keadaan) atau data nyata (apiState). Tulis lewat apiPiutangTambah, apiPiutangTerima, apiPiutangRencana. */
  function renderPiutang() {
    var el = document.getElementById('app'), seq = ++loadSeq, dari = piutangDari;
    document.title = 'Piutang · Hartafolio';
    if (demoParam !== null) return HF.piutangScreen.mount(el, { vals: function (ui) { return HF.piutangDemo.vals(demoParam, ui); } });
    var ready = function (s) {
      appState = s;
      if (route() !== 'piutang' || seq !== loadSeq) return;
      HF.piutangScreen.mount(el, HF.piutangLayar.real(s, dari, { ubah: function (s2) { appState = s2; } }));
    };
    if (appState) return ready(appState);
    el.innerHTML = HF.setup.splash();
    HF.api.call('apiState').then(ready).catch(function (e) { putus(el, e); });
  }

  /* Zakat mal (layar tumpuk dari Alat atau Beranda): data contoh (?demo=keadaan&dari=beranda) atau data nyata (apiState). Tulis lewat apiZakatBayar, apiZakatBatal, apiPengaturanUbah. */
  function renderZakat() {
    var el = document.getElementById('app'), seq = ++loadSeq, dari = zakatDari;
    document.title = 'Zakat mal · Hartafolio';
    if (demoParam !== null) { var dp = param('dari'); return HF.zakatScreen.mount(el, { vals: function (ui) { return HF.zakatDemo.vals(demoParam, ui, dp); } }); }
    var ready = function (s) {
      appState = s;
      if (route() !== 'zakat' || seq !== loadSeq) return;
      var m = HF.zakatLayar.real(s, dari, { saldoAwal: function () { catatMulai = 'awal'; }, ubah: function (s2) { appState = s2; } });
      m.ui = /pengingat$/.test(location.hash) ? { sheet: 'rem' } : {};
      HF.zakatScreen.mount(el, m);
    };
    if (appState) return ready(appState);
    el.innerHTML = HF.setup.splash();
    HF.api.call('apiState').then(ready).catch(function (e) { putus(el, e); });
  }

  /* Harga aset (layar penuh, tanpa menu bawah): data contoh (?demo=keadaan&dari=aset) atau data nyata (apiState + riwayat harga 7 hari). Tulis ke Sheet lewat apiAset*. */
  function renderHarga() {
    var el = document.getElementById('app'), seq = ++loadSeq, mulai = hargaMulai || {}; hargaMulai = null;
    document.title = 'Harga aset · Hartafolio';
    if (demoParam !== null) { var g = HF.hargaAsetDemo.get(demoParam); return HF.hargaAsetScreen.mount(el, { data: g.data, ui: Object.assign(g.ui, mulai.ui), buka: mulai.buka, toast: g.toast, simpan: g.simpan, hariIni: g.hariIni, dari: param('dari') || hargaDari, real: false }); }
    var data = function () { return HF.hargaAset.fromState(appState, hargaSeri || {}); }, sah = function () { return route() === 'harga' && seq === loadSeq; };
    var seri = function () { return HF.api.call('apiHargaSeri').then(function (x) { hargaSeri = (x || {}).seri || {}; }); };
    var segarkan = function () { return HF.api.call('apiState').then(function (s) { appState = s; return data(); }); };
    var tulis = function (fn) { return function (a, b) { appState = null; return HF.api.call(fn, a, b); }; };
    var buka = function () {
      var kt = hargaToast; hargaToast = null;
      HF.hargaAsetScreen.mount(el, { data: data(), ui: mulai.ui, buka: mulai.buka, real: true, dari: hargaDari, toast: kt, refresh: segarkan, net: HF.cariNet,
        on: { segar: function () {
          return HF.api.call('apiHargaSegarkan', true).then(function (r) {
            return Promise.all([segarkan(), seri()]).then(function () { return { data: data(), pesan: r && r.alasan === 'baru' ? 'Harga sudah terbaru' : (r && r.alasan === 'galat' ? 'Belum bisa memperbarui harga. Coba lagi.' : 'Harga diperbarui') }; });
          });
        }, ubah: tulis('apiAsetUbah'), status: tulis('apiAsetStatus'), katalog: tulis('apiAsetKatalogTambah'), cari: tulis('apiAsetCariTambah'), manual: tulis('apiAsetTambah'), saldoAwal: saldoAwal } });
      // Garis tren dan perubahan 24 jam menyusul di tempat. appState kosong = ada perubahan yang sedang dikirim: penyegarannya nanti sudah memakai riwayat ini.
      seri().then(function () { if (sah() && appState) HF.hargaAsetScreen.update(data()); }).catch(function () { /* garis tren tetap datar; harga tetap tampil */ });
    };
    if (appState) return buka(); // data sudah ada (dari layar lain): langsung terbuka tanpa splash
    el.innerHTML = HF.setup.splash();
    HF.api.call('apiState').then(function (s) { appState = s; if (sah()) buka(); }).catch(function (e) { putus(el, e); });
  }

  /* Riwayat layar yang dibuka (tumpukan): tombol kembali layar tumpuk menuju layar yang membukanya, bukan induk tetap. */
  var hist = [];
  function catat(r) {
    if (hist.length > 1 && hist[hist.length - 2] === r) hist.pop(); // kembali satu langkah
    else if (hist[hist.length - 1] !== r) { hist.push(r); if (hist.length > 30) hist.shift(); }
  }
  function asal(boleh, bawaan) { var o = hist[hist.length - 2]; return boleh.indexOf(o) >= 0 ? o : bawaan; }
  document.addEventListener('click', function (e) { // tombol kembali: bila tujuannya layar sebelumnya, ganti entri peramban (bukan menambah). Bukan history.back(): di Google (iframe) tidak andal
    var a = e.target.closest && e.target.closest('a[data-back]');
    if (a && hist.length > 1 && a.getAttribute('href') === '#/' + hist[hist.length - 2]) { e.preventDefault(); location.replace(a.getAttribute('href')); }
  });

  /* Anggota dan Lokasi (layar tumpuk dari Alat): data contoh (?demo=keadaan) atau data nyata dari apiState. Tulis lewat apiAnggota* / apiLokasi*. */
  function renderMaster(kind) {
    var el = document.getElementById('app'), seq = ++loadSeq, K = kind === 'anggota' ? 'Anggota' : 'Lokasi';
    document.title = K + ' · Hartafolio';
    if (demoParam !== null) { var g = HF.masterDemo.get(kind, demoParam); return HF.masterScreen.mount(el, { data: g.data, ui: g.ui, real: false }); }
    var tulis = function (fn) { return function (a, b) { appState = null; return HF.api.call(fn, a, b); }; };
    var ready = function (s) {
      appState = s;
      if (route() !== kind || seq !== loadSeq) return;
      HF.masterScreen.mount(el, { data: HF.master.fromState(s, kind), real: true, on: { tambah: tulis('api' + K + 'Tambah'), ubah: tulis('api' + K + 'Ubah'), hapus: tulis('api' + K + 'Hapus') } });
    };
    if (appState) return ready(appState);
    el.innerHTML = HF.setup.splash();
    HF.api.call('apiState').then(ready).catch(function (e) { putus(el, e); });
  }

  /* Menu samping tablet/desktop (shell-lebar.js): layar aktif dan nama pengelola. Lencana angka belum diisi (tersembunyi) sampai hitungannya tersedia di sini. */
  function sisiPerbarui() {
    var el = document.getElementById('wx-side'); if (!el || !HF.shellLebar) return;
    var pm = appState && (appState.anggota || []).filter(function (m) { return m.is_pengelola && m.aktif !== false; })[0];
    HF.shellLebar.perbarui(el, route(), { nama: pm ? pm.nama : (demoParam !== null ? 'Azlan' : ''), sinkron: appState ? 'Google Sheet' : '' });
  }
  function render() {
    sisiPerbarui();
    catat(route());
    HF.listen.reset(document.getElementById('app')); // pendengar layar sebelumnya dilepas (kalau tidak, tombol Simpan di Catat jalan berlipat)
    var r = route();
    if (r === 'saldo-awal') { document.title = 'Catat transaksi · Hartafolio'; catatMulai = 'awal'; return openCatat(); } // tautan Catat saldo awal (Aset, Zakat)
    if (r === 'catat') { document.title = 'Catat transaksi · Hartafolio'; return openCatat(); }
    if (r === 'ubah') { document.title = 'Ubah transaksi · Hartafolio'; lastTab = 'riwayat'; return openCatat(true); }
    if (r === 'harga') { hargaDari = asal(['alat', 'aset', 'beranda', 'zakat'], hargaDari); lastTab = r; return renderHarga(); }
    if (r === 'alat') { lastTab = r; return renderAlat(); }
    if (r === 'gsheet') { lastTab = r; return renderGsheet(); }
    if (r === 'pembaruan') { lastTab = r; return renderPembaruan(); }
    if (r === 'impor') { lastTab = r; return renderImpor(); }
    if (r === 'laporan') { laporanDari = asal(['alat', 'beranda'], laporanDari); lastTab = r; return renderLaporan(false); }
    if (r === 'bulan') { lastTab = r; return renderLaporan(true); }
    if (r === 'piutang') { piutangDari = asal(['alat', 'beranda'], 'alat'); lastTab = r; return renderPiutang(); }
    if (r === 'zakat') { zakatDari = asal(['alat', 'beranda'], 'alat'); lastTab = r; return renderZakat(); }
    if (r === 'nishob') { nishobDari = asal(['alat', 'zakat'], 'alat'); lastTab = r; return renderNishob(); }
    if (r === 'anggota' || r === 'lokasi') { lastTab = r; return renderMaster(r); }
    lastTab = r;
    if (r === 'beranda') {
      var el = document.getElementById('app');
      document.title = 'Beranda · Hartafolio';
      var seq = ++loadSeq;
      var draw = function (d) {
        if (route() !== 'beranda' || seq !== loadSeq) return; // pengguna sudah pindah layar (atau Setup dibuka lagi) selama data dimuat
        el.innerHTML = HF.berandaScreen.html(d) + nav('beranda') + '<div class="br-overlays">' + HF.berandaScreen.overlays(d) + '</div>';
        HF.berandaScreen.bind(el, d);
      };
      if (demoParam !== null) return draw(berandaData);
      var ready = function (s) {
        appState = s; draw(berandaNyata(s));
        muatSeri(function () { if (route() === 'beranda' && seq === loadSeq && appState) HF.berandaScreen.updateHarga(el, berandaNyata(appState)); }); // garis tren menyusul: kartu diperbarui di tempat
      };
      if (appState) return ready(appState);
      el.innerHTML = HF.setup.splash();
      HF.api.call('apiState').then(ready).catch(function (e) { putus(el, e); });
      return;
    }
    if (r === 'riwayat') return renderRiwayat();
    if (r === 'aset') return renderAset();
    var screen = '<main class="app-screen hf-scroll" id="screen">' +
      '<h1 class="app-title">' + TITLES[r] + '</h1>' +
      '<p class="app-soon">Layar ini dibangun pada tahap berikutnya.</p></main>';
    document.getElementById('app').innerHTML = screen + nav(r === 'catat' ? 'beranda' : r);
    document.title = TITLES[r] + ' · Hartafolio';
  }

  function startShell() {
    shellJalan = true;
    if (HF.shellLebar) { HF.shellLebar.pasang(document.getElementById('wx-side')); document.body.classList.remove('wx-polos'); sisiPerbarui(); }
    if (demoParam === null) HF.catatSave.flush().catch(function () { /* tetap di antrean perangkat */ }); // kirim ulang yang belum terkirim
    window.addEventListener('hashchange', render);
    render();
    /* Harga segar saat dibuka (server membatasi: paling sering tiap 30 menit). Layar yang memakai harga digambar ulang bila ada yang baru. */
    if (demoParam === null && !HF.api.isDev) HF.api.call('apiHargaSegarkan').then(function (r) {
      if (!r || !r.diperbarui) return;
      if (appState && r.harga) appState = Object.assign({}, appState, { harga: r.harga }); else appState = null; // hanya harga yang berganti
      if (['beranda', 'aset'].indexOf(route()) >= 0) render();
    }).catch(function () { /* harga yang ada tetap dipakai */ });
  }

  /* Pertama kali: splash, lalu Setup bila belum selesai, kalau sudah ke shell. */
  var app = document.getElementById('app');
  app.innerHTML = HF.setup.splash();
  /* Hanya mode dev (untuk perbandingan piksel): ?hold menahan splash, ?step=N memaksa langkah Setup. */
  var dev = HF.api.isDev, hold = dev && /[?&]hold\b/.test(location.search), forced = dev && /[?&]step=(\d)/.exec(location.search);
  /* Setelah Setup: layar persiapan yang berjalan selama pekerjaan sungguhan (simpan penanda, muat data, ambil harga, riwayat harga),
     lalu aplikasi dibuka dengan semuanya sudah siap: tidak ada layar yang berubah sendiri sesudahnya. Yang gagal selain penanda tidak menahan. */
  function siapkan(file, now) {
    var langkah = ['Menyimpan pengaturan keluarga', 'Memuat data Anda', 'Mengambil harga terkini', 'Menyiapkan riwayat harga'], selesai = 0, hasil = Promise.resolve();
    function gambar() { app.innerHTML = HF.setup.siap({ langkah: langkah, selesai: selesai }); }
    function tahap(kerja, wajib) { // tiap tahap tampil minimal 400 ms supaya centangnya terbaca
      hasil = hasil.then(function () {
        var mulai = Date.now();
        return Promise.resolve().then(kerja).catch(function (e) { if (wajib) throw e; }).then(function () {
          return new Promise(function (ok) { setTimeout(ok, Math.max(0, 400 - (Date.now() - mulai))); });
        }).then(function () { selesai++; gambar(); });
      });
    }
    HF.listen.reset(app); loadSeq++; gambar();
    tahap(function () { return HF.api.call('apiSetupSelesai'); }, true);
    tahap(function () { return HF.api.call('apiState').then(function (s) { appState = s; }); }, true);
    tahap(function () {
      if (HF.api.isDev) return;
      return HF.api.call('apiHargaSegarkan').then(function (r) { if (r && r.diperbarui && r.harga && appState) appState = Object.assign({}, appState, { harga: r.harga }); });
    }, false);
    tahap(function () { return HF.api.call('apiHargaSeri').then(function (x) { hargaSeri = (x || {}).seri || {}; }); }, false);
    hasil.then(function () {
      importAwal = file || null;
      if (file) history.replaceState(null, '', '#/impor'); // tanpa peristiwa hashchange: layar Import tidak digambar dua kali
      startShell();
    }).catch(function () { openSetup({ pengaturan: {}, anggota: (now || {}).anggota || [], lokasi: (now || {}).lokasi || [] }, 'lewati'); });
  }
  function openSetup(s, err) {
    HF.listen.reset(app);
    loadSeq++; // batalkan gambar Beranda yang masih menunggu data
    HF.setup.mount(app, s, { err: err, step: forced ? +forced[1] : 0, onDone: function (file, now) { siapkan(file, now); }, onFail: function (now) { openSetup({ pengaturan: s.pengaturan, anggota: now.anggota, lokasi: now.lokasi }, 'lewati'); } });
  }
  if (demoParam !== null) startShell(); // data contoh: langsung ke aplikasi
  else if (dev && /[?&]siap=(\d)/.test(location.search)) app.innerHTML = HF.setup.siap({ langkah: ['Menyimpan pengaturan keluarga', 'Memuat data Anda', 'Mengambil harga terkini', 'Menyiapkan riwayat harga'], selesai: +/[?&]siap=(\d)/.exec(location.search)[1] }); // hanya mode dev: layar persiapan (untuk panduan dan perbandingan)
  else if (dev && /[?&]putus\b/.test(location.search)) app.innerHTML = HF.setup.splashPutus(); // hanya mode dev: board 00-Splash-2a-Terputus
  else if (!hold) mulaiBoot();
  function mulaiBoot() {
    app.innerHTML = HF.setup.splash();
    HF.api.call('apiBootState').then(function (s) {
      if (s.pengaturan && s.pengaturan.setup_selesai === 'ya') { if (s.state) appState = s.state; startShell(); } // keadaan penuh ikut dikirim: tanpa apiState kedua
      else openSetup(s);
    }).catch(function (e) { putus(app, e); });
  }
})();
