/* Layar Harga aset (board Harga aset A sampai L): harga tiap aset dengan tren, dan mengatur aset itu sendiri (sumber harga, nama, jenis, tambah, hapus).
   Gabungan layar lama Harga terkini dan Kelola aset. Daftar dari HF.hargaAset, aturan dan isi lembar dari HF.kelola (engine), HTML lembar dari
   HF.hargaAsetLembar; berkas ini hanya HTML daftar dan interaksi. Perubahan tampil seketika (HF.kelola.patch), server menyusul; gagal = kembali ke
   keadaan sebelumnya dan pesan. Pembaruan di tempat lewat HF.morph (lembar masuk memutar animasinya sekali). */
(function (root) {
  'use strict';
  var tok = 0; // tanda pemilik #app (HF.listen.own): timer dan jawaban server tidak menggambar bila layar sudah berganti
  var F = root.HF.setupForm, esc = F.esc, K = root.HF.kelola, H = root.HF.hargaAset;
  function svg(isi, x) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (x || '') + '>' + isi + '</svg>'; }
  var BACK = svg('<path d="m15 18-6-6 6-6"></path>', ' width="20" height="20"'), CHEV = svg('<path d="m9 18 6-6-6-6"></path>');
  var CEK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>';
  var PENSIL = svg('<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"></path><path d="m15 5 4 4"></path>');
  var PUTAR = svg('<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"></path><path d="M21 3v5h-5"></path><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"></path><path d="M8 16H3v5"></path>');
  var AWAS = svg('<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"></path><path d="M12 9v4"></path><path d="M12 17h.01"></path>');
  var BACKS = { alat: 'Alat', aset: 'Aset', beranda: 'Beranda', zakat: 'Zakat mal' };
  var M, ui, fm = null, history = null, elRef = null, toastT = null;

  function head(v) {
    var dari = BACKS[M.dari] ? M.dari : 'alat';
    return '<div class="hf-head"><a href="#/' + dari + '" data-back style="align-self: flex-start; display: inline-flex; align-items: center; gap: 4px; min-height: 44px; font-size: 15px; font-weight: 600; text-decoration: none; line-height: 22px;">' + BACK + BACKS[dari] + '</a>' +
      '<h1 class="title" style="margin: 0;">Harga aset</h1><div style="display: flex; flex-wrap: nowrap; gap: 8px; overflow-x: auto; scrollbar-width: none; margin: 0 -16px; padding: 0 16px 6px;" role="group" aria-label="Jenis aset">' +
      v.chips.map(function (c) { return '<button class="hf-chip" type="button" aria-pressed="' + c.pressed + '" data-act="grp" data-v="' + esc(c.l) + '" style="flex: none;">' + esc(c.l) + '</button>'; }).join('') + '</div></div>';
  }

  /** Satu aset. Dua baris: kode dan harga satuan; di bawahnya nama lengkap dan sumber harga, lalu tren, dolar, dan perubahan 24 jam. */
  function row(r, tua) {
    var kanan = r.perlu ? '<span class="hf-badge hf-badge-loss">Perlu diisi</span>' : '<span class="hf-ha-harga">' + esc(r.p) + '<span class="hf-ha-per">' + esc(r.per) + '</span></span>';
    var nama = '<span class="hf-ha-nama"><span class="hf-ha-n">' + esc(r.n) + '</span>' + (r.cek ? '<span class="hf-ha-cek" role="img" aria-label="dimiliki">' + CEK + '</span>' : '') + '</span>';
    var ket = '<span class="hf-ha-ket">' + (r.isi ? PENSIL : '') + '<span>' + esc(r.s) + '</span></span>', ch = '';
    if (!r.satu) {
      var t = r.tr, col = tua || !t || !t.k ? 'var(--ink-muted)' : (t.k < 0 ? 'var(--loss)' : 'var(--gain)');
      ch = '<span class="hf-ha-ch">' + (t ? '<svg viewBox="0 0 52 20" width="36" height="14" aria-hidden="true"><polyline points="' + t.pts.map(function (v, k) { return (k * 52 / 7).toFixed(1) + ',' + (v * 1.7 + 1.5).toFixed(1); }).join(' ') + '" fill="none" stroke="' + col + '" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"></polyline></svg>' : '') +
        (r.us ? '<span class="hf-delta hf-delta-flat">' + esc(r.us) + '</span>' : '') + (t ? '<span class="hf-delta ' + (tua || !t.k ? 'hf-delta-flat' : (t.k < 0 ? 'hf-delta-down' : 'hf-delta-up')) + '">' + esc(t.t) + '</span>' : '') + '</span>';
    }
    return '<button type="button" class="hf-ha' + (r.satu ? ' hf-ha-satu' : '') + '" data-act="' + (r.hid ? 'hid-buka' : 'buka') + '" data-v="' + (r.hid ? '' : r.i) + '"><span class="hf-ha-isi"><span class="hf-ha-b1">' + nama + (r.satu ? '' : kanan) + '</span><span class="hf-ha-b2">' + ket + ch + '</span></span>' + (r.satu ? kanan : '') + CHEV + '</button>';
  }
  function kartu(g, tua) {
    return '<section class="hf-card" style="padding: 0; gap: 0; overflow: hidden;" aria-label="' + esc(g.t) + '">' + (g.paths ? '<header class="hf-ha-kop">' + svg(g.paths.map(function (d) { return '<path d="' + d + '"></path>'; }).join(''), ' style="color: var(--' + (g.emas ? 'gold' : 'brand') + ');"') +
      '<span class="hf-ha-kop-t">' + esc(g.t) + '</span><span class="hf-ha-kop-k">' + esc(g.ket) + '</span></header>' : '') + '<div style="padding: 0 16px;">' + g.rows.map(function (r) { return row(r, tua); }).join('') + '</div></section>';
  }

  function main(v) {
    var sibuk = ui.busySegar ? ' aria-busy="true"' : '';
    var h = '<main class="hf-scroll" style="flex: 1; min-height: 0; overflow-y: auto; padding: 16px 16px 24px; display: flex; flex-direction: column; gap: 16px;"><div style="display: flex; flex-direction: column; gap: 8px;">' +
      '<div class="hf-toggle hf-ha-saklar" role="group" aria-label="Aset yang tampil"><button type="button" aria-pressed="' + v.own + '" data-act="own" data-v="1"><span class="hf-ha-cek" aria-hidden="true">' + CEK + '</span>Dimiliki</button><button type="button" aria-pressed="' + !v.own + '" data-act="own" data-v="">Semua aset</button></div>' +
      (v.status ? '<div class="hf-ha-segar"><span class="hf-ha-segar-t">' + esc(v.status) + '</span><button class="hf-btn hf-btn-ghost hf-btn-sm" type="button" data-act="segar"' + sibuk + '>' + PUTAR + 'Segarkan</button></div>' : '') + '</div>';
    if (v.lama) h += '<div class="hf-ha-lama" role="status">' + AWAS + '<div class="hf-ha-lama-isi"><span class="hf-ha-lama-t">' + esc(v.lama) + '</span><ul><li>Cek internet, lalu coba lagi.</li><li>Masih gagal? Ketuk aset, isi harganya.</li></ul><button class="hf-btn hf-btn-sm" type="button" data-act="segar"' + sibuk + '>Coba lagi</button></div></div>';
    h += v.groups.map(function (g) { return kartu(g, v.tua); }).join('');
    if (v.sembunyi !== null) h += kartu({ t: 'Aset tersembunyi', rows: [{ hid: true, satu: true, n: 'Aset tersembunyi', s: 'Tidak muncul di daftar dan pilihan Catat', p: String(v.sembunyi), per: '' }] });
    if (v.kosong) h += '<p class="hf-ha-kosong">' + esc(v.kosong) + '</p>';
    return h + '</main>';
  }

  function foot() {
    return '<footer style="flex: none; padding: 12px 16px calc(var(--safe-bottom) + 12px); display: flex; flex-direction: column; gap: 8px; background: var(--surface-raised); border-top: 1px solid var(--line);">' +
      '<button class="hf-btn hf-btn-primary hf-btn-block" type="button" data-act="tambah">Tambah aset</button></footer>';
  }

  function overlays() {
    var sheet = '', toast = '', S = null;
    if (ui.sheet === 'manual' && fm) sheet = F.render(fm);
    else { S = K.sheet(M.data, ui); if (S) sheet = root.HF.hargaAsetLembar(S); }
    if (ui.toast) toast = '<div class="hf-toast" role="status" style="--toast-bottom: calc(var(--safe-bottom) + 89px);"><span>' + esc(ui.toast) + '</span></div>';
    else if (M.simpan) toast = '<div class="hf-toast" role="status" style="--toast-bottom: calc(var(--safe-bottom) + 89px);"><span>' + esc(M.simpan.text) + '</span><a class="hf-btn hf-btn-sm hf-btn-on-ink" href="#/riwayat" style="flex: none;">Lihat</a></div>';
    return '<div class="rw-slot">' + sheet + '</div><div class="rw-slot">' + toast + '</div>';
  }

  function html() { var v = H.view(M.data, ui); return head(v) + main(v) + foot() + overlays(); }
  function paint() { if (!root.HF.listen.mine(elRef, tok)) return; root.HF.morph(elRef, html()); }

  function say(t, ms) { ui.toast = t; clearTimeout(toastT); toastT = setTimeout(function () { ui.toast = ''; if (elRef && elRef.querySelector('.hf-scroll')) paint(); }, ms || 4000); }
  function today() { if (M.hariIni) return M.hariIni; var n = new Date(), p = function (x) { return ('0' + x).slice(-2); }; return n.getFullYear() + '-' + p(n.getMonth() + 1) + '-' + p(n.getDate()); }
  function close() { ui = Object.assign({}, ui, { sheet: null, opt: null, nama: undefined, harga: undefined, kelas: undefined, gram: undefined, q: '', pk: 'Semua', hasil: [], cariGagal: false, mencari: false, busy: '' }); fm = null; seqCari++; clearTimeout(tCari); }

  /* Pencarian jaringan (crypto dari CoinGecko di browser, saham lewat server): tertunda 350 ms, hasil lama dibuang bila ketikan berganti. */
  var seqCari = 0, tCari = null;
  function cariJalan() {
    var q = String(ui.q || '').trim(); clearTimeout(tCari); var my = ++seqCari;
    ui.hasil = []; ui.cariGagal = false; ui.mencari = false;
    if (!M.net || q.length < 2) return;
    ui.mencari = true; // "Mencari..." tampil seketika; hasil tiap sumber langsung ditampilkan begitu datang (crypto tidak menunggu saham dari server)
    tCari = setTimeout(function () {
      var gagal = 0, sisa = 2;
      function selesai(items) {
        if (my !== seqCari) return;
        if (items) ui.hasil = ui.hasil.concat(items); else gagal++;
        sisa--; ui.mencari = sisa > 0; ui.cariGagal = sisa === 0 && gagal > 0 && !ui.hasil.length;
        if (elRef) paint();
      }
      M.net.crypto(q).then(selesai, function () { selesai(null); });
      M.net.saham(q).then(selesai, function () { selesai(null); });
    }, 350);
  }
  function urutPopuler() { if (M.net && M.net.markets && !ui.urut && !ui.urutMinta) { ui.urutMinta = true; M.net.markets().then(function (ids) { if (ids && elRef) { ui.urut = ids; paint(); } }, function () { /* urutan tetap dipakai */ }); } }

  /** Terapkan perubahan lokal seketika, kirim ke server; gagal = kembali ke keadaan sebelumnya. */
  function ubahData(aksi, p, kirim, toastOk) {
    history = M.data; M.data = K.patch(M.data, aksi, p, today()); close(); say(toastOk);
    if (!M.on) return;
    Promise.resolve(kirim()).then(function () { return M.refresh ? M.refresh() : null; }).then(function (d) { if (d && elRef) { M.data = d; paint(); } }).catch(function (e) {
      M.data = history; say((e && e.message) || 'Tidak tersimpan. Coba lagi.'); if (elRef) paint();
    });
  }

  var A = {
    buka: function (v) { ui = Object.assign({}, ui, { sheet: 'ubah', sel: +v, opt: null, nama: undefined, harga: undefined, kelas: undefined, gram: undefined }); },
    grp: function (v) { ui.grp = v; }, own: function (v) { ui.own = !!v; },
    segar: function () {
      if (ui.busySegar) return;
      if (!M.on || !M.on.segar) { M.data = Object.assign({}, M.data, { live: true }); return; } // data contoh: "Coba lagi" memulihkan (board Harga aset D)
      ui.busySegar = true;
      Promise.resolve(M.on.segar()).then(function (r) { ui.busySegar = false; if (r && r.data) M.data = r.data; say((r && r.pesan) || 'Harga diperbarui'); paint(); })
        .catch(function (e) { ui.busySegar = false; say((e && e.message) || 'Belum bisa memperbarui harga. Coba lagi.'); paint(); });
    },
    'awal-buka': function () { ui.added = { n: M.data.A[ui.sel].a }; A['saldo-awal'](); },
    'hid-buka': function () { ui = Object.assign({}, ui, { sheet: 'tersembunyi', hid: 0 }); },
    'hid-pilih': function (v) { ui.hid = +v; },
    tutup: function () { close(); }, nanti: function () { var n = ui.added ? ui.added.n : ''; close(); say(n + ' ditambahkan · belum dimiliki'); },
    tambah: function () { ui = Object.assign({}, ui, { sheet: 'tambah', q: '', pk: 'Semua', hasil: [], cariGagal: false }); urutPopuler(); },
    cat: function (v) { ui.pk = v; },
    'cari-ulang': function () { cariJalan(); },
    'seg-kelas': function (v) { ui.kelas = v; },
    radio: function (v) { ui.opt = +v; },
    ubah: function () { ui = Object.assign({}, ui, { sheet: 'ubah' }); },
    'hapus-buka': function () { ui = Object.assign({}, ui, { sheet: 'hapus' }); },
    'simpan-ubah': function () {
      var S = K.sheet(M.data, ui), r = M.data.A[ui.sel], otomatis = S.opts[S.optDef].l === 'Otomatis';
      var o = { nama: S.fields[0].v, otomatis: otomatis, harga: otomatis ? '' : S.fields2[0].v };
      if (r.jenisBisa) { o.kelas = ui.kelas || r.kelasAset || r.kelas; if (o.kelas !== 'Crypto') o.gram = ui.gram === undefined || ui.gram === null ? (r.gramTeks || '') : ui.gram; }
      var e = K.cekUbah({ canAuto: r.canAuto || r.tetap, punyaHarga: r.punyaHarga, unit: r.unit.replace(' · US$', ''), jenisBisa: r.jenisBisa }, o);
      if (e) return say(e);
      var gfi = !otomatis && r.perlu;
      ubahData('ubah', { i: ui.sel, nama: o.nama, otomatis: otomatis, harga: o.harga, kelas: o.kelas, gram: o.gram }, function () { return M.on.ubah(r.id, o); }, gfi ? 'Harga ' + r.a + ' disimpan' : 'Aset diperbarui');
    },
    hapus: function () { var r = M.data.A[ui.sel]; ubahData('hapus', { i: ui.sel }, function () { return M.on.status(r.id, 'hapus'); }, r.a + ' dihapus'); },
    sembunyikan: function () { var r = M.data.A[ui.sel]; ubahData('sembunyikan', { i: ui.sel }, function () { return M.on.status(r.id, 'sembunyikan'); }, r.a + ' disembunyikan · lihat di Aset tersembunyi'); },
    tampilkan: function () { var r = M.data.HID[ui.hid || 0]; if (!r) return; ubahData('tampilkan', { i: ui.hid || 0 }, function () { return M.on.status(r.id, 'tampilkan'); }, r.a + ' tampil lagi di daftar'); },
    'pick-kat': function (v) {
      var pilih = null; K.picker(M.data, ui).sections.forEach(function (sc) { sc.items.forEach(function (i) { if ((i.key || i.id) === v) pilih = i; }); });
      if (!pilih || ui.busy) return;
      if (M.on && M.on.cari) { // data nyata: server mengecek harga dulu, jadi lembar menunggu jawabannya (tidak optimistik)
        ui.busy = v; say('Mengambil harga ' + pilih.n + '...', 20000);
        var item = { key: pilih.key, n: pilih.n, nm: pilih.nm, c: pilih.c };
        Promise.resolve(M.on.cari(item)).then(function (baris) {
          return Promise.resolve(M.refresh ? M.refresh() : null).then(function (d) { return [baris, d]; });
        }).then(function (x) {
          seqCari++; if (!elRef) return; var d = x[1], r = d && d.A.filter(function (y) { return y.id === (x[0] && x[0].aset_id); })[0];
          if (d) M.data = d;
          ui = Object.assign({}, ui, { sheet: 'saldo', q: '', pk: 'Semua', hasil: [], cariGagal: false, busy: '', toast: '', added: { n: (r && r.a) || pilih.n, harga: 'Otomatis · ' + (r && r.b ? r.b + ' ' + r.per : 'harga menyusul'), c: pilih.c } });
          paint();
        }).catch(function (e) { ui.busy = ''; say((e && e.message) || 'Tidak tersimpan. Coba lagi.'); if (elRef) paint(); });
        return;
      }
      var k = M.data.KAT.filter(function (y) { return y.id === pilih.id; })[0]; if (!k) return; v = k.id; // data contoh: perubahan lokal seketika
      history = M.data; M.data = K.patch(M.data, 'katalog', { id: v }, today());
      ui = Object.assign({}, ui, { sheet: 'saldo', q: '', pk: 'Semua', added: { n: k.n, harga: 'Otomatis · ' + (M.data.A[M.data.A.length - 1].b ? M.data.A[M.data.A.length - 1].b + ' ' + k.per : 'harga menyusul'), c: k.c } });
    },
    'saldo-awal': function () { var n = ui.added ? ui.added.n : ''; close(); if (M.on && M.on.saldoAwal) M.on.saldoAwal(n); else say('Contoh: Catat saldo awal ' + n); },
    'add-manual': function () { fm = { k: 'aset', mode: 'tambah', v: Object.assign({ nama: '', jenis: null, sat: null, gram: '', harga: '' }, ui.manual || {}), pk: null, sec: 'Kembali ke daftar' }; ui = Object.assign({}, ui, { sheet: 'manual' }); },
    'fm-close': function () { close(); }, 'fm-sec': function () { fm = null; ui = Object.assign({}, ui, { sheet: 'tambah' }); },
    sel: function () { fm.pk = fm.pk === 'jenis' ? null : 'jenis'; },
    opt: function (v) { fm.v.jenis = v; fm.pk = null; fm.v.sat = null; },
    seg: function (v) { fm.v.sat = v; },
    'fix-fm': function (v, t) { var k = t.getAttribute('data-f'), g = root.HF.angka.analisis(fm.v[k]).galat; if (g && g.perbaiki) fm.v[k] = root.HF.angka.analisis(g.perbaiki).teks; },
    'fm-save': function () {
      var v = fm.v, nama = String(v.nama || '').trim(); if (!nama || !v.jenis) return;
      var units = F.MU[v.jenis], sat = units.indexOf(v.sat) >= 0 ? v.sat : units[0];
      if (!(K.num(v.harga) > 0)) { fm.error = { title: 'Harga belum diisi', text: 'Isi harga per ' + sat + ' hari ini.' }; return; }
      if (M.data.A.some(function (r) { return r.a.toLowerCase() === nama.toLowerCase(); })) { fm.error = { title: 'Nama sudah dipakai', text: 'Sudah ada aset bernama "' + nama + '".' }; return; }
      var d = { nama: nama, kelas: v.jenis, satuan: sat, gram_per_unit: v.gram, harga: v.harga };
      history = M.data; M.data = K.patch(M.data, 'manual', { nama: nama, kelas: v.jenis, satuan: sat, harga: v.harga }, today());
      ui = Object.assign({}, ui, { sheet: 'saldo-manual', added: { n: nama, harga: 'Manual · Rp ' + v.harga + ' per ' + sat, c: v.jenis } }); fm = null;
      if (M.on) Promise.resolve(M.on.manual(d)).then(function () { return M.refresh ? M.refresh() : null; }).then(function (x) { if (x && elRef) { M.data = x; paint(); } })
        .catch(function (e) { M.data = history; close(); say((e && e.message) || 'Tidak tersimpan. Coba lagi.'); paint(); });
    }
  };

  /** m = { data, ui?, buka?: aset_id yang lembar Ubah-nya langsung terbuka, toast?, simpan?, dari?, hariIni?, on?: { segar, ubah, status, katalog, manual, saldoAwal }, refresh?: () => Promise<data>, real }. */
  function mount(el, m) {
    M = m; elRef = el; fm = null; history = null;
    ui = Object.assign({ sheet: null, sel: 0, opt: null, pk: 'Semua', q: '', hid: 0, toast: '', added: null, grp: 'Semua', own: m.data.A.some(function (r) { return r.own; }) }, m.ui || {}); // belum ada yang dimiliki: langsung Semua aset
    if (m.toast) ui.toast = m.toast;
    var i = m.buka ? m.data.A.findIndex(function (r) { return r.id === m.buka; }) : -1; if (i >= 0) A.buka(i);
    if (ui.sheet === 'manual') A['add-manual']();
    el.innerHTML = html();
    var c = el.querySelector('[aria-label="Jenis aset"] [aria-pressed="true"]'); if (c) c.parentElement.scrollLeft = c.offsetLeft - c.parentElement.offsetLeft - 160; // chip yang dipilih terlihat
    root.HF.listen.reset(el); tok = root.HF.listen.own(el);
    if (m.toast && m.real) say(m.toast); // toast dari layar lain (Saldo awal ... tersimpan) hilang sendiri
    root.HF.listen.on(el, 'click', function (e) {
      var t = e.target.closest('[data-act]'); if (!t || !el.contains(t) || t.disabled) return;
      var a = t.getAttribute('data-act'), v = t.getAttribute('data-v'); if (v === null) v = t.getAttribute('data-val');
      if (!A[a]) return; if (a === 'awal-buka') e.preventDefault(); A[a](v, t); // tautan Catat saldo awal: lewat saldoAwal supaya asetnya langsung terpilih
      if (el.querySelector('.hf-scroll')) paint();
    });
    root.HF.listen.on(el, 'input', function (e) {
      var k = e.target.getAttribute && e.target.getAttribute('data-in'); if (!k) return;
      var v = e.target.value;
      if (fm && ui.sheet === 'manual') { fm.v[k] = v; fm.error = null; paint(); return; }
      if (k === 'q') { ui.q = v; cariJalan(); paint(); } else ui[k] = v; // nama, harga, gram: tidak digambar ulang supaya kursor tetap
    });
  }

  /** Data baru dari luar (garis tren yang datang belakangan): digambar di tempat, pilihan chip, saklar, dan lembar yang terbuka tetap. */
  function update(d) { if (!M || !elRef) return; M.data = d; paint(); }

  root.HF = root.HF || {};
  root.HF.hargaAsetScreen = { mount: mount, update: update };
})(typeof globalThis !== 'undefined' ? globalThis : this);
