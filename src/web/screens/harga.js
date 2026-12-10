/* Layar Harga terkini (board 11-Harga*): kelompok (chip), status Live, Segarkan, saklar "Hanya yang saya miliki", daftar harga dengan garis tren.
   Data dan aturan di HF.hargaTerkini (engine); berkas ini hanya HTML dan interaksi. Pembaruan di tempat lewat HF.morph. Tanpa menu bawah (layar tumpuk). */
(function (root) {
  'use strict';
  var tok = 0; // tanda pemilik #app (HF.listen.own): timer dan jawaban server tidak menggambar bila layar sudah berganti
  var esc = root.HF.setupForm.esc, H = root.HF.hargaTerkini;
  var SV = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  var BACK = '<svg ' + SV + ' width="20" height="20"><path d="m15 18-6-6 6-6"></path></svg>';
  var WARN = '<svg ' + SV + ' width="20" height="20"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"></path><path d="M12 9v4"></path><path d="M12 17h.01"></path></svg>';
  var CEK = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>';
  var BACKS = { alat: ['Alat', '#/alat'], beranda: ['Beranda', '#/beranda'], zakat: ['Zakat mal', '#/zakat'] };
  var M, ui, elRef = null, toastT = null;

  function row(r, stale, i) {
    var col = stale ? 'var(--ink-muted)' : (r.k < 0 ? 'var(--loss)' : (r.k > 0 ? 'var(--gain)' : 'var(--ink-muted)'));
    var pts = r.pts.map(function (v, i) { return (i * 52 / 7).toFixed(1) + ',' + (v * 2 + 1); }).join(' ');
    return '<div style="display: grid; grid-template-columns: minmax(0, 1fr) 44px 136px; gap: 8px; align-items: center; min-height: 60px; padding: 8px 0; box-sizing: content-box;' + (i ? ' border-top: 1px solid var(--line);' : '') + '" class="pr">' +
      '<span style="display: flex; flex-direction: column; gap: 4px; min-width: 0;"><span style="display: flex; align-items: center; gap: 8px; min-width: 0;"><span class="hf-trunc" title="' + esc(r.n) + '" style="font-size: 15px; font-weight: 600; line-height: 22px;">' + esc(r.n) + '</span>' +
      (r.own ? '<span role="img" aria-label="Dimiliki" title="Dimiliki" style="flex: none; width: 18px; height: 18px; border-radius: 999px; display: grid; place-items: center; background: var(--brand-soft); color: var(--brand);">' + CEK + '</span>' : '') +
      '</span><span class="caption hf-trunc" style="color: var(--ink-muted);">' + esc(r.s) + '</span></span>' +
      '<svg viewBox="0 0 52 20" width="44" height="20" aria-hidden="true" style="justify-self: center;"><polyline points="' + pts + '" fill="none" stroke="' + col + '" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"></polyline></svg>' +
      '<span style="display: flex; flex-direction: column; align-items: flex-end; gap: 4px; text-align: right;"><span style="font-size: 15px; font-weight: 600; font-variant-numeric: tabular-nums; white-space: nowrap; line-height: 22px;">' + esc(r.p) + '</span>' +
      '<span class="hf-hsub"><span class="hf-delta hf-delta-flat">' + (r.u ? esc(r.u) + ' ·' : '') + '</span><span class="hf-delta ' + (r.k < 0 ? 'hf-delta-down' : (r.k > 0 ? 'hf-delta-up' : 'hf-delta-flat')) + '">' + esc(r.ch) + '</span></span></span></div>';
  }

  function html() {
    var v = H.view(M.data, ui), back = BACKS[M.dari] || BACKS.alat;
    var h = '<div class="hf-head"><a href="' + back[1] + '" data-back style="align-self: flex-start; display: inline-flex; align-items: center; gap: 4px; min-height: 44px; font-size: 15px; font-weight: 600; text-decoration: none; line-height: 22px;">' + BACK + esc(back[0]) + '</a>' +
      '<h1 class="title" style="margin: 0;">Harga terkini</h1><div style="display: flex; flex-wrap: nowrap; gap: 8px; overflow-x: auto; scrollbar-width: none; margin: 0 -16px; padding: 0 16px 6px;" role="group" aria-label="Kelompok harga">' +
      v.chips.map(function (c) { return '<button class="hf-chip" type="button" aria-pressed="' + c.pressed + '" data-act="grp" data-v="' + esc(c.l) + '" style="flex: none;">' + esc(c.l) + '</button>'; }).join('') + '</div></div>';
    h += '<main class="hf-scroll" style="flex: 1; min-height: 0; overflow-y: auto; padding: 16px 16px calc(var(--safe-bottom) + 24px); display: flex; flex-direction: column; gap: 16px;">' +
      '<div style="display: flex; flex-direction: column; gap: 4px;"><p style="margin: 0; font-size: 14px; line-height: 20px; color: var(--ink-muted);">Harga pasar untuk menilai aset Anda.</p></div>' +
      '<div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;"><span style="display: inline-flex; align-items: center; gap: 8px; font-size: 13px; line-height: 20px; color: var(--ink-muted);"><span aria-hidden="true" style="width: 8px; height: 8px; border-radius: 999px; background: ' + (v.stale ? 'var(--loss)' : 'var(--brand)') + ';"></span>' + esc(v.status) + '</span>' +
      '<button class="hf-btn hf-btn-outline hf-btn-sm" type="button" data-act="segar"' + (ui.busy ? ' aria-busy="true"' : '') + '>' + esc(v.refresh) + '</button></div>';
    if (v.stale) h += '<div role="status" style="display: grid; grid-template-columns: 20px minmax(0, 1fr); gap: 12px; padding: 12px; border-radius: 12px; background: var(--gold-soft);"><span style="color: var(--gold); display: grid; padding-top: 1px;">' + WARN + '</span><span style="font-size: 13px; line-height: 20px;">' + esc(v.banner) + '</span></div>';
    h += '<button type="button" role="switch" aria-checked="' + v.own + '" data-act="own" style="font: inherit; color: var(--ink); text-align: left; display: grid; grid-template-columns: minmax(0, 1fr) 44px; gap: 12px; align-items: center; min-height: 44px; padding: 0; border: 0; background: transparent; cursor: pointer;"><span style="font-size: 14px; line-height: 20px;">Hanya yang saya miliki</span>' +
      '<span style="width: 44px; height: 26px; border-radius: 999px; background: ' + (v.own ? 'var(--brand)' : 'var(--line-strong)') + '; position: relative; display: block;"><span style="position: absolute; top: 3px; left: ' + (v.own ? '21px' : '3px') + '; width: 20px; height: 20px; border-radius: 999px; background: var(--surface-raised); box-shadow: 0 1px 2px rgba(0,0,0,0.25);"></span></span></button>';
    if (!v.noRows) h += '<section class="hf-card" style="padding: 4px 16px; gap: 0;" aria-label="Daftar harga">' + v.rows.map(function (r, i) { return row(r, v.stale, i); }).join('') + '</section>';
    else h += '<p style="margin: 0; padding: 24px 0; text-align: center; font-size: 14px; color: var(--ink-muted); line-height: 20px;">Belum ada aset di kelompok ini.</p>';
    h += '<p class="caption" style="margin: 0; color: var(--ink-muted);">Harga indikatif; perubahan dalam 24 jam. Aset manual tidak tampil.</p></main>';
    if (ui.toast) h += '<div class="hf-toast" role="status" style="--toast-bottom: calc(var(--safe-bottom) + 16px);">' + esc(ui.toast) + '</div>';
    return h;
  }

  function paint() { if (!root.HF.listen.mine(elRef, tok)) return; root.HF.morph(elRef, html()); }
  function say(t) { ui.toast = t; clearTimeout(toastT); toastT = setTimeout(function () { ui.toast = ''; if (elRef) paint(); }, 4000); }

  var A = {
    grp: function (v) { ui.grp = v; },
    own: function () { ui.own = !ui.own; },
    segar: function () {
      if (ui.busy) return;
      if (!M.on || !M.on.segar) { if (M.data.live === false) { M.data = Object.assign({}, M.data, { live: true }); } return; } // data contoh: "Coba lagi" memulihkan (board 11-Harga-2c)
      ui.busy = true;
      Promise.resolve(M.on.segar()).then(function (r) {
        ui.busy = false;
        if (r && r.data) M.data = r.data;
        say(r && r.pesan ? r.pesan : 'Harga diperbarui');
        if (elRef) paint();
      }).catch(function (e) { ui.busy = false; say((e && e.message) || 'Belum bisa memperbarui harga. Coba lagi.'); if (elRef) paint(); });
    }
  };

  /** m = { data, ui?, dari?, on?: { segar }, real }. */
  function mount(el, m) {
    M = m; elRef = el; ui = Object.assign({ grp: 'Semua', own: false, toast: '', busy: false }, m.ui || {});
    el.innerHTML = html();
    root.HF.listen.reset(el); tok = root.HF.listen.own(el);
    root.HF.listen.on(el, 'click', function (e) {
      var t = e.target.closest('[data-act]'); if (!t || !el.contains(t) || t.disabled) return;
      var a = A[t.getAttribute('data-act')]; if (!a) return;
      a(t.getAttribute('data-v')); paint();
    });
  }

  root.HF = root.HF || {};
  /** Data baru (mis. garis tren yang datang belakangan) digambar di tempat; pilihan chip dan saklar tetap. */
  function update(d) { if (!M || !elRef) return; M.data = d; paint(); }

  root.HF.hargaScreen = { mount: mount, update: update };
})(typeof globalThis !== 'undefined' ? globalThis : this);
