/**
 * DATA CONTOH (demo) untuk Alat › Google Sheet, disalin dari logika board 17-Google-Sheet* (CFG + renderVals).
 * Dipakai dengan `?demo=<keadaan>#/gsheet` (default, data-lengkap, terputus), dan untuk data nyata dengan `info.real`.
 * Ganti sheet, Keluar dari akun Google, dan Hubungkan ulang tidak dibangun (keputusan Ticon 1 Des 2026; board diarsipkan).
 */
(function (root) {
  'use strict';
  function cfg(m, info) {
    var off = m === 'terputus', T = { 'data-lengkap': 'data-lengkap' };
    info = info || {};
    return {
      title: 'Google Sheet', intro: 'Semua data tersimpan di Google Sheet milik Anda. Hartafolio hanya membaca dan menulis sheet ini.',
      notice: off ? { t: 'Tidak tersambung ke Google Sheet. Periksa internet, lalu coba lagi.', tone: 'loss' } : null,
      sheet0: T[m] || null, toast0: '',
      groups: [{ t: 'Sheet aktif', rows: [{ a: info.nama || 'Hartafolio · Keluarga', sub: info.sub || (off ? 'Terakhir sinkron 9 Nov 14.32' : 'Disinkron 14.32 · 86 transaksi'), b: off ? 'Terputus' : 'Terhubung', bcls: off ? 'hf-badge hf-badge-loss' : 'hf-badge hf-badge-brand', href: info.url || '#' }] },
        { t: 'Tindakan', rows: [{ a: 'Buka di Google Sheet', href: info.url || '#' }, { a: 'Export', sub: 'Data lengkap untuk cadangan, atau ringkasan', sheet: 'data-lengkap' }] }],
      cta: off ? { l: 'Coba lagi' } : null,
      sheets: {}
    };
  }
  /** st = keadaan layar { sheet, toast, ex }. info = data nyata (nama, sub, url, real). */
  function vals(m, st, info) {
    st = st || {};
    var C = cfg(m, info), sheetId = st.sheet === undefined ? (C.sheet0 || null) : st.sheet, toast = st.toast === undefined ? (C.toast0 || '') : st.toast;
    var tones = { brand: 'var(--brand-soft)', gold: 'var(--gold-soft)', loss: 'var(--loss-soft)' }, hasFooter = !!C.cta;
    return {
      title: C.title, intro: C.intro, notice: C.notice ? { t: C.notice.t, bg: tones[C.notice.tone || 'brand'] } : null,
      groups: C.groups, cta: C.cta, hasFooter: hasFooter, mainPb: hasFooter ? '24px' : 'calc(var(--safe-bottom) + 24px)', toastB: hasFooter ? 'calc(var(--safe-bottom) + 89px)' : 'calc(var(--safe-bottom) + 16px)',
      sheet: null, sheetId: sheetId, optI: 0, toast: toast,
      ex: sheetId === 'data-lengkap' ? { X: { ctx: 'Salinan dari Google Sheet yang tersambung.', jenis: 'lengkap' } } : null
    };
  }
  root.HF = root.HF || {};
  root.HF.gsheetDemo = { vals: vals, cfg: cfg };
})(typeof globalThis !== 'undefined' ? globalThis : this);
