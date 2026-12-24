/* Nishob (board 16-Nishob*): dua baris (emas, perak), catatan setelah diubah, lembar ubah. Teks dan aturan di HF.pengaturan (engine);
   berkas ini hanya HTML dan interaksi. Tampilan berubah dulu, server menyusul; gagal = dibatalkan dengan pesan. */
(function (root) {
  'use strict';
  var tok = 0; // tanda pemilik #app (HF.listen.own): timer dan jawaban server tidak menggambar bila layar sudah berganti
  var esc = root.HF.setupForm.esc, P = root.HF.pengaturan, LB = root.HF.lembar;
  var SV = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  var BACK = '<svg ' + SV + ' width="20" height="20"><path d="m15 18-6-6 6-6"></path></svg>';
  var CHEV = '<svg ' + SV + ' width="16" height="16" style="color: var(--ink-muted);"><path d="m9 18 6-6-6-6"></path></svg>';
  var BACKS = { alat: ['Alat', '#/alat'], zakat: ['Zakat mal', '#/zakat'] };
  var M, ui, elRef = null, toastT = null;

  function row(r, i) {
    return '<div style="border-top: ' + (i ? '1px solid var(--line)' : 'none') + ';"><button type="button" class="hf-detail" data-act="ubah" data-l="' + r.logam + '" style="font: inherit; color: var(--ink); background: transparent; text-align: left; cursor: pointer; width: 100%; align-items: center; grid-template-columns: minmax(0, 1fr) auto 16px; min-height: 56px; box-sizing: border-box; border: 0;">' +
      '<span style="display: flex; flex-direction: column; min-width: 0;"><span style="font-size: 15px; line-height: 22px; font-weight: 500; color: var(--ink);">' + esc(r.a) + '</span><span class="caption" style="color: var(--ink-muted);">' + esc(r.sub) + '</span>' + (r.eq ? '<span class="hf-tot-usd">' + esc(r.eq) + '</span>' : '') + '</span><span class="' + r.bcls + '">' + esc(r.b) + '</span>' + CHEV + '</button></div>';
  }
  function html() {
    var back = BACKS[M.dari] || BACKS.alat, rows = P.rows(M.pengaturan, M.harga), h;
    h = '<div class="hf-head"><a href="' + back[1] + '" data-back style="align-self: flex-start; display: inline-flex; align-items: center; gap: 4px; min-height: 44px; font-size: 15px; font-weight: 600; text-decoration: none; line-height: 22px;">' + BACK + esc(back[0]) + '</a><h1 class="title" style="margin: 0;">Nishob</h1></div>';
    h += '<main class="hf-scroll" style="flex: 1; min-height: 0; overflow-y: auto; padding: 16px 16px calc(var(--safe-bottom) + 24px); display: flex; flex-direction: column; gap: 16px;"><div style="display: flex; flex-direction: column; gap: 8px;"><p style="margin: 0; font-size: 14px; line-height: 20px; color: var(--ink-muted);">Batas wajib zakat mal. Standarnya 85 g emas dan 595 g perak, dihitung terpisah.</p></div>' +
      (ui.notice ? '<div role="status" style="font-size: 14px; line-height: 20px; padding: 12px 16px; border-radius: 12px; background: var(--gold-soft); color: var(--ink);">' + esc(ui.notice) + '</div>' : '') +
      '<section style="display: flex; flex-direction: column; gap: 8px;" aria-label=""><div class="hf-card" style="padding: 0 16px; gap: 0;">' + rows.map(row).join('') + '</div></section></main>';
    if (ui.sheet) h += LB.html(P.nishobSheet(ui.sheet, ui.val), { v: { v: ui.val } });
    if (ui.toast) h += '<div class="hf-toast" role="status" style="--toast-bottom: calc(var(--safe-bottom) + 16px);">' + esc(ui.toast) + '</div>';
    return h;
  }
  function paint() { if (!root.HF.listen.mine(elRef, tok)) return; root.HF.morph(elRef, html()); }
  function say(t) { ui.toast = t; clearTimeout(toastT); toastT = setTimeout(function () { ui.toast = ''; if (elRef) paint(); }, 4000); }

  /** Simpan nilai (angka gram) untuk satu logam; tampilan dulu, server menyusul, gagal = kembali ke nilai lama. */
  function simpan(logam, angka, toast) {
    var key = P.KEY[logam], lama = P.nilai(M.pengaturan, logam), baru = angka, on = M.on || {};
    M.pengaturan = Object.assign({}, M.pengaturan); M.pengaturan[key] = String(baru);
    ui.sheet = null; ui.notice = baru !== lama ? P.notice(logam, lama, baru) : ui.notice; say(toast);
    Promise.resolve(on.simpan ? on.simpan(key, String(baru)) : null).catch(function (e) {
      M.pengaturan[key] = String(lama); ui.notice = ''; say('Belum tersimpan. ' + ((e && e.message) || 'Coba lagi.')); paint();
    });
  }
  var A = {
    ubah: function (t) { ui.sheet = t.getAttribute('data-l'); ui.val = String(P.nilai(M.pengaturan, ui.sheet)).replace('.', ','); },
    'l-close': function () { ui.sheet = null; },
    'l-primary': function () {
      var n = P.parseGram(ui.val); if (n === null) { say('Isi nishob dengan angka gram, mis. ' + P.STANDAR[ui.sheet] + '.'); return; }
      simpan(ui.sheet, n, 'Nishob ' + ui.sheet + ' disimpan');
    },
    'l-secondary': function () { var l = ui.sheet; simpan(l, P.STANDAR[l], 'Nishob ' + l + ' kembali ' + P.STANDAR[l] + ' g'); }
  };

  /** m = { pengaturan, harga: { emas, perak, kurs }, ui?, dari?, on?: { simpan(kunci, nilai) } }. */
  function mount(el, m) {
    M = m; elRef = el; ui = Object.assign({ sheet: null, val: '', toast: '', notice: '' }, m.ui || {});
    el.innerHTML = html();
    root.HF.listen.reset(el); tok = root.HF.listen.own(el);
    root.HF.listen.on(el, 'click', function (e) {
      var t = e.target.closest('[data-act]'); if (!t || !el.contains(t) || t.disabled) return;
      var a = A[t.getAttribute('data-act')]; if (!a) return; a(t); paint();
    });
    root.HF.listen.on(el, 'input', function (e) { if (e.target.getAttribute && e.target.getAttribute('data-in') && ui.sheet) ui.val = e.target.value; });
  }
  root.HF = root.HF || {};
  root.HF.nishobScreen = { mount: mount };
})(typeof globalThis !== 'undefined' ? globalThis : this);
