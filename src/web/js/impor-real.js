/* Alat › Import / Export dengan data nyata: pilih file (dibaca di perangkat, HF.xlsxBaca), Periksa (HF.impor.analisis),
   Lengkapi aset, Simpan (apiImpor, server memeriksa ulang), Urungkan (apiImporUrungkan), template dan Export dibuat di perangkat (HF.berkasKlien; PDF lewat apiPdf). */
(function (root) {
  'use strict';
  var IC = { trx: ['M8 3 4 7l4 4', 'M4 7h16', 'm16 21 4-4-4-4', 'M20 17H4'], cal: ['M8 2v4', 'M16 2v4', 'M3 10h18', 'M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2'], aset: ['M13.744 17.736a6 6 0 1 1-7.48-7.48', 'M15 6h1v4', 'm6.134 14.768.866-.5 2 3.464', 'M22 8a6 6 0 1 1-12 0 6 6 0 0 1 12 0'] };
  var BR = 'hf-badge hf-badge-brand', NE = 'hf-badge';
  function low(s) { return String(s || '').replace(/\s+/g, ' ').trim().toLowerCase(); }
  function kode() { var k = ''; while (k.length < 6) k += Math.floor(Math.random() * 36).toString(36); return k.toUpperCase(); }

  function real(s, hooks) {
    var H = root.HF, state = s;
    var scr = function () { H.imporScreen.refresh(); };
    var periksa = function (ui) { ui.hasil = H.impor.analisis(state, ui.book, { lengkapi: ui.lengkapi || {}, lewati: ui.lewati || [], anggota: ui.anggota || {}, lokasi: ui.lokasi || {} }); };
    var muatUlang = function () { return H.api.call('apiState').then(function (s2) { state = s2; if (hooks.ubah) hooks.ubah(s2); }); };

    function vals(ui) {
      var X = Object.assign({}, H.laporan.fromState(state, {}).exX, { ctx: '', jenis: 'lengkap' });
      var base = { tab: ui.tab || 'imp', stage: ui.stage || 1, file: !!ui.fileName, reading: !!ui.reading, saving: !!ui.saving, undone: !!ui.undone, toast: ui.toast || '', fileName: ui.fileName || '', exX: X, exE: null, legend: [{ n: 0 }, { n: 0 }, { n: 0 }], rows: [], errs: [], perlu: { items: [], n: 0, sudah: [], done: [] }, recog: { n: 0 }, fm: null };
      if (ui.gagal) return Object.assign(base, { gagal: ui.gagal });
      var h = ui.hasil, n = h ? h.n : { baris: 0 };
      base.label = { 1: 'Pilih file (1/3)', 2: 'Periksa (2/3)', 3: ui.undone ? 'Diurungkan' : 'Selesai (3/3)' }[base.stage];
      base.fileMeta = ui.reading ? 'Membaca file…' : 'Template dikenali · ' + n.baris + ' baris'; base.nBaris = n.baris;
      if (h) {
        var saldoFile = h.trx.filter(function (o) { return o.t.jenis === 'Saldo awal'; }).length;
        base.rows = [{ n: 'Transaksi', d: n.trx ? n.trx + ' baris · termasuk ' + saldoFile + ' saldo awal' : 'Tidak diisi', badge: n.trx ? 'Terbaca' : 'Kosong', cls: n.trx ? BR : NE, icon: IC.trx },
          { n: 'Nilai bulanan', d: n.nilai ? n.nilai + ' baris · total harta per bulan' : 'Tidak diisi', badge: n.nilai ? 'Terbaca' : 'Kosong', cls: n.nilai ? BR : NE, icon: IC.cal },
          { n: 'Aset', d: n.aset ? n.aset + ' aset · diisi sendiri' : 'Tidak diisi · aset dikenali dari katalog', badge: n.aset ? 'Terbaca' : 'Kosong', cls: n.aset ? BR : NE, icon: IC.aset }];
        base.legend = [{ l: 'Siap disimpan', n: n.ok, c: 'var(--brand)', fg: 'var(--ink)' }, { l: 'Perlu dilengkapi', n: n.need, c: 'var(--gold-fill)', fg: n.need ? 'var(--ink)' : 'var(--ink-muted)' }, { l: 'Dilewati', n: n.skip, c: 'var(--line-strong)', fg: 'var(--ink)' }];
        var sk = h.trx.filter(function (o) { return o.status === 'skip' || o.status === 'dupe'; }).map(function (o) { return { r: 'Baris ' + o.baris, t: 'Sheet Transaksi · ' + (o.status === 'dupe' ? 'sudah ada di Sheet (No. referensi sama): ' : '') + o.err }; })
          .concat(h.nilai.filter(function (o) { return o.status === 'skip'; }).map(function (o) { return { r: 'Baris ' + o.baris, t: 'Sheet Nilai bulanan · ' + o.err }; }));
        base.errs = sk.length > 12 ? sk.slice(0, 12).concat([{ r: '…', t: 'Dan ' + (sk.length - 12) + ' baris lainnya.' }]) : sk;
        base.perlu = H.impor.perlu(h, ui.lengkapi);
        base.hasilPeriksa = h;
        base.lew = H.impor.lewatView(h); base.simpanTeks = H.impor.simpanTeks(n);
        if (!n.ok && !base.perlu.n && base.lew.n) base.titel = 'Tidak ada yang bisa disimpan';
        if (ui.rinci && base.lew.n) base.rinci = H.impor.rinciView(h, ui.saring);
        if (ui.gagalSimpan) base.gagalSimpan = { n: n.ok };
        base.keluar = !!ui.keluar;
        base.namaBerikut = function (j) { return H.impor.namaBerikut(h, j); };
        base.barisNama = function (j, nama) { return H.impor.barisNama(h, j, nama); };
        if (ui.nm) { var L = H.impor.lembarNama(h, state, ui.nm); base.radio = L.radio || null; base.fm = L.fm || null; }
        base.recog = { n: h.dikenali.length, t: h.dikenali.join(', ') + '. Ada di katalog, jadi harganya terisi otomatis.' };
        base.saveLabel = 'Simpan ' + n.ok + ' baris'; base.savingLabel = 'Menyimpan ' + n.ok + ' baris…';
        base.doneNote = n.skip + ' baris dilewati, tidak ada yang berubah di Sheet Anda. Perbaiki di template, lalu import lagi.';
        var nd = h.need[ui.fmi || 0] || (base.perlu.done[ui.fmi || 0] && { nama: base.perlu.done[ui.fmi || 0].n, baris: [] });
        if (ui.sheet && nd && !ui.nm) {
          var ada = (ui.lengkapi || {})[low(nd.nama)] || {};
          base.fm = { k: 'aset', mode: 'tambah', desc: nd.nama + ' muncul di ' + nd.baris.length + ' baris sheet Transaksi, tapi tidak ada di katalog maupun sheet Aset. Lengkapi agar barisnya bisa disimpan.',
            v: Object.assign({ nama: nd.nama, jenis: ada.jenis || null, sat: ada.sat || null, gram: ada.gram || '', harga: ada.harga || '' }, ui.fmv || {}), pk: ui.fmPk || null, sec: nd.baris.length ? 'Lewati ' + nd.baris.length + ' baris' : '' };
          base.onFmSave = function (u) {
            var v = base.fm.v, units = H.setupForm.MU[v.jenis] || [], sat = units.indexOf(v.sat) >= 0 ? v.sat : units[0];
            u.lengkapi = Object.assign({}, u.lengkapi); u.lengkapi[low(nd.nama)] = { nama: String(v.nama).trim() || nd.nama, jenis: v.jenis, sat: sat, gram: H.angka.nilai(String(v.gram || '')) || '', harga: H.angka.nilai(String(v.harga || '')) || '' };
            u.lewati = (u.lewati || []).filter(function (x) { return x !== low(nd.nama); }); u.fmv = null; periksa(u);
            return { sheet: false, toast: nd.nama + ' dilengkapi · ' + nd.baris.length + ' baris siap' };
          };
          base.onFmSec = function (u) { u.lewati = (u.lewati || []).concat([low(nd.nama)]); u.fmv = null; periksa(u); return { sheet: false, toast: '' }; };
        }
      }
      if (ui.hasilSimpan) {
        var r = ui.hasilSimpan;
        base.rows = [{ n: 'Transaksi', d: r.trx + ' baris · termasuk ' + r.saldoAwal + ' saldo awal', badge: 'Tersimpan', cls: BR, icon: IC.trx }, { n: 'Nilai bulanan', d: r.nilai + ' bulan tersimpan', badge: 'Tersimpan', cls: BR, icon: IC.cal }, { n: 'Aset baru', d: r.aset + ' aset dibuat otomatis', badge: 'Tersimpan', cls: BR, icon: IC.aset }];
        base.s3Desc = ui.undone ? (ui.dihapus || (r.trx + r.nilai)) + ' baris dari file ini sudah dihapus lagi dari Google Sheet Anda. Data lain tidak berubah.' : 'Catatan lama sudah masuk ke Google Sheet Anda dan siap dipakai.';
        base.doneNote = (n.skip + (r.gagal || 0)) + ' baris dilewati, tidak ada yang berubah di Sheet Anda. Perbaiki di template, lalu import lagi.';
      }
      return base;
    }

    function muat(ui, f) {
      var ext = (String(f.name).split('.').pop() || '').toUpperCase(), size = (f.size / 1048576).toFixed(1).replace('.', ',') + ' MB';
      Object.assign(ui, { fileName: f.name, reading: true, gagal: null, hasil: null, lengkapi: {}, lewati: [], anggota: {}, lokasi: {}, nm: null, toast: '', stage: 1 }); scr();
      H.xlsxBaca.baca(f).then(function (book) {
        ui.book = book; ui.reading = false; periksa(ui);
        if (ui.hasil.masalah) ui.gagal = H.impor.gagal(ui.hasil.masalah, { file: f.name, ext: ext, sheet: book.urutan });
        scr();
      }).catch(function () { ui.reading = false; ui.gagal = H.impor.gagal('tidak-terbaca', { file: f.name, ext: ext, meta: ext + ' · ' + size }); scr(); });
    }

    var on = {
      template: function (ui) {
        ui.toast = 'Membuat template…'; scr();
        H.berkasKlien.template(state).then(function (r) { var x = H.unduh.simpan(r); H.imporScreen.say(x.file + ' diunduh'); }).catch(function (e) { H.imporScreen.say((e && e.message) || 'Template belum bisa dibuat. Coba lagi.'); });
      },
      pilih: function (ui) {
        var inp = root.document.createElement('input'); inp.type = 'file'; inp.accept = '.xlsx,.csv';
        inp.onchange = function () { var f = inp.files && inp.files[0]; if (f) muat(ui, f); };
        inp.click();
      },
      muat: function (ui, f) { muat(ui, f); }, // dipakai juga oleh Setup langkah 4: file yang dipilih di sana langsung dibaca di layar Import
      ganti: function (ui) { Object.assign(ui, { fileName: '', book: null, hasil: null, gagal: null, stage: 1, reading: false }); },
      periksa: function (ui) { if (ui.hasil) ui.stage = 2; },
      ulangPeriksa: function (ui) { if (ui.book) periksa(ui); },
      kembali: function (ui, reset) { ui.stage = 1; if (reset) { ui.anggota = {}; ui.lokasi = {}; ui.lengkapi = {}; ui.lewati = []; ui.nm = null; ui.rinci = false; if (ui.book) periksa(ui); } },
      csv: function (jenis) {
        var ui = H.imporScreen.state(), h = ui.hasil; if (!h) return;
        var dasar = String(ui.fileName || 'file').replace(/\.[^.]+$/, ''), isi = jenis === 'periksa' ? H.impor.csvPeriksa(h) : H.impor.csvLewat(h);
        H.unduh.simpan({ file: (jenis === 'periksa' ? 'Hasil-periksa-' : 'Baris-dilewati-') + dasar + '.csv', mime: 'text/csv', blob: new root.Blob(['\ufeff' + isi], { type: 'text/csv;charset=utf-8' }) });
        H.imporScreen.say(jenis === 'periksa' ? 'Hasil periksa diunduh' : 'Baris yang dilewati diunduh');
      },
      simpan: function (ui) {
        if (!ui.hasil || ui.saving) return;
        ui.saving = true; ui.toast = ''; scr();
        H.api.call('apiImpor', ui.book, { lengkapi: ui.lengkapi || {}, lewati: ui.lewati || [], anggota: ui.anggota || {}, lokasi: ui.lokasi || {}, batch: kode() }).then(function (r) {
          ui.saving = false; ui.stage = 3; ui.hasilSimpan = r; ui.undone = false; scr(); return muatUlang();
        }).catch(function () { ui.saving = false; ui.gagalSimpan = true; scr(); });
      },
      urung: function (ui) {
        var b = ui.hasilSimpan && ui.hasilSimpan.batch; if (!b) return;
        ui.toast = ''; H.api.call('apiImporUrungkan', b).then(function (r) { ui.undone = true; ui.dihapus = r.baris; scr(); return muatUlang(); }).catch(function (e) { H.imporScreen.say((e && e.message) || 'Belum bisa diurungkan.'); });
      },
      ulang: function (ui) { Object.assign(ui, { stage: 1, fileName: '', book: null, hasil: null, hasilSimpan: null, undone: false, gagal: null, anggota: {}, lokasi: {}, lengkapi: {}, lewati: [], nm: null, rinci: false, gagalSimpan: false, keluar: false }); },
      ekspor: function (e) { return H.berkasKlien.ekspor(state, e).then(H.unduh.simpan); },
      buka: function (r) { H.unduh.buka(r); }, bagikan: function (r) { H.unduh.bagikan(r); }
    };
    return { vals: vals, on: on };
  }
  root.HF = root.HF || {};
  root.HF.imporLayar = { real: real };
})(typeof globalThis !== 'undefined' ? globalThis : this);
