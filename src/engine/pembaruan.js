/**
 * Alat › Pembaruan aplikasi (board 20-Pembaruan*). Satu bentuk keadaan untuk data contoh (demo) dan data nyata (apiPembaruanCek):
 * cfg(o) dengan o = { sekarang: { versi, tanggal }, terbaru: { versi, tanggal, catatan[] } | null, memeriksa, gagal, editor }.
 * vals(C) = nilai tampilan, sama dengan renderVals board.
 */
(function (root) {
  'use strict';
  var BR = 'hf-badge hf-badge-brand', NE = 'hf-badge';
  var BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  function tgl(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || '')); return m ? +m[3] + ' ' + BLN[+m[2] - 1] + ' ' + m[1] : '—'; }
  function langkah(n) {
    return ['Ketuk Buka editor skrip di bawah. Apps Script terbuka di tab baru.', 'Di menu kiri, buka Library (Libraries) › HartafolioInti. Pilih versi ' + n + ', lalu Simpan.',
      'Klik Deploy › Kelola deployment (Manage deployments) › ikon pensil. Pada Versi pilih Versi baru (New version), lalu Deploy.', 'Kembali ke sini, lalu muat ulang halaman.'];
  }
  function cfg(o) {
    var s = o.sekarang || { versi: 0, tanggal: '' }, terpasang = { a: 'Versi ' + s.versi + ' terpasang', sub: 'Dirilis ' + tgl(s.tanggal) };
    if (o.memeriksa) return { busy: true, groups: [] };
    if (o.gagal) return { notice: { t: 'Belum bisa memeriksa versi baru. Periksa internet, lalu coba lagi.', tone: 'loss' }, groups: [{ t: 'Versi', rows: [terpasang] }], cta: { l: 'Coba lagi' } };
    var b = o.terbaru;
    if (b && b.versi > s.versi) return {
      notice: { t: 'Versi ' + b.versi + ' tersedia. Perbarui supaya mendapat perbaikan terbaru.', tone: 'gold' },
      groups: [{ t: 'Versi', rows: [Object.assign({ b: 'Lama', bcls: NE }, terpasang), { a: 'Versi ' + b.versi, sub: 'Dirilis ' + tgl(b.tanggal), b: 'Baru', bcls: BR }] },
        { t: 'Yang baru di versi ' + b.versi, rows: (b.catatan || []).map(function (a) { return { a: a }; }) }].filter(function (g) { return g.rows.length; }),
      steps: langkah(b.versi), cta: { l: 'Buka editor skrip', href: o.editor || '#' }
    };
    return { groups: [{ t: 'Versi', rows: [Object.assign({ b: 'Terbaru', bcls: BR }, terpasang)] }], cap: 'Hartafolio memeriksa versi baru setiap kali halaman ini dibuka.' };
  }
  /** Data contoh board: terbaru (default), ada, memeriksa, gagal. */
  function demo(m) {
    var S = { versi: 4, tanggal: '2026-12-01' };
    return cfg({ sekarang: S, terbaru: m === 'ada' ? { versi: 5, tanggal: '2026-12-08', catatan: ['Export dan template jadi dalam sekejap', 'Garis proses bergerak selama menunggu'] } : S, memeriksa: m === 'memeriksa', gagal: m === 'gagal', editor: '#' });
  }
  function vals(C) {
    var tones = { brand: 'var(--brand-soft)', gold: 'var(--gold-soft)', loss: 'var(--loss-soft)' }, hasFooter = !!C.cta;
    return {
      notice: C.notice ? { t: C.notice.t, bg: tones[C.notice.tone] } : null, busy: !!C.busy,
      groups: C.groups.map(function (g) { return { t: g.t, rows: g.rows.map(function (r, i) { return { a: r.a, sub: r.sub || '', b: r.b || '', bcls: r.bcls || NE, bt: i ? '1px solid var(--line)' : 'none' }; }) }; }),
      steps: C.steps || [], cap: C.cap || '', cta: C.cta || null, hasFooter: hasFooter, mainPb: hasFooter ? '24px' : 'calc(var(--safe-bottom) + 24px)'
    };
  }
  var api = { cfg: cfg, demo: demo, vals: vals, tgl: tgl };
  root.HF = root.HF || {};
  root.HF.pembaruan = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
