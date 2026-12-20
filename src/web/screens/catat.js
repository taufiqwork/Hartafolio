/* Catat transaksi: layar penuh di atas aplikasi. Memegang state, menghitung vm lewat HF.catat.view, menggambar lewat HF.morph
   (pembaruan di tempat: transisi chip dan animasi lembar jalan seperti di board) dan menangani klik.
   Parameter: { ctx, mulai, onClose(), onSave(rows, vm, ctx) }. Logika angka ada di engine/catat.js, bukan di sini. */
(function (root) {
  'use strict';
  var C = root.HF.catat, V = root.HF.catatView, SH = root.HF.catatSheets, S = root.HF.setupForm;

  function mount(el, o) {
    var ctx = o.ctx, mulai = o.mulai || 'beli', st = {}, fm = null, vm;
    var ANGKA_DEMO = { 'angka-format': { qv: '1.250', pv: '72.658.500', fee: '16.500' }, 'angka-titik': { qv: '0.0225' }, 'angka-inggris': { pv: '1,234.56' }, 'angka-koma': { qv: '1,2,3' } };
    if (o.init) st = o.init; // Ubah transaksi: isian awal dari baris yang diubah
    if (ctx.demo && ANGKA_DEMO[mulai]) st = ANGKA_DEMO[mulai];
    if (ctx.demo && mulai === 'belum-lengkap') st = { tried: true, qv: '', pv: '' };
    if (ctx.demo && mulai === 'foto-kamera') st = { kamera: true };
    /* Contoh hasil pencarian internet (hanya mode contoh): token saham tiruan, dan hasil di chip lain. Board 04-Catat-3g dan 3h. */
    if (ctx.demo && mulai === 'cari-token') st = { sq: 'slv', cat: 'Crypto', nHasil: [{ key: 'saham:SLVP', n: 'SLVP', f: 'iShares MSCI Global Silver and Metals Miners ETF · bursa AS · per lembar · US$', c: 'Saham' }, { key: 'coingecko:ondo-slv', n: 'SLVON', f: 'iShares Silver Trust (Ondo Tokenized Stock) · peringkat 672', c: 'Crypto', w: 'Bukan saham/ETF asli' }, { key: 'coingecko:slvx', n: 'SLVX', f: 'iShares Silver Trust xStock · peringkat 2182', c: 'Crypto', w: 'Bukan saham/ETF asli' }] };
    if (ctx.demo && mulai === 'cari-lain') st = { sq: 'kinesis', cat: 'Saham', nHasil: [{ key: 'coingecko:kinesis-gold', n: 'KAU', f: 'Kinesis Gold · token emas', c: 'Emas' }, { key: 'coingecko:kinesis-velocity-token', n: 'KVT', f: 'Kinesis Velocity Token', c: 'Crypto' }] };
    if (ctx.demo && mulai === 'foto-terlampir') st = { foto: { ok: true, nama: 'nota-binance.jpg', kb: 184 } };
    if (ctx.demo && mulai === 'foto-gagal') st = { foto: { ok: false } };
    if (ctx.demo && (mulai === 'pajak-catatan' || mulai === 'pajak-terisi')) st = mulai === 'pajak-terisi' ? { pajakOn: true, pajakV: '0,05', catatanV: 'Beli saat harga turun, sesuai rencana bulanan.' } : { pajakOn: true };
    el.innerHTML = '<div class="ct" data-theme="light">' + V.header({ title: 'Catat transaksi' }) + '<main class="hf-scroll ct-main" id="screen"></main><footer class="ct-foot"></footer><div class="ct-over"></div></div>';
    var $ = function (s) { return el.querySelector(s); }, title = $('.ct-title'), main = $('.ct-main'), foot = $('.ct-foot'), over = $('.ct-over');
    var stream = null; // aliran kamera yang sedang terbuka
    var photo = null; // foto terpilih (berisi base64) untuk diunggah sesudah simpan
    var wait = []; // simpanan ke server yang masih jalan (lokasi/aset baru): Simpan menunggu id-nya
    function seedForm() { // keadaan awal form Lokasi baru dari board (hanya data contoh)
      fm = { k: 'lokasi', mode: 'tambah', v: ctx.demo && mulai === 'lokasi-baru' ? { nama: 'Indodax', jenis: 'Exchange crypto' } : { nama: '', jenis: null }, pk: null };
    }
    function seedManual(nama) {
      fm = { k: 'aset', mode: 'tambah', v: ctx.demo && mulai === 'aset-manual-angka' ? { nama: 'Emas perhiasan', jenis: 'Emas', sat: 'oz', harga: '1.900.000', gram: '31.1035' } : ctx.demo && mulai === 'aset-manual' ? { nama: 'Emas perhiasan', jenis: 'Emas', sat: 'gram', harga: '1.900.000', gram: '31,1035' } : { nama: nama || '', jenis: null, sat: null, harga: '', gram: '31,1035' }, pk: null, sec: 'Kembali ke daftar' };
    }
    if (mulai === 'lokasi-baru') seedForm();
    if (mulai === 'aset-manual' || mulai === 'aset-manual-angka') seedManual();

    function draw() {
      vm = C.view(st, ctx, { mulai: mulai });
      title.textContent = vm.title;
      HF.morph(main, V.main(vm));
      HF.morph(foot, V.footer(vm));
      HF.morph(over, st.kamera ? SH.kamera(!!stream) : ((vm.sheet === 'lokasi' || vm.sheet === 'manual') && fm ? S.render(fm) : SH.sheets(vm, '')));
    }
    function set(p) { st = Object.assign({}, st, p); draw(); }

    var A = {
      close: function () { o.onClose(); },
      'saldo-awal': function () { mulai = 'awal'; st = {}; main.scrollTop = 0; }, // tautan di bawah Beli/Masuk: form yang sama berganti ke Saldo awal
      jenis: function (v) { st = C.reduce(st, 'jenis', v); }, sub: function (v) { st = C.reduce(st, 'sub', v); },
      anggota: function (v) { st = C.reduce(st, 'anggota', v); }, aset: function (v) { st = C.reduce(st, 'aset', v); },
      lokasi: function (v) { st = C.reduce(st, 'lokasi', v); }, asal: function (v) { st = C.reduce(st, 'asal', v); },
      pay: function (v) { st = C.reduce(st, 'pay', v); }, cur: function (v) { st = C.reduce(st, 'cur', v); }, fu: function (v) { st = C.reduce(st, 'fu', v); },
      'ke-anggota': function (v) { st = C.reduce(st, 'keAnggota', v); },
      'ke-lokasi': function (v) { st = Object.assign({}, st, vm.isMoveMem ? { fKa: v } : { fK: v }); },
      'open-foto': function () { st = Object.assign({}, st, { sheet: 'foto' }); },
      'del-foto': function () { photo = null; st = Object.assign({}, st, { foto: null }); },
      'pick-cam': function () { bukaKamera(); }, 'pick-gal': function () { pickFoto(false); },
      'close-kam': function () { tutupKamera(); },
      shutter: function () { var v = el.querySelector('.ct-cam-video'); if (!v) return tutupKamera(); HF.foto.jepret(v).then(function (r) { hasilFoto(r); }); tutupKamera(); },
      'fix-num': function (v, t) { var k = t.getAttribute('data-f'), g = HF.angka.analisis(st[k]).galat; if (g && g.perbaiki) { var p = {}; p[k] = HF.angka.analisis(g.perbaiki).teks; st = Object.assign({}, st, p); } },
      'toggle-pajak': function () { var buka = !st.pajakOn; st = Object.assign({}, st, { pajakOn: buka }); if (buka) setTimeout(function () { main.scrollTo({ top: main.scrollHeight, behavior: 'smooth' }); }, 60); },
      'open-tgl': function () { st = Object.assign({}, st, { sheet: 'tgl' }); },
      'close-tgl': function () { st = Object.assign({}, st, { sheet: null, pv: undefined }); },
      'close-sheet': function () { st = Object.assign({}, st, { sheet: null }); },
      'set-now': function () { var n = ctx.now; st = Object.assign({}, st, { d: n.d, dm: n.m, dy: n.y, mo: 0, hh: n.hh, mm: n.mm, pv: undefined }); },
      day: function (v) { st = Object.assign({}, st, { d: +v, dm: vm.cal.m, dy: vm.cal.y, pv: undefined }); },
      bulan: function (v) { st = Object.assign({}, st, { mo: Math.min(0, (st.mo || 0) + +v) }); },
      hh: function (v) { st = Object.assign({}, st, { hh: +v }); }, mm: function (v) { st = Object.assign({}, st, { mm: +v }); },
      'open-bayar': function () { st = Object.assign({}, st, { sheet: 'bayar' }); },
      'pick-pay': function (v) { st = Object.assign({}, st, { pay: v, sheet: null, pv: undefined, kv: undefined }); },
      'reset-kv': function () { st = Object.assign({}, st, { kv: '' }); },
      'open-aset': function () { seqCari++; st = Object.assign({}, st, { sheet: 'aset', nHasil: [], nMencari: false, nGagal: false, nErr: '', nBusy: '' }); st.nPop = populer(); mintaUrut(); if (String(st.sq || '').trim()) cariJalan(); }, // kata cari yang tertinggal dari sebelumnya: cari lagi, jangan tampil kosong
      'pick-net': function (v) { pickNet(v); },
      cat: function (v) { st = Object.assign({}, st, { cat: v }); st.nPop = populer(); },
      'pick-fam': function (v) { pickAset(v, vm.fam.filter(function (x) { return x.n === v; })[0]); },
      'pick-kat': function (v) { pickAset(v, null, vm.kat.filter(function (x) { return x[0] === v; })[0]); },
      'open-lok-from': function () { seedForm(); st = Object.assign({}, st, { sheet: 'lokasi', lt: 'from' }); },
      'open-lok-to': function () { seedForm(); st = Object.assign({}, st, { sheet: 'lokasi', lt: 'to' }); },
      'add-manual': function () { seedManual(st.sq && st.sq.trim()); st = Object.assign({}, st, { sheet: 'manual' }); },
      'fm-close': function () { st = Object.assign({}, st, { sheet: null }); },
      'fm-sec': function () { st = Object.assign({}, st, { sheet: 'aset' }); },
      sel: function () { fm.pk = fm.pk === 'jenis' ? null : 'jenis'; },
      opt: function (v) { fm.v.jenis = v; fm.pk = null; if (fm.k === 'aset') fm.v.sat = null; },
      seg: function (v) { fm.v.sat = v; },
      'fix-fm': function (v, t) { var k = t.getAttribute('data-f'), g = HF.angka.analisis(fm.v[k]).galat; if (g && g.perbaiki) { fm.v[k] = HF.angka.analisis(g.perbaiki).teks; if (fm.raw) fm.raw[k] = false; } },
      'fm-save': function () { return fm.k === 'aset' ? saveAset() : saveLokasi(); },
      save: function () {
        if (vm.invalid) return;
        if (vm.awal && !vm.fA && st.rec && st.rec.length) return o.onClose(); // sesudah "tambah aset lain": form kosong = selesai
        if (vm.incomplete) { st = Object.assign({}, st, { tried: true }); return; }
        Promise.all(wait).then(function () {
          var r = o.onSave(HF.catatCtx.toRows(vm, ctx, { avg: st.avg, nomor: st.nota, pajak: st.pajakV, catatan: st.catatanV }), vm, ctx, photo, st);
          if (r && r.error) { st = Object.assign({}, st, { saveErr: r.error }); draw(); } // ditolak (mis. saldo sesudahnya kurang): tetap di form, pesan di atas tombol
        });
      },
      'save-more': function () { // Simpan & tambah aset lain (board 04-Catat-2g): simpan, tetap di Saldo awal, daftar "Sudah dicatat" bertambah
        if (vm.invalid) return;
        if (vm.incomplete) { st = Object.assign({}, st, { tried: true }); return; }
        var v0 = vm, s0 = st;
        Promise.all(wait).then(function () {
          var r = o.onSave(HF.catatCtx.toRows(v0, ctx, { avg: s0.avg, nomor: s0.nota, pajak: s0.pajakV, catatan: s0.catatanV }), v0, ctx, photo, s0, { lanjut: true });
          if (r && r.error) { st = Object.assign({}, st, { saveErr: r.error }); draw(); return; }
          var u = v0.isKas ? 'Rp ' + v0.q : v0.q + ' ' + (/^(token|koin|nominal)$/.test(v0.unit) ? v0.fA : v0.unit);
          photo = null; st = { fM: s0.fM, rec: (s0.rec || []).concat([{ n: v0.fA, m: v0.fM + ' · ' + v0.fL, q: u }]), nl: s0.nl, ext: s0.ext }; main.scrollTop = 0; draw();
        });
      },
      'hapus-trx': function () { var r = o.onHapus && o.onHapus(); if (r && r.error) st = Object.assign({}, st, { saveErr: r.error }); }
    };
    function tutupKamera() { HF.foto.berhenti(stream); stream = null; st = Object.assign({}, st, { kamera: false }); }
    function hasilFoto(r) {
      if (r.ok) { photo = r; st = Object.assign({}, st, { sheet: null, foto: { ok: true, nama: r.nama, kb: r.kb, thumb: 'data:image/jpeg;base64,' + r.base64 } }); }
      else { photo = null; st = Object.assign({}, st, { sheet: null, foto: { ok: false } }); }
      draw();
    }
    /* Ambil foto: di HP memakai kamera bawaan lewat atribut capture; di komputer membuka kamera sendiri. Gagal (izin ditolak, tidak ada kamera) = pemilih berkas. */
    function bukaKamera() {
      if (HF.foto.sentuh() || !HF.foto.bisaKamera()) return pickFoto(true);
      HF.foto.mulaiKamera().then(function (s) {
        stream = s; st = Object.assign({}, st, { sheet: null, kamera: true }); draw();
        var v = el.querySelector('.ct-cam-video'); if (v) v.srcObject = s;
      }).catch(function () { pickFoto(false); });
    }
    function pickFoto(kamera) {
      HF.foto.pilih(kamera, hasilFoto);
    }
    function saveLokasi() {
      var nama = String(fm.v.nama || '').trim(); if (!nama || !fm.v.jenis) return;
      var upd = { nl: (st.nl || []).concat([nama]), sheet: null }; if (st.lt === 'to') { if (vm.isMoveMem) upd.fKa = nama; else upd.fK = nama; } else upd.fL = nama;
      st = Object.assign({}, st, upd);
      if (o.onLokasi) wait.push(o.onLokasi(nama, fm.v.jenis).then(function (r) { if (r && r.lokasi_id) ctx.ids.lokasi[nama] = r.lokasi_id; }));
    }
    function saveAset() {
      var v = fm.v, nama = String(v.nama || '').trim(); if (!nama || !v.jenis) return;
      var units = S.MU[v.jenis], sat = units.indexOf(v.sat) >= 0 ? v.sat : units[0];
      st = Object.assign({}, st, { ext: (st.ext || []).concat([[nama, '', v.jenis, sat]]), fA: nama, fL: null, qv: undefined, sheet: null, sq: '', cat: 'Semua' });
      if (o.onAset) wait.push(o.onAset({ nama: nama, kelas: v.jenis, satuan: sat, gram_per_unit: v.gram, harga: v.harga }).then(function (r) { if (r && r.aset_id) ctx.ids.aset[nama] = r.aset_id; }));
    }
    /* Pencarian internet di lembar Tambah aset (hanya data nyata): crypto dari CoinGecko di browser, saham dan ETF lewat server; tertunda 350 ms,
       hasil lama dibuang bila ketikan berganti. Memilih hasil menambahkan aset ke daftar keluarga (server mengecek harga dulu), lalu memilihnya. */
    var seqCari = 0, tCari = null, urut = null, urutMinta = false;
    function populer() { // daftar awal saat kotak cari kosong (sama dengan Kelola aset), menurut chip yang dipilih
      if (!o.net || !ctx.asetRows) return [];
      return HF.populer.daftar(st.cat || 'Semua', ctx.asetRows, urut).reduce(function (a, s) { return a.concat(s.items); }, []);
    }
    function mintaUrut() { // urutan crypto menurut nilai pasar, sekali; gagal = urutan tetap
      if (!o.net || !o.net.markets || urutMinta) return; urutMinta = true;
      o.net.markets().then(function (ids) { if (!ids) return; urut = ids; if (st.sheet === 'aset') { st = Object.assign({}, st, { nPop: populer() }); draw(); } }, function () {});
    }
    function cariJalan() {
      clearTimeout(tCari); var my = ++seqCari, q = String(st.sq || '').trim();
      st = Object.assign({}, st, { nHasil: [], nMencari: false, nGagal: false, nErr: '' });
      if (!o.net || q.length < 2) return;
      st = Object.assign({}, st, { nMencari: true });
      tCari = setTimeout(function () {
        var gagal = 0, sisa = 2;
        function selesai(items) {
          if (my !== seqCari) return;
          var h = (st.nHasil || []).concat(items || []); if (!items) gagal++; sisa--;
          st = Object.assign({}, st, { nHasil: h, nMencari: sisa > 0, nGagal: sisa === 0 && gagal > 0 && !h.length }); draw();
        }
        o.net.crypto(q).then(selesai, function () { selesai(null); });
        o.net.saham(q).then(selesai, function () { selesai(null); });
      }, 350);
    }
    function pickNet(key) {
      var it = (st.nHasil || []).concat(st.nPop || []).filter(function (x) { return x.key === key; })[0];
      if (!it || st.nBusy || !o.onCari) return;
      st = Object.assign({}, st, { nBusy: key, nErr: '' });
      Promise.resolve(o.onCari({ key: it.key, n: it.n, f: it.f, c: it.c })).then(function (b) {
        var nm = HF.catatCtx.label(b);
        ctx.ids.aset[nm] = b.aset_id; if (ctx.asetRows) ctx.asetRows = ctx.asetRows.concat([b]);
        ctx.assets[nm] = { unit: b.satuan, cat: b.kelas, quote: b.mata_uang_harga && b.mata_uang_harga !== 'IDR' ? b.mata_uang_harga : undefined, price: null };
        seqCari++; pickAset(nm, null, [nm, '', b.kelas, b.satuan]);
        st = Object.assign({}, st, { nBusy: '', nHasil: [], nMencari: false, nGagal: false }); draw();
      }, function (e) { st = Object.assign({}, st, { nBusy: '', nErr: (e && e.message) || 'Belum bisa ditambahkan. Coba lagi.' }); draw(); });
    }
    function pickAset(name, fam, kat) {
      var cat = fam ? fam.c : kat[2], unit = fam ? fam.unit : kat[3];
      st = Object.assign({}, st, { ext: (st.ext || []).concat([[name, '', cat, unit]]), fA: name, fL: null, qv: undefined, sheet: null, sq: '', cat: 'Semua' });
    }

    root.HF.listen.on(el, 'click', function (e) {
      var t = e.target.closest('[data-act]'); if (!t || !el.contains(t) || t.disabled) return;
      var a = t.getAttribute('data-act'), v = t.getAttribute('data-v'); if (v === null) v = t.getAttribute('data-val');
      if (!A[a]) return; if (st.saveErr && a !== 'save') st = Object.assign({}, st, { saveErr: null }); A[a](v, t); if (a !== 'close') draw();
    });
    var idle = {};
    var ANGKA = { qv: 1, pv: 1, fee: 1, kv: 1, pajakV: 1, avg: 1 }; // kolom angka: titik ribuan disisipkan saat diketik
    root.HF.listen.on(el, 'input', function (e) {
      var k = e.target.getAttribute && e.target.getAttribute('data-in'); if (!k) return;
      if (fm && (st.sheet === 'lokasi' || st.sheet === 'manual') && (k === 'nama' || k === 'gram' || k === 'harga')) {
        var v0 = e.target.value;
        if (k !== 'nama') { // kolom angka di form Aset manual: titik ribuan otomatis, sama dengan kolom lain
          var tp = e.inputType || '', ok0 = !HF.angka.analisis(fm.v[k] || '').galat, rw = fm.raw && fm.raw[k];
          var an = HF.angka.analisis(ok0 && !rw && ((tp === 'insertText' && e.data !== '.') || /^delete/.test(tp)) ? v0.replace(/\./g, '') : v0);
          if (!an.galat || an.galat.jenis === 'karakter') { var ps = HF.angka.kursor(v0, e.target.selectionStart == null ? v0.length : e.target.selectionStart, an.teks); if (an.teks !== v0) { e.target.value = an.teks; if (e.target.setSelectionRange) e.target.setSelectionRange(ps, ps); } v0 = an.teks; }
          fm.raw = fm.raw || {}; fm.raw[k] = e.data === '.' ? true : (/\.$/.test(v0) ? !!fm.raw[k] : (an.galat && an.galat.jenis !== 'karakter' ? !!fm.raw[k] : false));
        }
        fm.v[k] = v0; return draw();
      }
      var nilai = e.target.value;
      if (ANGKA[k]) {
        /* Titik yang kita sisipkan sendiri bukan ketikan pengguna: bila sebelumnya valid dan yang diketik angka (atau menghapus), buang dulu titiknya
           lalu rapikan lagi. Titik yang diketik sendiri, atau tempelan, dianalisis apa adanya (supaya "0.0225" terdeteksi). */
        var tipe = e.inputType || '', wasOk = !HF.angka.analisis(st[k] || '').galat;
        var raw = st.nRaw || {}, ulang = wasOk && !raw[k] && ((tipe === 'insertText' && e.data !== '.') || /^delete/.test(tipe));
        var a = HF.angka.analisis(ulang ? nilai.replace(/\./g, '') : nilai);
        if (!a.galat || a.galat.jenis === 'karakter') { // valid: rapikan dengan titik ribuan dan jaga posisi kursor
          var pos = HF.angka.kursor(nilai, e.target.selectionStart == null ? nilai.length : e.target.selectionStart, a.teks);
          if (a.teks !== nilai) { e.target.value = a.teks; if (e.target.setSelectionRange) e.target.setSelectionRange(pos, pos); }
          nilai = a.teks;
        }
      }
      var p = {}; p[k] = nilai;
      if (ANGKA[k]) { // ingat bila titik diketik pengguna (bukan sisipan kita) selama kolom itu masih mentah
        var r2 = Object.assign({}, st.nRaw || {}), ga = HF.angka.analisis(nilai).galat;
        r2[k] = e.data === '.' ? true : (/\.$/.test(nilai) ? !!r2[k] : (ga && ga.jenis !== 'karakter' ? !!r2[k] : false));
        p.nRaw = r2;
        if ((st.nBlur || {})[k]) { var nb = Object.assign({}, st.nBlur); delete nb[k]; p.nBlur = nb; } // mengetik lagi: tanda ragu menunggu jeda lagi
      }
      st = Object.assign({}, st, p); if (k === 'sq') cariJalan(); draw();
      /* Yang masih ragu (titik atau koma ambigu) dulu baru ditandai saat kolom ditinggalkan, jadi sering telat dilihat. Sekarang ditandai juga
         bila pengetikan berhenti 0,6 detik; selama masih mengetik tidak mengganggu ("0." menuju "0,5"). */
      if (ANGKA[k]) { clearTimeout(idle[k]); idle[k] = setTimeout(function () { if (!el.isConnected || !el.querySelector('.ct') || (st.nBlur || {})[k]) return; var b = Object.assign({}, st.nBlur || {}); b[k] = true; st = Object.assign({}, st, { nBlur: b }); draw(); }, 600); }
    });
    root.HF.listen.on(el, 'focusout', function (e) { // yang masih ragu ditandai setelah kolom ditinggalkan
      var k = e.target.getAttribute && e.target.getAttribute('data-in');
      if (k && ANGKA[k] && !(st.nBlur || {})[k]) { var b = Object.assign({}, st.nBlur || {}); b[k] = true; st = Object.assign({}, st, { nBlur: b }); draw(); }
    });
    draw();
    return { state: function () { return st; } };
  }

  root.HF = root.HF || {};
  root.HF.catatScreen = { mount: mount };
})(typeof globalThis !== 'undefined' ? globalThis : this);
