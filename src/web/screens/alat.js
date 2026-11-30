/* Layar Alat (tab, board 09-Lainnya): kartu Laporan dan Zakat mal, daftar menurut kelompok, catatan kaki. Data di HF.alat (engine).
   Baris yang layarnya belum dibangun tampil sama tetapi tidak bisa diketuk (aria-disabled) sampai layarnya ada. */
(function (root) {
  'use strict';
  var tok = 0; // tanda pemilik #app (HF.listen.own): timer dan jawaban server tidak menggambar bila layar sudah berganti
  var esc = root.HF.setupForm.esc;
  var SV = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  var CHEV = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="color: var(--ink-muted);"><path d="m9 18 6-6-6-6"></path></svg>';
  var LAPORAN = '<svg ' + SV + ' width="20" height="20"><path d="M3 3v16a2 2 0 0 0 2 2h16"></path><path d="M18 17V9"></path><path d="M13 17V5"></path><path d="M8 17v-3"></path></svg>';
  var ZAKAT = '<svg ' + SV + ' width="20" height="20"><circle cx="8" cy="8" r="6"></circle><path d="M18.09 10.37A6 6 0 1 1 10.34 18"></path><path d="M7 6h1v4"></path><path d="m16.71 13.88.7.71-2.82 2.82"></path></svg>';
  var LOGO = '<svg viewBox="0 0 48 48" width="28" height="28" aria-hidden="true"><circle cx="24" cy="30" r="14" fill="var(--gold-fill)"></circle><circle cx="24" cy="30" r="9" fill="none" stroke="var(--gold-soft)" stroke-width="2.5"></circle><path d="M24 16V9" stroke="var(--brand)" stroke-width="3" stroke-linecap="round"></path><path d="M23.07 11.75 C22.76 4.56 28 2 34 2 C34 8 30.04 13 23.07 11.75 Z" fill="var(--brand)"></path><path d="M24.89 12.197 C25.511 6.488 21 5 16 5 C16 10 19.89 12.197 24.89 12.197 Z" fill="var(--brand)"></path></svg>';

  function card(href, tile, ico, label) {
    return '<a ' + (href ? 'href="' + href + '"' : 'aria-disabled="true"') + ' class="hf-card" style="text-decoration: none; color: var(--ink); gap: 8px; padding: 14px 12px;"><span style="width: 36px; height: 36px; border-radius: 8px; display: grid; place-items: center; background: var(--' + tile + '-soft); color: var(--' + tile + ');">' + ico + '</span><span class="label" style="font-weight: 600;">' + label + '</span></a>';
  }
  function row(r, i) {
    var inner = '<span style="display: flex; flex-direction: column; min-width: 0;"><span style="font-size: 15px; line-height: 22px; font-weight: 500; color: var(--ink);">' + esc(r.a) + '</span></span><span class="' + r.bcls + '">' + esc(r.b) + '</span>' + CHEV;
    var st = 'align-items: center; grid-template-columns: minmax(0, 1fr) auto 16px; text-decoration: none; color: var(--ink); min-height: 56px; box-sizing: border-box; border: 0;';
    return '<div style="border-top: ' + (i ? '1px solid var(--line)' : 'none') + ';">' + (r.href ? '<a href="' + r.href + '" class="hf-detail" style="' + st + '">' + inner + '</a>' : (r.sheet ? '<button type="button" class="hf-detail" data-act="sheet" data-s="' + r.sheet + '" style="font: inherit; color: var(--ink); background: transparent; text-align: left; cursor: pointer; width: 100%; ' + st + '">' + inner + '</button>' : '<a aria-disabled="true" class="hf-detail" style="' + st + '">' + inner + '</a>')) + '</div>';
  }

  function html(d) {
    return '<div class="hf-head"><h1 class="title" style="margin: 0;">Alat</h1></div><main class="hf-scroll" style="flex: 1; min-height: 0; overflow-y: auto; padding: 16px 16px 24px; display: flex; flex-direction: column; gap: 16px;">' +
      '<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px;">' + card('#/laporan', 'brand', LAPORAN, 'Laporan') + card('#/zakat', 'gold', ZAKAT, 'Zakat mal') + '</div>' +
      d.groups.map(function (g) {
        return '<section style="display: flex; flex-direction: column; gap: 8px;" aria-label="' + esc(g.t) + '"><span class="label" style="color: var(--ink-muted);">' + esc(g.t) + '</span><div class="hf-card" style="padding: 0 16px; gap: 0;">' + g.rows.map(row).join('') + '</div></section>';
      }).join('') +
      '<p class="caption" style="margin: 0; color: var(--ink-muted); text-align: center; display: flex; flex-direction: column; align-items: center; gap: 8px;">' + LOGO + '<span>Hartafolio · data tersimpan di Google Sheet milik Anda</span></p></main>';
  }

  /** Lembar Mata uang dan Pasang di layar HP (board 09-Lainnya-2a, 2c) dibuka di atas Alat. */
  var M, ui, elRef = null, navHtml = '', toastT = null, saved = null;
  function sheetDef() {
    var P = root.HF.pengaturan;
    return ui.sheet === 'mata-uang' ? P.muSheet(P.MU[ui.opt][0]) : (ui.sheet === 'pwa' ? P.pwaSheet() : null);
  }
  function page() {
    var d = sheetDef();
    return html(M.data) + navHtml + (d ? root.HF.lembar.html(d, { opt: ui.opt }) : '') +
      (ui.toast ? '<div class="hf-toast" role="status" style="--toast-bottom: calc(var(--safe-bottom) + 83px);">' + esc(ui.toast) + '</div>'
        : (saved ? '<div class="hf-toast" role="status" style="--toast-bottom: calc(var(--safe-bottom) + 83px);"><span>' + esc(saved.text) + '</span>' + (saved.act ? '<a class="hf-btn hf-btn-sm hf-btn-on-ink" href="#/riwayat" style="flex: none;">' + esc(saved.act) + '</a>' : '') + '</div>' : ''));
  }
  function paint() { if (!root.HF.listen.mine(elRef, tok)) return; root.HF.morph(elRef, page()); }
  function say(t) { ui.toast = t; clearTimeout(toastT); toastT = setTimeout(function () { ui.toast = ''; if (elRef) paint(); }, 4000); }
  var A = {
    sheet: function (t) { var P = root.HF.pengaturan; ui.sheet = t.getAttribute('data-s'); ui.opt = Math.max(0, P.MU.map(function (m) { return m[0]; }).indexOf(P.muKedua(M.pengaturan))); },
    'l-close': function () { ui.sheet = null; },
    'l-opt': function (t) { ui.opt = +t.getAttribute('data-i'); },
    'l-primary': function () {
      var P = root.HF.pengaturan, was = ui.sheet; ui.sheet = null;
      if (was !== 'mata-uang') return;
      var v = P.MU[ui.opt][0], lama = P.muKedua(M.pengaturan), on = M.on || {};
      M.pengaturan = Object.assign({}, M.pengaturan, { mata_uang_kedua: v }); M.data = M.rebuild ? M.rebuild(M.pengaturan) : M.data; say('Mata uang kedua disimpan');
      Promise.resolve(on.simpan ? on.simpan('mata_uang_kedua', v) : null).catch(function (e) {
        M.pengaturan = Object.assign({}, M.pengaturan, { mata_uang_kedua: lama }); M.data = M.rebuild ? M.rebuild(M.pengaturan) : M.data; say('Belum tersimpan. ' + ((e && e.message) || 'Coba lagi.')); paint();
      });
    }
  };
  /** Toast sementara setelah Catat menyimpan dari tab Alat (board 09-Lainnya-2d). Boleh dipanggil sebelum layar terpasang. */
  function flash(t) {
    saved = t; clearTimeout(flash.t);
    flash.t = setTimeout(function () { saved = null; if (elRef && M && elRef.querySelector('.hf-scroll')) paint(); }, t && t.on ? 12000 : 4000);
  }
  /** nav = HTML menu bawah dari shell. m = { data, ui?, pengaturan?, rebuild?(pengaturan), on?: { simpan(kunci, nilai) } }. */
  function mount(el, m, nav) {
    M = m; elRef = el; navHtml = nav; ui = Object.assign({ sheet: null, opt: 0, toast: '' }, m.ui || {});
    if (ui.saved) { saved = ui.saved; }
    el.innerHTML = page();
    root.HF.listen.reset(el); tok = root.HF.listen.own(el);
    root.HF.listen.on(el, 'click', function (e) {
      var t = e.target.closest('[data-act]'); if (!t || !el.contains(t) || t.disabled) return;
      var a = A[t.getAttribute('data-act')]; if (!a) return; a(t); paint();
    });
  }

  root.HF = root.HF || {};
  root.HF.alatScreen = { mount: mount, html: html, flash: flash };
})(typeof globalThis !== 'undefined' ? globalThis : this);
