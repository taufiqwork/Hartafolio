/* Alat › Google Sheet (board 17-Google-Sheet*): sheet aktif, tindakan, catatan "Bedanya dengan data lengkap", lembar Ganti sheet,
   Keluar, Hubungkan ulang, dan lembar Export (satu sumber). Nilai tampilan dari M.vals(ui); berkas ini hanya HTML dan interaksi. */
(function (root) {
  'use strict';
  var tok = 0; // tanda pemilik #app (HF.listen.own): timer dan jawaban server tidak menggambar bila layar sudah berganti
  var esc = root.HF.setupForm.esc;
  var BACK = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"></path></svg>';
  var CHEV = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="color: var(--ink-muted);"><path d="m9 18 6-6-6-6"></path></svg>';
  var M, ui, elRef = null, toastT = null;

  function baris(r) {
    var isi = '<span style="display: flex; flex-direction: column; min-width: 0;"><span style="font-size: 15px; line-height: 22px; font-weight: 500; color: ' + (r.danger ? 'var(--loss)' : 'var(--ink)') + ';">' + esc(r.a) + '</span>' + (r.sub ? '<span class="caption" style="color: var(--ink-muted);">' + esc(r.sub) + '</span>' : '') + '</span><span class="' + (r.b ? (r.bcls || 'hf-share') : 'hf-share') + '">' + esc(r.b || '') + '</span>' + CHEV;
    if (r.href) return '<a href="' + esc(r.href) + '"' + (r.href !== '#' ? ' target="_blank" rel="noopener"' : '') + ' class="hf-detail" style="align-items: center; grid-template-columns: minmax(0, 1fr) auto 16px; text-decoration: none; color: var(--ink); min-height: 56px; box-sizing: border-box; border: 0;">' + isi + '</a>';
    return '<button type="button" class="hf-detail" data-act="buka" data-v="' + esc(r.sheet || '') + '" style="font: inherit; color: var(--ink); background: transparent; text-align: left; cursor: pointer; width: 100%; align-items: center; grid-template-columns: minmax(0, 1fr) auto 16px; min-height: 56px; box-sizing: border-box; border: 0;">' + isi + '</button>';
  }

  function html() {
    var v = M.vals(ui), h;
    M.last = v;
    h = '<div class="hf-head"><a href="#/alat" data-back style="align-self: flex-start; display: inline-flex; align-items: center; gap: 4px; min-height: 44px; font-size: 15px; font-weight: 600; text-decoration: none; line-height: 22px;">' + BACK + 'Alat</a><h1 class="title" style="margin: 0;">' + esc(v.title) + '</h1></div>' +
      '<main class="hf-scroll" style="flex: 1; min-height: 0; overflow-y: auto; padding: 16px 16px ' + v.mainPb + '; display: flex; flex-direction: column; gap: 16px;"><div style="display: flex; flex-direction: column; gap: 8px;"><p style="margin: 0; font-size: 14px; line-height: 20px; color: var(--ink-muted);">' + esc(v.intro) + '</p></div>' +
      (v.notice ? '<div role="status" style="font-size: 14px; line-height: 20px; padding: 12px 16px; border-radius: 12px; background: ' + v.notice.bg + '; color: var(--ink);">' + esc(v.notice.t) + '</div>' : '') +
      v.groups.map(function (g) { return '<section style="display: flex; flex-direction: column; gap: 8px;" aria-label="' + esc(g.t) + '">' + (g.t ? '<span class="label" style="color: var(--ink-muted);">' + esc(g.t) + '</span>' : '') + '<div class="hf-card" style="padding: 0 16px; gap: 0;">' + g.rows.map(function (r, i) { return '<div style="border-top: ' + (i ? '1px solid var(--line)' : 'none') + ';">' + baris(r) + '</div>'; }).join('') + '</div></section>'; }).join('') +
      '<section class="hf-card" style="gap: 12px;" aria-label="Bedanya dengan data lengkap"><span class="heading">Bedanya dengan data lengkap</span><div style="display: flex; flex-direction: column; gap: 4px;"><span style="font-size: 14px; font-weight: 600; line-height: 20px;">Google Sheet: tempat data disimpan</span><span style="font-size: 13px; line-height: 20px; color: var(--ink-muted);">Setiap transaksi yang dicatat langsung ditulis ke sini. Selalu yang terbaru.</span></div><div style="display: flex; flex-direction: column; gap: 4px; padding-top: 10px; border-top: 1px solid var(--line);"><span style="font-size: 14px; font-weight: 600; line-height: 20px;">Data lengkap: salinan sekali unduh</span><span style="font-size: 13px; line-height: 20px; color: var(--ink-muted);">Untuk disimpan, pindah sheet, atau dibuka di aplikasi lain. Mengubah file ini tidak mengubah data Hartafolio.</span></div><span class="caption" style="color: var(--ink-muted);">Jangan ubah isi sheet langsung. Catat lewat Hartafolio agar saldo dan haul tetap benar.</span></section></main>';
    if (v.hasFooter) h += '<footer style="flex: none; padding: 12px 16px calc(var(--safe-bottom) + 12px); display: flex; flex-direction: column; gap: 8px; background: var(--surface-raised); border-top: 1px solid var(--line);"><button class="hf-btn hf-btn-primary hf-btn-block" type="button" data-act="' + (v.cta.sheet ? 'buka" data-v="' + esc(v.cta.sheet) : 'coba') + '">' + esc(v.cta.l) + '</button></footer>';
    var S = v.sheet;
    if (S) {
      h += '<div class="hf-scrim" data-act="tutup"></div><section class="hf-sheet hf-sheet-flush" role="dialog" aria-label="' + esc(S.title) + '"><span aria-hidden="true" class="hf-sheet-handle" style="margin-bottom: 8px;"></span><div style="flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 0 16px 12px; display: flex; flex-direction: column; gap: 16px;">' +
        '<div style="display: flex; flex-direction: column; gap: 4px;"><span class="heading">' + esc(S.title) + '</span>' + (S.desc ? '<span style="font-size: 13px; line-height: 20px; color: var(--ink-muted);">' + esc(S.desc) + '</span>' : '') + '</div>';
      if (S.opts) h += '<div role="radiogroup" aria-label="" style="display: flex; flex-direction: column; gap: 8px;">' + S.opts.map(function (o, i) {
        var on = v.optI === i;
        return '<button type="button" role="radio" aria-checked="' + on + '" data-act="opt" data-v="' + i + '" style="font: inherit; display: grid; grid-template-columns: 22px minmax(0, 1fr); gap: 12px; align-items: start; padding: 12px 16px; border-radius: 12px; border: 1.5px solid ' + (on ? 'var(--brand)' : 'var(--line)') + '; background: ' + (on ? 'var(--brand-soft)' : 'var(--surface-raised)') + '; color: var(--ink); text-align: left; cursor: pointer;">' +
          '<span style="width: 22px; height: 22px; min-width: 22px; flex: none; aspect-ratio: 1 / 1; margin-top: 1px; border-radius: 999px; border: 2px solid ' + (on ? 'var(--brand)' : 'var(--line-strong)') + '; box-sizing: border-box; display: grid; place-items: center;"><span style="width: 10px; height: 10px; border-radius: 999px; background: ' + (on ? 'var(--brand)' : 'transparent') + ';"></span></span>' +
          '<span style="display: flex; flex-direction: column; gap: 4px;"><span style="font-size: 15px; line-height: 22px; font-weight: 600;">' + esc(o.l) + '</span>' + (o.d ? '<span style="font-size: 13px; line-height: 20px; color: var(--ink-muted);">' + esc(o.d) + '</span>' : '') + '</span></button>';
      }).join('') + '</div>';
      if (S.lines) h += '<div style="display: flex; flex-direction: column; border: 1px solid var(--line); border-radius: 12px; overflow: hidden;">' + S.lines.map(function (l) { return '<div style="display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; padding: 12px; border-top: 1px solid var(--line);"><span style="font-size: 13px; line-height: 20px; color: var(--ink-muted);">' + esc(l) + '</span></div>'; }).join('') + '</div>';
      h += '</div><div style="flex: none; padding: 10px 16px calc(var(--safe-bottom) + 12px); display: flex; flex-direction: column; gap: 8px; border-top: 1px solid var(--line); background: var(--surface-raised);">' + (S.primary.href ? '<a class="hf-btn hf-btn-primary hf-btn-block" href="' + esc(S.primary.href) + '" data-act="utama" style="' + (S.primary.danger ? 'background: var(--loss); border-color: var(--loss); color: var(--surface);' : '') + '">' + esc(S.primary.l) + '</a>' : '<button class="hf-btn hf-btn-primary hf-btn-block" type="button" data-act="utama" style="' + (S.primary.danger ? 'background: var(--loss); border-color: var(--loss); color: var(--surface);' : '') + '">' + esc(S.primary.l) + '</button>') +
        (S.secondary ? '<button class="hf-btn hf-btn-ghost hf-btn-block" type="button" data-act="tutup" style="color: ' + (S.secondary.danger ? 'var(--loss)' : 'var(--brand)') + ';">' + esc(S.secondary.l) + '</button>' : '') + '</div></section>';
    }
    if (v.toast) h += '<div class="hf-toast" role="status" style="--toast-bottom: ' + v.toastB + ';">' + esc(v.toast) + '</div>';
    if (v.ex) { var X = root.HF.ekspor.vals(v.ex.X, ui.ex); h += root.HF.eksporLembar.html(X); }
    return h;
  }
  function paint() { if (!root.HF.listen.mine(elRef, tok)) return; root.HF.morph(elRef, html()); }
  function E() { return root.HF.ekspor.vals(M.last.ex.X, ui.ex).E; }
  var A = {
    buka: function (id) { ui.sheet = id || null; ui.toast = ''; ui.ex = null; },
    tutup: function () { ui.sheet = null; ui.toast = ''; }, opt: function (i) { ui.opt = +i; },
    coba: function () { if (M.on && M.on.coba) M.on.coba(); }, // Terputus: muat ulang data
    utama: function () { var S = M.last.sheet; if (M.on && M.on.utama) return M.on.utama(M.last.sheetId, ui); ui.sheet = null; ui.toast = S.primary.toast || ''; },
    'ex-close': function () { ui.sheet = null; ui.ex = null; },
    'ex-go': function () { ui.ex = root.HF.ekspor.aksi(E(), 'ex-go'); kirim(); }, 'ex-retry': function () { ui.ex = root.HF.ekspor.aksi(E(), 'ex-retry'); kirim(); },
    'ex-finish': function () { ui.sheet = null; ui.ex = null; },
    'ex-open': function () { root.HF.unduh.buka((ui.ex || {}).hasil); }, 'ex-share': function () { root.HF.unduh.bagikan((ui.ex || {}).hasil); }
  };
  function kirim() {
    if (!M.on || !M.on.ekspor) return;
    var e = Object.assign({}, ui.ex, { fmt: root.HF.ekspor.vals(M.last.ex.X, ui.ex).fmt });
    Promise.resolve(M.on.ekspor(e)).then(function (r) { ui.ex = Object.assign({}, ui.ex, { view: 'done', hasil: r }); paint(); }).catch(function () { ui.ex = Object.assign({}, ui.ex, { view: 'fail' }); paint(); });
  }
  /** m = { vals(ui), ui?, on?: { ekspor(E), utama(sheetId, ui) } }. */
  function mount(el, m) {
    M = m; elRef = el; ui = Object.assign({}, m.ui || {});
    el.innerHTML = html();
    root.HF.listen.reset(el); tok = root.HF.listen.own(el);
    root.HF.listen.on(el, 'click', function (e) {
      var t = e.target.closest('[data-act]'); if (!t || !el.contains(t) || t.disabled) return;
      var act = t.getAttribute('data-act'), a = A[act];
      if (!a && /^ex-/.test(act)) a = function (v) { ui.ex = root.HF.ekspor.aksi(E(), act, v) || E(); };
      if (!a) return;
      e.preventDefault(); a(t.getAttribute('data-v')); paint();
      if (ui.toast) { clearTimeout(toastT); toastT = setTimeout(function () { ui.toast = ''; paint(); }, 4000); }
    });
  }
  root.HF = root.HF || {};
  root.HF.gsheetScreen = { mount: mount };
})(typeof globalThis !== 'undefined' ? globalThis : this);
