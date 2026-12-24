/* Laporan (board 07-Laporan*) dan Rincian bulan (07-Laporan-3*). Nilai tampilan dari M.vals(ui) (HF.laporanDemo atau HF.laporan);
   berkas ini hanya HTML dan interaksi. Lembar Export lewat HF.eksporLembar (satu sumber dengan Alat dan Google Sheet). */
(function (root) {
  'use strict';
  var tok = 0; // tanda pemilik #app (HF.listen.own): timer dan jawaban server tidak menggambar bila layar sudah berganti
  var esc = root.HF.setupForm.esc;
  var SV = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  var BACK = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"></path></svg>';
  var EXP = '<svg ' + SV + ' width="18" height="18"><path d="M12 15V3"></path><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><path d="m7 10 5 5 5-5"></path></svg>';
  var DOWN = '<svg ' + SV + '><path d="m6 9 6 6 6-6"></path></svg>';
  var CHEV = '<svg ' + SV + ' width="18" height="18" style="color: var(--ink-muted);"><path d="m9 18 6-6-6-6"></path></svg>';
  var CHART = '<svg ' + SV + ' width="24" height="24"><path d="M3 3v16a2 2 0 0 0 2 2h16"></path><path d="M18 17V9"></path><path d="M13 17V5"></path><path d="M8 17v-3"></path></svg>';
  var CALI = '<svg ' + SV + ' width="24" height="24"><path d="M8 2v4"></path><path d="M16 2v4"></path><rect width="18" height="18" x="3" y="4" rx="2"></rect><path d="M3 10h18"></path></svg>';
  var BACKS = { alat: ['Alat', '#/alat'], beranda: ['Beranda', '#/beranda'] };
  var M, ui, elRef = null, pakaiUsd; // pakaiUsd: pilihan "Tampilkan dalam USD" terakhir, ikut ke Rincian bulan dan kembali

  function bar(b, negH) {
    return '<button type="button" class="hf-barcol" aria-pressed="' + b.on + '" aria-label="' + esc(b.aria) + '" data-act="bar" data-v="' + b.i + '" style="--i: ' + b.i + '; opacity: ' + (b.on ? 1 : 0.55) + ';">' +
      '<div style="height: 84px; width: 100%; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; gap: 4px;">' + (b.pos ? '<span style="font-size: 11px; line-height: 16px; font-weight: 600; color: var(--gain); font-variant-numeric: tabular-nums;">' + esc(b.t) + '</span>' : '') + '<div class="hf-bar" style="width: 70%; max-width: 32px; height: ' + b.up + '; border-radius: 8px 8px 2px 2px;"></div></div>' +
      '<div style="height: 1px; width: 100%; background: var(--line-strong);"></div>' +
      '<div style="height: ' + negH + '; width: 100%; display: flex; flex-direction: column; justify-content: flex-start; align-items: center; gap: 4px;"><div class="hf-bar hf-bar-neg" style="width: 70%; max-width: 32px; height: ' + b.down + '; border-radius: 2px 2px 8px 8px;"></div>' + (b.neg ? '<span style="font-size: 11px; line-height: 16px; font-weight: 600; color: var(--loss); font-variant-numeric: tabular-nums;">' + esc(b.t) + '</span>' : '') + '</div>' +
      '<span class="caption" style="color: ' + (b.on ? 'var(--ink)' : 'var(--ink-muted)') + '; font-weight: ' + (b.on ? 700 : 400) + ';">' + esc(b.l) + '</span></button>';
  }

  /** Pilihan yang berlaku untuk semua kartu (anggota, USD): di judul layar. */
  function pilihan(v) {
    return '<div style="display: flex; gap: 8px; flex-wrap: wrap;"><div class="hf-select" style="position: relative; z-index: ' + (v.memOpen ? 30 : 1) + '; flex: none;"><button class="hf-chip" type="button" aria-haspopup="listbox" aria-expanded="' + v.memOpen + '" data-act="mem">' + esc(v.memLabel) + DOWN + '</button>' +
      (v.memOpen ? '<ul class="hf-select-menu" role="listbox" aria-label="Anggota" style="min-width: 200px; box-sizing: content-box;">' + v.memOpts.map(function (o) { return '<li><button class="hf-select-opt" type="button" role="option" aria-selected="' + o.sel + '" data-act="memopt" data-v="' + esc(o.m) + '"><span>' + esc(o.l) + '</span></button></li>'; }).join('') + '</ul>' : '') + '</div>' +
      '<button class="hf-chip" type="button" aria-pressed="' + v.usd + '" data-act="usd">Tampilkan dalam USD</button></div>';
  }
  /** Bulanan | Triwulan hanya mengubah diagram: di dalam kartunya. */
  function periode(v) {
    return '<div class="hf-toggle" role="group" aria-label="Periode" style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); width: 100%; box-sizing: border-box;">' + v.periods.map(function (p) { return '<button type="button" aria-pressed="' + p.pressed + '" data-act="per" data-v="' + p.k + '" style="width: auto; height: 40px; font: inherit; font-size: 14px; font-weight: 600; line-height: 20px;">' + esc(p.l) + '</button>'; }).join('') + '</div>';
  }

  function utama(v) {
    var back = BACKS[v.dari] || BACKS.alat, h = '<div class="hf-head"><a href="' + back[1] + '" data-back style="align-self: flex-start; display: inline-flex; align-items: center; gap: 4px; min-height: 44px; font-size: 15px; font-weight: 600; text-decoration: none; line-height: 22px;">' + BACK + esc(back[0]) + '</a>' +
      '<header style="display: flex; justify-content: space-between; align-items: center; gap: 12px;"><h1 class="title" style="margin: 0;">Laporan</h1>' + (v.hasData ? '<button class="hf-btn hf-btn-sm" type="button" data-act="export" aria-label="Export ringkasan atau data lengkap" style="flex: none;">' + EXP + 'Export</button>' : '') + '</header>' +
      (v.hasData ? pilihan(v) : '') + '</div>';
    h += '<main class="hf-scroll" style="flex: 1; min-height: 0; overflow-y: auto; padding: 16px 16px calc(var(--safe-bottom) + 24px); display: flex; flex-direction: column; gap: 16px;">';
    if (v.hasData) {
      h += '<section class="hf-card" aria-label="Perubahan nilai">' + periode(v) + '<div style="display: flex; flex-direction: column; gap: 4px;"><span class="label" style="color: var(--ink-muted);">' + esc(v.headLabel) + '</span>' +
        '<div style="display: flex; align-items: baseline; gap: 12px;"><span style="font-size: 24px; line-height: 32px; font-weight: 700; letter-spacing: -0.02em; font-variant-numeric: tabular-nums;">' + esc(v.headValue) + '</span><span class="' + v.headPctCls + '">' + esc(v.headPct) + '</span></div></div>' +
        '<div role="img" aria-label="' + esc(v.chartLabel) + '" style="display: grid; grid-template-columns: repeat(' + v.bars.length + ', minmax(0, 1fr)); gap: 8px; align-items: stretch;">' + v.bars.map(function (b) { return bar(b, v.negH); }).join('') + '</div>' +
        '<span class="caption" style="color: var(--ink-muted);">' + esc(v.chartCaption) + '</span><div class="hf-lap-jml"><span>' + esc(v.jmlLabel) + '</span><b>' + esc(v.jmlNilai) + '</b></div></section>';
      h += '<section class="hf-card" style="padding: 12px 16px 4px; gap: 0;" aria-label="Per jenis aset"><div style="display: grid; grid-template-columns: minmax(0, 1fr) auto 76px; gap: 12px; padding-bottom: 8px;"><span class="label" style="color: var(--ink-muted);">Jenis aset</span><span class="label" style="color: var(--ink-muted); text-align: right;">Nilai</span><span class="label" style="color: var(--ink-muted); text-align: right;">Perubahan</span></div>' +
        v.rows.map(function (r) { return '<div class="hf-detail" style="grid-template-columns: 12px minmax(0, 1fr) auto 76px; border-top: 1px solid var(--line);"><span class="hf-swatch" style="background: ' + r.c + ';"></span><span class="hf-detail-name" style="font-weight: 500;">' + esc(r.k) + '</span><span class="hf-detail-amount">' + esc(r.v) + '</span><span class="' + r.cls + '" style="text-align: right;">' + esc(r.ch) + '</span></div>'; }).join('') + '</section>';
      h += '<section style="display: flex; flex-direction: column; gap: 8px;" aria-label="Riwayat bulanan"><div style="display: flex; flex-direction: column; gap: 4px;"><span class="heading">Riwayat bulanan</span><span class="caption" style="color: var(--ink-muted);">Dicatat otomatis tiap tanggal 1. Ketuk untuk rincian.</span></div><div class="hf-card" style="padding: 4px 16px; gap: 0;">' +
        '<div class="hf-detail" style="align-items: center; grid-template-columns: minmax(0, 1fr) auto 64px 18px; gap: 12px;"><span style="display: flex; flex-direction: column;"><span class="hf-detail-name" style="font-weight: 500;">' + esc(v.now.m) + '</span><span class="caption" style="color: var(--ink-muted);">' + esc(v.now.rec) + '</span></span><span class="hf-detail-amount" style="color: var(--ink-muted);">' + esc(v.now.v) + '</span><span></span><span></span></div>' +
        v.months.map(function (m) { return '<a class="hf-detail" href="' + m.href + '" style="align-items: center; grid-template-columns: minmax(0, 1fr) auto 64px 18px; gap: 12px; text-decoration: none; color: var(--ink); border-top: 1px solid var(--line);"><span style="display: flex; flex-direction: column;"><span class="hf-detail-name" style="font-weight: 500;">' + esc(m.m) + '</span><span class="caption" style="color: var(--ink-muted);">' + esc(m.rec) + '</span></span><span class="hf-detail-amount">' + esc(m.v) + '</span><span class="' + m.cls + '" style="text-align: right;">' + esc(m.c) + '</span>' + CHEV + '</a>'; }).join('') + '</div></section>';
    } else {
      h += '<section class="hf-card" style="padding: 24px 16px; gap: 12px; justify-items: center; text-align: center;" aria-label="Belum ada laporan"><span style="width: 48px; height: 48px; border-radius: 999px; display: grid; place-items: center; background: var(--brand-soft); color: var(--brand);">' + CHART + '</span><span class="heading">Belum ada data laporan</span>' +
        '<span style="font-size: 13px; line-height: 20px; color: var(--ink-muted);">' + esc(v.emptyD || 'Terisi setelah nilai bulan pertama dicatat, otomatis 1 Des. Punya nilai lama? Import lewat Alat.') + '</span><a class="hf-btn hf-btn-primary hf-btn-block" href="#/catat">Catat transaksi</a></section>';
    }
    h += '</main>';
    if (v.memOpen) h += '<div class="hf-scrim" data-act="closeall"></div>';
    if (v.sheet === 'export') h += root.HF.eksporLembar.html(root.HF.ekspor.vals(v.exX, ui.ex));
    return h;
  }

  function bulan(b) {
    var h = '<div class="hf-head"><a href="#/laporan" data-back style="align-self: flex-start; display: inline-flex; align-items: center; gap: 4px; min-height: 44px; font-size: 15px; font-weight: 600; text-decoration: none; line-height: 22px;">' + BACK + 'Laporan</a><h1 class="title" style="margin: 0;">' + esc(b.title || '') + '</h1></div>' +
      '<main class="hf-scroll" style="flex: 1; min-height: 0; overflow-y: auto; padding: 16px 16px calc(var(--safe-bottom) + 24px); display: flex; flex-direction: column; gap: 16px;"><div style="display: flex; flex-direction: column; gap: 4px;"><p style="margin: 0; font-size: 14px; line-height: 20px; color: var(--ink-muted);">Nilai dicatat otomatis tanggal 1 dan tidak berubah lagi walau harga naik turun.</p></div>';
    if (b.kosong) return h + '<section class="hf-card" style="padding: 24px 16px; gap: 12px; justify-items: center; text-align: center;" aria-label="Belum ada snapshot"><span style="width: 48px; height: 48px; border-radius: 999px; display: grid; place-items: center; background: var(--brand-soft); color: var(--brand);">' + CALI + '</span><span class="heading">Belum ada snapshot</span><span style="font-size: 13px; line-height: 20px; color: var(--ink-muted);">' + esc(b.emptyD || '') + '</span></section></main>';
    h += '<section class="hf-card" aria-label="Snapshot ' + esc(b.m) + '"><div style="display: flex; justify-content: space-between; align-items: center;"><span class="label" style="color: var(--ink-muted);">Total keluarga</span><span class="hf-badge">' + esc(b.rec) + '</span></div>' +
      '<div style="display: flex; flex-direction: column; gap: 4px;"><div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap; justify-content: space-between;"><span style="font-size: 24px; line-height: 32px; font-weight: 700; letter-spacing: -0.02em; font-variant-numeric: tabular-nums;">' + esc(b.v) + '</span>' + (b.delta ? '<span class="hf-badge hf-badge-brand" style="font-size: 12px; line-height: 18px;">' + esc(b.delta) + '</span>' : '') + '</div>' + (b.lain ? '<span class="hf-tot-usd">' + esc(b.lain) + '</span>' : '') + '</div>';
    if (b.imp) h += '<p style="margin: 0; padding: 12px 16px; border-radius: 12px; background: var(--surface-sunken); font-size: 13px; line-height: 20px; color: var(--ink-muted);">Bulan ini dibuat dari file import. Rincian per anggota dan per aset tidak tersedia.</p>';
    else {
      h += '<div style="display: flex; flex-direction: column; gap: 16px;">' + b.owners.map(function (o) { return '<div style="display: flex; flex-direction: column; gap: 8px;"><div style="display: flex; justify-content: space-between; font-size: 14px; line-height: 20px;"><span style="font-weight: 600;">' + esc(o.n) + '</span><span style="font-variant-numeric: tabular-nums;">' + esc(o.v) + ' <span style="color: var(--ink-muted);">&middot; ' + esc(o.p) + '</span></span></div><div class="hf-track"><span style="width: ' + o.p + '; background: var(--chart-1);"></span></div></div>'; }).join('') + '</div>' +
        '<button class="hf-btn hf-btn-ghost" type="button" aria-expanded="' + b.rinci + '" data-act="rinci" style="align-self: flex-start;">' + (b.rinci ? 'Sembunyikan rincian' : 'Lihat rincian per aset') + '<svg ' + SV + ' width="18" height="18"><path d="' + (b.rinci ? 'm18 15-6-6-6 6' : 'm6 9 6 6 6-6') + '"></path></svg></button>';
      if (b.rinci) h += '<div style="display: flex; flex-direction: column; border-top: 1px solid var(--line);"><span class="label" style="color: var(--ink-muted); padding: 12px 0 2px;">Per kategori aset</span>' + b.assets.map(function (a) { return '<div class="hf-detail" style="align-items: center; grid-template-columns: minmax(0, 1fr) auto auto; gap: 12px;"><span class="hf-detail-name" style="font-weight: 500;">' + esc(a.n) + '</span><span class="hf-detail-amount">' + esc(a.v) + '</span><span class="hf-share" style="min-width: 40px; text-align: right;">' + esc(a.p) + '</span></div>'; }).join('') + '</div>';
    }
    return h + '</section></main>';
  }

  function html() { var v = M.vals(ui); M.last = v; return M.bulan ? bulan(v) : utama(v); }
  function paint() { if (!root.HF.listen.mine(elRef, tok)) return; root.HF.morph(elRef, html()); }

  var A = {
    per: function (k) { ui.per = k; ui.bsel = undefined; }, mem: function () { ui.memOpen = !M.last.memOpen; ui.sheet = null; },
    memopt: function (m) { ui.aM = m || null; ui.memOpen = false; ui.bsel = undefined; }, usd: function () { ui.usd = pakaiUsd = !M.last.usd; }, bar: function (i) { ui.bsel = +i; },
    closeall: function () { ui.memOpen = false; ui.sheet = null; }, export: function () { ui.sheet = 'export'; ui.memOpen = false; ui.ex = null; },
    rinci: function () { ui.rinci = !M.last.rinci; },
    'ex-close': function () { ui.sheet = null; ui.ex = null; },
    'ex-go': function (v, t) { ex('ex-go', v); kirim(); }, 'ex-retry': function (v) { ex('ex-retry', v); kirim(); },
    'ex-open': function () { root.HF.unduh.buka((ui.ex || {}).hasil); },
    'ex-share': function () { root.HF.unduh.bagikan((ui.ex || {}).hasil); }
  };
  function E() { return root.HF.ekspor.vals(M.last.exX, ui.ex).E; }
  function ex(act, v) { var n = root.HF.ekspor.aksi(E(), act, v); if (n === null) { ui.sheet = null; ui.ex = null; } else ui.ex = n; }
  /** Data contoh: seperti board (berhenti di "Membuat file…"). Data nyata: server membuat file, lalu selesai atau gagal. */
  function kirim() {
    if (!M.on || !M.on.ekspor) return;
    var e = Object.assign({}, ui.ex, { fmt: root.HF.ekspor.vals(M.last.exX, ui.ex).fmt });
    Promise.resolve(M.on.ekspor(e)).then(function (r) { ui.ex = Object.assign({}, ui.ex, { view: 'done', hasil: r }); paint(); }).catch(function () { ui.ex = Object.assign({}, ui.ex, { view: 'fail' }); paint(); });
  }

  /** m = { vals(ui), bulan?: boolean, ui?, on?: { ekspor(E) -> Promise<{ file, url, ukuran }> } }. */
  function mount(el, m) {
    M = m; elRef = el; ui = Object.assign({}, pakaiUsd === undefined ? {} : { usd: pakaiUsd }, m.ui || {});
    el.innerHTML = html();
    root.HF.listen.reset(el); tok = root.HF.listen.own(el);
    root.HF.listen.on(el, 'click', function (e) {
      var t = e.target.closest('[data-act]'); if (!t || !el.contains(t) || t.disabled) return;
      var act = t.getAttribute('data-act'), a = A[act];
      if (!a && /^ex-/.test(act)) a = function (v) { ex(act, v); };
      if (!a) return;
      if (t.tagName !== 'A') e.preventDefault();
      a(t.getAttribute('data-v')); paint();
    });
  }
  root.HF = root.HF || {};
  root.HF.laporanScreen = { mount: mount };
})(typeof globalThis !== 'undefined' ? globalThis : this);
