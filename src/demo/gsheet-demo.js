/**
 * DATA CONTOH (demo) untuk Alat › Google Sheet, disalin dari logika board 17-Google-Sheet* (CFG + renderVals).
 * Dipakai dengan `?demo=<keadaan>#/gsheet`. Bisa dihapus bersama src/demo/. Bentuk keluaran sama dengan HF.gsheetLayar.
 */
(function (root) {
  'use strict';
  function cfg(m, info) {
    var off = m === 'terputus' || m === 'hubung', none = m === 'belum', fresh = m === 'dibuat', T = { ganti: 'ganti', 'ganti-baru': 'ganti', putus: 'putus', hubung: 'hubung', 'data-lengkap': 'data-lengkap' };
    info = info || {};
    return {
      title: 'Google Sheet', intro: 'Semua data tersimpan di Google Sheet milik Anda. Hartafolio hanya membaca dan menulis sheet ini.',
      notice: off ? { t: 'Tidak tersambung ke Google Sheet. Hubungkan ulang agar bisa mencatat transaksi.', tone: 'loss' } : (none ? { t: 'Belum ada sheet yang tersambung. Buat sheet baru atau pilih yang sudah ada.', tone: 'gold' } : null),
      sheet0: T[m] || null, toast0: fresh ? 'Sheet baru dibuat dan tersambung' : '',
      groups: none ? [] : [{ t: 'Sheet aktif', rows: [{ a: info.nama || (fresh ? 'Hartafolio · Keluarga (2)' : 'Hartafolio · Keluarga'), sub: info.sub || (fresh ? 'Baru dibuat · 0 transaksi' : (off ? 'Terakhir sinkron 9 Nov 14.32' : 'Disinkron 14.32 · 86 transaksi')), b: off ? 'Terputus' : 'Terhubung', bcls: off ? 'hf-badge hf-badge-loss' : 'hf-badge hf-badge-brand', sheet: info.real ? null : 'ganti', href: info.real ? info.url : undefined }] },
        { t: 'Tindakan', rows: [{ a: 'Buka di Google Sheet', href: info.url || '#' }].concat(info.real ? [] : [{ a: 'Ganti atau buat sheet baru', sheet: 'ganti' }]).concat([{ a: 'Export', sub: 'Data lengkap untuk cadangan, atau ringkasan', sheet: 'data-lengkap' }]).concat(off || info.real ? [] : [{ a: 'Keluar dari akun Google', danger: true, sheet: 'putus' }]) }],
      cta: off ? { l: 'Hubungkan ulang', sheet: 'hubung' } : (none ? { l: 'Buat sheet baru', sheet: 'ganti' } : null),
      sheets: {
        ganti: function (opt) {
          var o = opt === undefined ? ((m === 'ganti-baru' || none) ? 2 : 0) : opt;
          var base = { title: none ? 'Pilih Google Sheet' : 'Ganti Google Sheet', desc: 'Data baru dibaca dari sheet yang Anda pilih. Sheet lain tidak diubah.', opts: [{ l: 'Hartafolio · Keluarga', d: none ? 'Ditemukan di Google Drive Anda · 86 transaksi' : 'Sheet aktif sekarang' }, { l: 'Hartafolio · Uji coba', d: '12 transaksi · dibuat 3 Okt' }, { l: 'Buat sheet baru', d: 'Sheet kosong, dibuat otomatis di Google Drive Anda' }], optDef: (m === 'ganti-baru' || none) ? 2 : 0, primary: { l: o === 2 ? 'Buat dan pakai sheet baru' : 'Pakai sheet ini', toast: o === 2 ? 'Sheet baru dibuat dan tersambung' : 'Sheet diganti' } };
          if (o === 2) base.lines = ['Hartafolio membuat file "Hartafolio · Keluarga" di Google Drive Anda, berisi sheet Transaksi, Aset, Anggota, Lokasi, Nilai bulanan, dan Pengaturan.', 'Sheet baru kosong; sheet lama tidak diubah. Untuk memindahkan data, unduh data lengkap lalu import.', 'Anda diminta mengizinkan akses ke file yang dibuat Hartafolio saja, bukan seluruh Google Drive.'];
          return base;
        },
        putus: function () { return { title: 'Keluar dari akun Google?', desc: 'Anda kembali ke halaman masuk. Data di Google Sheet tetap ada; masuk lagi dengan akun yang sama untuk melanjutkan.', primary: { l: 'Keluar', danger: true, href: '#/gsheet' }, secondary: { l: 'Batal' } }; },
        hubung: function () { return { title: 'Hubungkan ulang', desc: 'Anda akan diminta masuk ke Google dan mengizinkan akses ke satu sheet ini saja.', primary: { l: 'Lanjut ke Google', toast: 'Tersambung kembali' }, secondary: { l: 'Batal' } }; }
      }
    };
  }
  /** st = keadaan layar { sheet, opt, toast, ex }. info = data nyata (nama, sub, url, real). */
  function vals(m, st, info) {
    st = st || {};
    var C = cfg(m, info), sheetId = st.sheet === undefined ? (C.sheet0 || null) : st.sheet, toast = st.toast === undefined ? (C.toast0 || '') : st.toast;
    var S0 = sheetId && C.sheets[sheetId] ? C.sheets[sheetId](undefined) : null, optI = st.opt === undefined ? ((S0 && S0.optDef) || 0) : st.opt, S = sheetId && C.sheets[sheetId] ? C.sheets[sheetId](optI) : null;
    var tones = { brand: 'var(--brand-soft)', gold: 'var(--gold-soft)', loss: 'var(--loss-soft)' }, hasFooter = !!C.cta;
    return {
      title: C.title, intro: C.intro, notice: C.notice ? { t: C.notice.t, bg: tones[C.notice.tone || 'brand'] } : null,
      groups: C.groups, cta: C.cta, hasFooter: hasFooter, mainPb: hasFooter ? '24px' : 'calc(var(--safe-bottom) + 24px)', toastB: hasFooter ? 'calc(var(--safe-bottom) + 89px)' : 'calc(var(--safe-bottom) + 16px)',
      sheet: S, sheetId: sheetId, optI: optI, toast: toast,
      ex: sheetId === 'data-lengkap' ? { X: { ctx: 'Salinan dari Google Sheet yang tersambung.', jenis: 'lengkap' } } : null
    };
  }
  root.HF = root.HF || {};
  root.HF.gsheetDemo = { vals: vals, cfg: cfg };
})(typeof globalThis !== 'undefined' ? globalThis : this);
