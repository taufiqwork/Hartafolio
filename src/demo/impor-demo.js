/**
 * DATA CONTOH (demo) untuk Alat › Import / Export, disalin dari logika board 10-Import* (renderVals, ALAT = true).
 * Dipakai dengan `?demo=<keadaan>#/impor`. Bisa dihapus bersama src/demo/. Bentuk keluaran sama dengan HF.impor.view.
 */
(function (root) {
  'use strict';
  var IC = {
    trx: ['M8 3 4 7l4 4', 'M4 7h16', 'm16 21 4-4-4-4', 'M20 17H4'],
    cal: ['M8 2v4', 'M16 2v4', 'M3 10h18', 'M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2'],
    aset: ['M13.744 17.736a6 6 0 1 1-7.48-7.48', 'M15 6h1v4', 'm6.134 14.768.866-.5 2 3.464', 'M22 8a6 6 0 1 1-12 0 6 6 0 0 1 12 0']
  };
  /* Board 4j, 4k, 4r, 4s, 4t: dua aset baru dan dua anggota yang belum ada. Hasil periksa tiruan dihitung dari pilihan (ui), lalu
     kartu dan lembar memakai HF.impor.perlu / lembarNama yang sama dengan data nyata. */
  var CAMPUR = { banyak: {}, tentukan: { nm: { j: 'A', nama: 'Fulan', step: 'tentukan', pilih: 'tambah' } }, gabung: { nm: { j: 'A', nama: 'Fulan', step: 'gabung', pilih: 'gabung', ke: 'PM2' } },
    keluar: { keluar: true }, digabung: { anggota: { fulan: { gabung: 'PM2' } } }, 'tambah-anggota': { nm: { j: 'A', nama: 'Fulan', step: 'tambah', pilih: 'tambah' } },
    'tentukan-lokasi': { lokasi: true, nm: { j: 'L', nama: 'Tokopedia Emas', step: 'tentukan', pilih: 'tambah' } } };
  function low(x) { return String(x || '').trim().toLowerCase(); }
  function stateCampur() {
    var A = [['PM1', 'Azlan', 'Diri sendiri', true, 8], ['PM2', 'Al Ghafiqi', 'Anak', false, 4], ['PM3', 'M. Yahya', 'Anak', false, 4], ['PM4', 'Yumna', 'Anak', false, 3]], trx = [];
    A.forEach(function (a) { for (var i = 0; i < a[4]; i++) trx.push({ anggota_id: a[0], aset_id: 'AS' + i, status: 'aktif' }); });
    return { anggota: A.map(function (a) { return { anggota_id: a[0], nama: a[1], hubungan: a[2], is_pengelola: a[3], aktif: true }; }), lokasi: [['LK1', 'Binance', 'Exchange crypto'], ['LK2', 'Pegadaian', 'Emas digital'], ['LK3', 'Brankas rumah', 'Simpanan fisik']].map(function (l) { return { lokasi_id: l[0], nama: l[1], jenis: l[2], aktif: true }; }), transaksi: trx };
  }
  function hasilCampur(S, st, D) {
    var opsiA = Object.assign({}, D.anggota, st.anggota), lengkapi = st.lengkapi || {}, lewati = st.lewati || [], h = { trx: [], need: [], needAnggota: [], needLokasi: [], selesaiAnggota: [], selesaiLokasi: [] }, n = { ok: 71, need: 14, skip: 3 };
    [['Emas perhiasan', [3, 4, 5, 6, 7]], ['Kebun Sawit Jambi', [20, 21]]].forEach(function (a) {
      var k = low(a[0]);
      if (lengkapi[k]) { n.ok += a[1].length; n.need -= a[1].length; a[1].forEach(function () { h.trx.push({ status: 'ok', aset: { manual: a[0] } }); }); }
      else if (lewati.indexOf(k) >= 0) { n.skip += a[1].length; n.need -= a[1].length; }
      else h.need.push({ nama: a[0], baris: a[1] });
    });
    [['Fulan', [31, 33, 40, 41]], ['Siti', [50, 51, 52]]].forEach(function (a) {
      var o = opsiA[low(a[0])], ke = o && o.gabung && S.anggota.filter(function (m) { return m.anggota_id === o.gabung; })[0];
      if (ke || (o && o.tambah)) { n.ok += a[1].length; n.need -= a[1].length; h.selesaiAnggota.push({ nama: a[0], cara: ke ? 'gabung' : 'tambah', ke: ke ? ke.nama : o.tambah.nama, baris: a[1] }); }
      else if (o && o.lewati) { n.skip += a[1].length; n.need -= a[1].length; }
      else h.needAnggota.push({ nama: a[0], baris: a[1] });
    });
    if (D.lokasi) {
      var oL = Object.assign({}, D.lokasiOpsi, st.lokasi)['tokopedia emas'], keL = oL && oL.gabung && S.lokasi.filter(function (l) { return l.lokasi_id === oL.gabung; })[0], bL = [70, 71];
      n.ok -= 2; n.need += 2;
      if (keL || (oL && oL.tambah)) { n.ok += 2; n.need -= 2; h.selesaiLokasi.push({ nama: 'Tokopedia Emas', cara: keL ? 'gabung' : 'tambah', ke: keL ? keL.nama : oL.tambah.nama, baris: bL }); }
      else if (oL && oL.lewati) { n.skip += 2; n.need -= 2; }
      else h.needLokasi.push({ nama: 'Tokopedia Emas', baris: bL });
    }
    h.n = n; return h;
  }
  /* Board 4l, 4m, 4n, 4o, 4p, 4q: baris dilewati dan gagal simpan. Baris contoh dibuat dengan bentuk yang sama seperti keluaran HF.impor.analisis. */
  function br(no, kol, alasan, cara, sheet) { return { baris: no, status: 'skip', err: kol.toLowerCase() + ' · ' + alasan, kol: kol, alasan: alasan, cara: cara, sheet: sheet }; }
  function ganda(no, ket) { return { baris: no, status: 'dupe', err: ket, kol: 'No. referensi', alasan: 'Sudah ada di Sheet Anda (' + ket.split(' · ').pop() + ').', cara: 'Dilewati supaya tidak tercatat dua kali. Hapus nomornya bila memang transaksi baru.' }; }
  function barisSkip() {
    return { trx: [br(31, 'Jenis', 'Jenis "Tukar" tidak dikenal.', 'Pilih dari dropdown di template.'), br(57, 'Jumlah', 'Bukan angka: "0,05 oz".', 'Tulis angkanya saja. Satuan ada di sheet Aset.'), br(61, 'Tanggal', 'Tidak terbaca: "31/02/2024".', 'Tulis dengan format 2025-03-28 atau pilih dari kalender.'),
      br(64, 'Harga', 'Kosong, padahal jenisnya Beli.', 'Isi harga per satuan, atau ubah jenis menjadi Saldo awal.'), br(68, 'Jumlah', 'Bukan angka: "2 gr".', 'Tulis angkanya saja. Satuan ada di sheet Aset.'), br(72, 'Aset', 'Kolom kosong.', 'Isi nama aset dari dropdown di template.'),
      ganda(80, 'Beli PAXG · 2024-03-02 · 22738838984383614976')],
      nilai: [br(12, 'Bulan', 'Bulan 2024-03 sudah tercatat.', 'Tidak ditimpa. Hapus barisnya dari file bila tidak perlu.'), br(15, 'Total', 'Bukan angka: "n/a".', 'Tulis angkanya saja, tanpa Rp.')] };
  }
  var LEWAT = {
    dilewati: function () { var h = barisSkip(); return { h: h, n: { ok: 79, trxOk: 72, saldoAwal: 11, nilaiOk: 7 }, baris: 88, skip: 9 }; },
    rincian: function () { var h = barisSkip(); return { h: h, n: { ok: 79, trxOk: 72, saldoAwal: 11, nilaiOk: 7 }, baris: 88, skip: 9, rinci: true }; },
    'tidak-siap': function () {
      var t = []; for (var i = 0; i < 24; i++) t.push(br(i + 2, 'Jumlah', 'Bukan angka: "' + (i % 2 ? '2 gr' : '0,05 oz') + '".', 'Tulis angkanya saja. Satuan ada di sheet Aset.'));
      return { h: { trx: t, nilai: [] }, n: { ok: 0, trxOk: 0, saldoAwal: 0, nilaiOk: 0 }, baris: 24, skip: 24 };
    },
    'sudah-ada': function () {
      var t = []; for (var i = 0; i < 76; i++) t.push(ganda(i + 3, i === 0 ? 'Beli PAXG · 2024-03-02 · 22738838984383614976' : (i === 1 ? 'Beli BTC · 2024-03-09 · 0x9f2c…b81e' : 'Beli USDT · 2024-04-01 · REF' + i)));
      return { h: { trx: t, nilai: [] }, n: { ok: 12, trxOk: 12, saldoAwal: 0, nilaiOk: 0 }, baris: 88, skip: 76, file: 'Hartafolio-Export-Azlan-2026.xlsx' };
    },
    'gagal-simpan': function () { var h = barisSkip(); return { h: h, n: { ok: 79, trxOk: 72, saldoAwal: 11, nilaiOk: 7 }, baris: 88, skip: 9, gagalSimpan: true }; }
  };
  function lewat(mulai, st) {
    var C = LEWAT[mulai](), I = root.HF.impor, v = vals('periksa', Object.assign({}, st, { fix: 'skip' }));
    v.legend = [{ l: 'Siap disimpan', n: C.n.ok, c: 'var(--brand)', fg: 'var(--ink)' }, { l: 'Perlu dilengkapi', n: 0, c: 'var(--gold-fill)', fg: 'var(--ink-muted)' }, { l: 'Dilewati', n: C.skip, c: 'var(--line-strong)', fg: 'var(--ink)' }];
    v.nBaris = C.baris; v.fileMeta = 'Template dikenali · ' + C.baris + ' baris'; if (C.file) v.fileName = C.file;
    v.lew = I.lewatView(C.h); v.simpanTeks = I.simpanTeks(C.n); v.perlu = I.perlu({ need: [], trx: [] }, {}); v.errs = []; v.recog = { n: 0 }; v.saveLabel = 'Simpan ' + C.n.ok + ' baris';
    if (!C.n.ok) v.titel = 'Tidak ada yang bisa disimpan';
    v.toast = st.toast || ''; v.fm = null; v.radio = null;
    if (C.rinci || st.rinci) v.rinci = I.rinciView(C.h, st.saring);
    if (C.gagalSimpan || st.gagalSimpan) v.gagalSimpan = { n: C.n.ok };
    return v;
  }
  function vals(mulai, st) {
    st = st || {};
    if (LEWAT[mulai]) return lewat(mulai, st);
    if (CAMPUR[mulai]) return campur(mulai, st);
    var G = { 'file-kosong': ['kosong', { file: 'Hartafolio-Template-Azlan.xlsx' }], 'bukan-template': ['bukan-template', { file: 'Catatan-emas-2024.xlsx', sheet: ['Sheet1', 'Rekap'] }], 'tidak-terbaca': ['tidak-terbaca', { file: 'laporan-broker.pdf', ext: 'PDF', meta: 'PDF · 2,4 MB' }] }[mulai];
    if (G && !st.lepas) return { gagal: root.HF.impor.gagal(G[0], G[1]), tab: 'imp', stage: 1, exX: {}, legend: [], rows: [] };
    var EXP = { 'export': ['lengkap', 'form', 'xlsx'], 'export-ringkasan': ['ringkasan', 'form', 'pdf'], 'export-membuat': ['lengkap', 'busy', 'xlsx'], 'export-berhasil': ['lengkap', 'done', 'xlsx'], 'export-berhasil-ringkasan': ['ringkasan', 'done', 'pdf'], 'export-gagal': ['lengkap', 'fail', 'xlsx'] }[mulai];
    var tab = st.tab || (EXP ? 'exp' : 'imp'), m = EXP ? 'belum' : mulai;
    var stage = { belum: 1, template: 1, file: 1, membaca: 1, periksa: 2, lengkapi: 2, siap: 2, menyimpan: 2, selesai: 3, diurungkan: 3 }[m] || 1;
    var file = st.file !== undefined ? st.file : (m !== 'belum' && m !== 'template');
    var reading = m === 'membaca' && st.file === undefined;
    var fix = st.fix === undefined ? ({ siap: 'done', menyimpan: 'done', selesai: 'done', diurungkan: 'done' }[m] || null) : st.fix;
    var sheet = st.sheet === undefined ? m === 'lengkapi' : st.sheet;
    var toast = st.toast !== undefined ? st.toast : (m === 'siap' ? 'Emas perhiasan dilengkapi · 5 baris siap' : (m === 'template' ? 'Hartafolio-Template-Azlan.xlsx diunduh' : ''));
    var N = fix === 'done' ? { ok: 86, need: 0, skip: 2 } : (fix === 'skip' ? { ok: 81, need: 0, skip: 7 } : { ok: 81, need: 5, skip: 2 });
    var errs = [{ r: 'Baris 31', t: 'Sheet Transaksi · tanggal tidak dikenali ("31/02/2024"). Tulis seperti 2025-03-28.' }, { r: 'Baris 57', t: 'Sheet Transaksi · jumlah bukan angka ("0,05 oz"). Tulis angkanya saja; satuan ada di sheet Aset.' }]
      .concat(fix === 'skip' ? [{ r: '5 baris', t: 'Emas perhiasan · belum dilengkapi, jadi tidak ikut disimpan.' }] : []);
    var BR = 'hf-badge hf-badge-brand', NE = 'hf-badge';
    var rows = stage === 3 ? [{ n: 'Transaksi', d: (fix === 'skip' ? '74' : '79') + ' baris · termasuk 11 saldo awal', badge: 'Tersimpan', cls: BR, icon: IC.trx }, { n: 'Nilai bulanan', d: '7 bulan tersimpan', badge: 'Tersimpan', cls: BR, icon: IC.cal }, { n: 'Aset baru', d: (fix === 'skip' ? '8' : '9') + ' aset dibuat otomatis', badge: 'Tersimpan', cls: BR, icon: IC.aset }]
      : [{ n: 'Transaksi', d: '81 baris · termasuk 11 saldo awal', badge: 'Terbaca', cls: BR, icon: IC.trx }, { n: 'Nilai bulanan', d: '7 baris · total harta per bulan', badge: 'Terbaca', cls: BR, icon: IC.cal }, { n: 'Aset', d: 'Tidak diisi · aset dikenali dari katalog', badge: 'Kosong', cls: NE, icon: IC.aset }];
    var undone = m === 'diurungkan';
    return {
      tab: tab, stage: stage, file: file, reading: reading, fix: fix, sheet: sheet, toast: toast, saving: m === 'menyimpan', undone: undone,
      label: { 1: 'Pilih file (1/3)', 2: 'Periksa (2/3)', 3: undone ? 'Diurungkan' : 'Selesai (3/3)' }[stage],
      fileName: 'Hartafolio-Template-Azlan.xlsx', fileMeta: reading ? 'Membaca file…' : 'Template dikenali · 88 baris', nBaris: 88, rows: rows,
      legend: [{ l: 'Siap disimpan', n: N.ok, c: 'var(--brand)', fg: 'var(--ink)' }, { l: 'Perlu dilengkapi', n: N.need, c: 'var(--gold-fill)', fg: N.need ? 'var(--ink)' : 'var(--ink-muted)' }, { l: 'Dilewati', n: N.skip, c: 'var(--line-strong)', fg: 'var(--ink)' }],
      errs: errs, perlu: root.HF.impor.perlu({ need: fix === null ? [{ nama: 'Emas perhiasan', baris: [3, 4, 5, 6, 7] }] : [], trx: fix === 'done' ? [3, 4, 5, 6, 7].map(function () { return { status: 'ok', aset: { manual: 'Emas perhiasan' } }; }) : [] },
        fix === 'done' ? { 'emas perhiasan': { nama: 'Emas perhiasan', jenis: 'Emas', sat: 'gram' } } : {}),
      recog: { n: 8, t: 'PAXG, BTC, USDT, Emas fisik, Perak fisik, GFI, BBCA, USD. Ada di katalog, jadi harganya terisi otomatis.' },
      saveLabel: 'Simpan ' + N.ok + ' baris', savingLabel: 'Menyimpan 86 baris…',
      s3Desc: undone ? '86 baris dari file ini sudah dihapus lagi dari Google Sheet Anda. Data lain tidak berubah.' : 'Catatan lama sudah masuk ke Google Sheet Anda dan siap dipakai.',
      doneNote: (fix === 'skip' ? '7' : '2') + ' baris dilewati, tidak ada yang berubah di Sheet Anda. Perbaiki di template, lalu import lagi.',
      fm: sheet && stage === 2 ? { k: 'aset', mode: 'tambah', desc: 'Emas perhiasan muncul di 5 baris sheet Transaksi, tapi tidak ada di katalog maupun sheet Aset. Lengkapi agar barisnya bisa disimpan.', v: Object.assign({ nama: 'Emas perhiasan', jenis: 'Emas', sat: 'gram', harga: '' }, st.fmv || {}), pk: st.fmPk || null, sec: 'Lewati 5 baris' } : null,
      exX: { ctx: '', jenis: EXP ? EXP[0] : 'lengkap' }, exE: st.ex || (EXP ? { jenis: EXP[0], view: EXP[1], fmt: EXP[2] } : null),
      onFmSave: function () { return { fix: 'done', sheet: false, toast: 'Emas perhiasan dilengkapi · 5 baris siap' }; },
      onFmSec: function () { return { fix: 'skip', sheet: false, toast: '' }; }
    };
  }
  function campur(mulai, st) {
    var D = CAMPUR[mulai], S = stateCampur(), h = hasilCampur(S, st, D), I = root.HF.impor;
    var v = vals('periksa', Object.assign({}, st, { fix: 'skip' }));
    var nm = st.nm !== undefined ? st.nm : (D.nm || null), N = h.n;
    v.legend = [{ l: 'Siap disimpan', n: N.ok, c: 'var(--brand)', fg: 'var(--ink)' }, { l: 'Perlu dilengkapi', n: N.need, c: 'var(--gold-fill)', fg: N.need ? 'var(--ink)' : 'var(--ink-muted)' }, { l: 'Dilewati', n: N.skip, c: 'var(--line-strong)', fg: 'var(--ink)' }];
    v.errs = [{ r: 'Baris 57', t: 'Sheet Transaksi · jumlah bukan angka ("0,05 oz"). Tulis angkanya saja; satuan ada di sheet Aset.' }, { r: 'Baris 61', t: 'Sheet Transaksi · tanggal tidak dikenali ("31/02/2024"). Tulis seperti 2025-03-28.' }, { r: 'Baris 12', t: 'Sheet Nilai bulanan · bulan 2024-03 sudah tercatat, tidak ditimpa.' }];
    v.perlu = I.perlu(h, st.lengkapi); v.hasilPeriksa = h; v.recog = { n: 0 };
    v.saveLabel = 'Simpan ' + N.ok + ' baris';
    v.namaBerikut = function (j) { return I.namaBerikut(h, j); };
    v.barisNama = function (j, nama) { return I.barisNama(h, j, nama); };
    v.toast = st.toast || '';
    v.fm = null; v.radio = null; v.keluar = !!(D.keluar || st.keluar);
    if (nm) { var L = I.lembarNama(h, S, nm); v.radio = L.radio || null; v.fm = L.fm || null; }
    else if (st.sheet && h.need[st.fmi || 0]) {
      var nd = h.need[st.fmi || 0];
      v.fm = { k: 'aset', mode: 'tambah', desc: nd.nama + ' muncul di ' + nd.baris.length + ' baris sheet Transaksi, tapi tidak ada di katalog maupun sheet Aset. Lengkapi agar barisnya bisa disimpan.', v: Object.assign({ nama: nd.nama, jenis: null, sat: null, harga: '' }, st.fmv || {}), pk: st.fmPk || null, sec: 'Lewati ' + nd.baris.length + ' baris' };
      v.onFmSave = function (u) { var x = v.fm.v; u.lengkapi = Object.assign({}, u.lengkapi); u.lengkapi[low(nd.nama)] = { nama: x.nama, jenis: x.jenis || 'Lainnya', sat: x.sat || 'unit' }; u.fmv = null; return { sheet: false, toast: nd.nama + ' dilengkapi · ' + nd.baris.length + ' baris siap' }; };
      v.onFmSec = function (u) { u.lewati = (u.lewati || []).concat([low(nd.nama)]); u.fmv = null; return { sheet: false, toast: '' }; };
    }
    return v;
  }
  root.HF = root.HF || {};
  root.HF.imporDemo = { vals: vals };
})(typeof globalThis !== 'undefined' ? globalThis : this);
