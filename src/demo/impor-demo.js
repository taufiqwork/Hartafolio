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
  function vals(mulai, st) {
    st = st || {};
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
    var errs = [{ r: 'Baris 31', t: 'Sheet Transaksi · anggota "Fulan" belum ada. Tambahkan di Anggota, atau pilih dari dropdown di template.' }, { r: 'Baris 57', t: 'Sheet Transaksi · jumlah bukan angka ("0,05 oz"). Tulis angkanya saja; satuan ada di sheet Aset.' }]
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
      errs: errs, need: fix === null ? [{ n: 'Emas perhiasan', d: 'Dipakai di 5 baris' }] : [], done: fix === 'done' ? [{ n: 'Emas perhiasan', d: 'Emas · gram · harga diisi sendiri · 5 baris siap' }] : [],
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
  root.HF = root.HF || {};
  root.HF.imporDemo = { vals: vals };
})(typeof globalThis !== 'undefined' ? globalThis : this);
