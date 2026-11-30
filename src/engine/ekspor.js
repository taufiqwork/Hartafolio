/**
 * Lembar Export (board "hfExport": satu sumber untuk Laporan, Alat › Import / Export, Google Sheet). Salinan logika board.
 * X = fakta (konteks, jumlah data, nama file); E = keadaan lembar { jenis, fmt, view: form|busy|done|fail, pk, periode, anggota }.
 * Bawaan X = angka data contoh board (91 transaksi, 11 aset, ...). Data nyata mengisi X dari Sheet (HF.eksporData).
 */
(function (root) {
  'use strict';
  var CONTOH = {
    periodeOpts: ['November 2026', 'Oktober 2026', 'Triwulan 4 2026', 'Triwulan 3 2026', 'Tahun 2026'], anggotaOpts: ['Semua anggota', 'Azlan', 'Al Ghafiqi', 'M. Yahya', 'Yumna'],
    periodeSub: { 'November 2026': 'Sampai 9 Nov', 'Triwulan 4 2026': 'Okt sampai 9 Nov' },
    periodeKode: { 'November 2026': 'Nov-2026', 'Oktober 2026': 'Okt-2026', 'Triwulan 4 2026': 'Q4-2026', 'Triwulan 3 2026': 'Q3-2026', 'Tahun 2026': '2026' },
    tglFile: '12-Nov-2026', nAnggota: 4, nAset: 11, nTrx: 91, nLokasi: 5, nBulan: 18, nTrxPeriode: 23, ukuranPdf: '412 KB', ukuranXlsx: '214 KB'
  };
  function vals(X, E0) {
    X = Object.assign({}, CONTOH, X || {});
    var E = Object.assign({ jenis: X.jenis || 'ringkasan', fmt: null, view: 'form', pk: null, periode: X.periode || X.periodeOpts[0], anggota: X.anggota || 'Semua anggota' }, E0 || {});
    var ring = E.jenis === 'ringkasan';
    var FM = ring ? [['pdf', 'PDF', '2 halaman: grafik, per jenis aset, per anggota, transaksi terbaru.'], ['xlsx', 'Excel (.xlsx)', 'Angka tanpa pembulatan, 4 sheet: Ringkasan, Per anggota, Per aset, Transaksi.']]
      : [['xlsx', 'Excel (.xlsx)', 'Format template Hartafolio. Bisa di-import kembali untuk memulihkan.'], ['csv', 'CSV (.zip)', 'Satu file CSV per sheet, untuk aplikasi lain.']];
    var fmt = FM.some(function (f) { return f[0] === E.fmt; }) ? E.fmt : FM[0][0];
    var per = X.periodeKode[E.periode] || 'Nov-2026', ext = fmt === 'pdf' ? 'PDF' : (fmt === 'csv' ? 'ZIP' : 'XLSX');
    var file = ring ? 'Hartafolio-Ringkasan-' + per + '.' + ext.toLowerCase() : 'Hartafolio-Data-lengkap-' + X.tglFile + '.' + ext.toLowerCase();
    var nAng = E.anggota === 'Semua anggota' ? X.nAnggota : 1;
    var isi = ring ? (fmt === 'pdf' ? [{ a: 'Halaman 1 · grafik dan per jenis aset', b: '1 hal' }, { a: 'Halaman 2 · per anggota dan transaksi', b: '1 hal' }] : [{ a: 'Ringkasan', b: '1 sheet' }, { a: 'Per anggota', b: nAng + ' baris' }, { a: 'Per aset', b: X.nAset + ' baris' }, { a: 'Transaksi', b: X.nTrxPeriode + ' baris' }])
      : [{ a: 'Transaksi', b: X.nTrx + ' baris' }, { a: 'Aset', b: X.nAset + ' aset' }, { a: 'Nilai bulanan', b: X.nBulan + ' bulan' }];
    return {
      E: E, fmt: fmt, ctx: ring ? (X.ctx || '') : (X.ctxLengkap !== undefined ? X.ctxLengkap : (X.ctx || '')),
      form: E.view === 'form' || E.view === 'busy', idle: E.view === 'form', busy: E.view === 'busy', done: E.view === 'done', fail: E.view === 'fail',
      jenis: [['ringkasan', 'Ringkasan'], ['lengkap', 'Data lengkap']].map(function (x) { return { k: x[0], l: x[1], pressed: E.jenis === x[0] }; }),
      jenisDesc: ring ? 'Untuk dibaca, dicetak, atau dibagikan. Tidak bisa di-import.' : 'Salinan semua data sejak awal. Bisa di-import kembali untuk memulihkan.',
      sels: ring ? [['periode', 'Periode'], ['anggota', 'Anggota']].map(function (x) { return { k: x[0], l: x[1], v: E[x[0]], open: E.pk === x[0] }; }) : [],
      fmts: FM.map(function (f) { return { k: f[0], l: f[1], d: f[2], on: fmt === f[0] }; }),
      scope: ring ? 'Dalam IDR. Mata uang kedua ikut bila aktif.' : 'Selalu semua data sejak awal: ' + X.nTrx + ' transaksi, ' + X.nAset + ' aset, ' + X.nAnggota + ' anggota, ' + X.nLokasi + ' lokasi, ' + X.nBulan + ' bulan nilai. Tidak ikut filter.',
      cta: ring ? 'Unduh ringkasan ' + (fmt === 'pdf' ? 'PDF' : 'Excel') : 'Unduh data lengkap', footNote: E.view === 'busy' ? 'Mengambil data dari Google Sheet Anda' : file,
      doneDesc: ring ? 'Tersimpan di folder Unduhan. Siap dibuka, dicetak, atau dibagikan.' : 'Tersimpan di folder Unduhan. Simpan sebagai cadangan; file ini bisa di-import lagi kapan saja.',
      ext: ext, file: E.hasil && E.hasil.file || file, fileMeta: (ring ? 'Ringkasan · ' + E.periode + ' · ' + E.anggota : 'Data lengkap · semua data') + ' · ' + (E.hasil && E.hasil.ukuran || (fmt === 'pdf' ? X.ukuranPdf : X.ukuranXlsx)),
      isi: isi, hasHidden: !ring && fmt === 'xlsx', hidden: 'Sheet Anggota, Lokasi, Pengaturan, dan Daftar disembunyikan. Isinya dipakai untuk dropdown dan import, tetap bisa dibuka lewat Unhide di Excel.',
      pkOn: !!E.pk, pkTitle: E.pk === 'anggota' ? 'Anggota' : 'Periode',
      pkOpts: E.pk ? (E.pk === 'anggota' ? X.anggotaOpts : X.periodeOpts).map(function (l) { var sub = E.pk === 'periode' ? (X.periodeSub[l] || '') : ''; return { l: l, sub: sub, sel: E[E.pk] === l }; }) : []
    };
  }
  /** Perubahan keadaan untuk satu aksi lembar (data-act "ex-..."). Mengembalikan E baru, atau null bila lembar ditutup. */
  function aksi(E, act, v) {
    E = Object.assign({}, E);
    if (act === 'ex-jenis') { E.jenis = v; E.fmt = null; }
    else if (act === 'ex-fmt') E.fmt = v;
    else if (act === 'ex-sel') E.pk = v;
    else if (act === 'ex-pkclose') E.pk = null;
    else if (act === 'ex-opt') { E[E.pk] = v; E.pk = null; }
    else if (act === 'ex-go' || act === 'ex-retry') E.view = 'busy';
    else if (act === 'ex-finish') return null;
    return E;
  }
  var api = { vals: vals, aksi: aksi, CONTOH: CONTOH };
  root.HF = root.HF || {};
  root.HF.ekspor = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
