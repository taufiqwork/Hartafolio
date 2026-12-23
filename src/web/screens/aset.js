/* Layar Aset: posisi per kelas aset, filter anggota (chip) dan lokasi (menu), keadaan kosong, toast; baris diketuk membuka rincian aset itu
   (aset-rincian.js). Mengikuti board 03.a sampai 03.h. Data dan aturan di HF.aset (engine); berkas ini hanya HTML dan interaksi. Pembaruan di
   tempat lewat HF.morph (menu, lembar, dan toast hanya muncul/hilang, kartu yang sama tidak digambar ulang). */
(function (root) {
  'use strict';
  var F = root.HF.setupForm, esc = F.esc, A = root.HF.aset, TAG = root.HF.asetRincian.TAG;
  var CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg>';
  var CHEVR = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="color: var(--ink-muted);"><path d="m9 18 6-6-6-6"></path></svg>';
  var STACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" width="24" height="24"><path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"></path><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"></path><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"></path></svg>';
  var PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" width="20" height="20"><path d="M5 12h14"></path><path d="M12 5v14"></path></svg>';

  var ui = {};
  var model = null, nav = '', saved = null, elRef = null, tok = 0; // tok: tanda pemilik #app (HF.listen.own)

  function head(v) {
    var harga = v.hasRows ? '<a class="hf-btn hf-btn-sm" href="#/harga" aria-label="Harga aset' + (v.perluHarga ? ', ' + v.perluHarga + ' aset perlu diisi' : '') + '" style="position: relative; flex: none;">' + TAG + 'Harga' +
      (v.perluHarga ? '<span aria-hidden="true" style="position: absolute; top: -4px; right: -4px; width: 10px; height: 10px; border-radius: 999px; background: var(--loss); box-shadow: 0 0 0 2px var(--surface);"></span>' : '') + '</a>' : '';
    return '<div class="hf-head"><header style="display: flex; justify-content: space-between; align-items: center;"><h1 class="title" style="margin: 0;">Aset</h1>' + harga + '</header>' +
      '<div style="display: flex; flex-wrap: wrap; gap: 8px;" role="group" aria-label="Anggota">' + v.pills.map(function (p) {
        return '<button class="hf-chip" type="button" aria-pressed="' + p.pressed + '" data-act="pill" data-v="' + esc(p.v || '') + '">' + esc(p.l) + '</button>'; }).join('') + '</div></div>';
  }

  function group(g) {
    var ico = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" width="20" height="20">' + g.paths.map(function (d) { return '<path d="' + d + '"></path>'; }).join('') + '</svg>';
    return '<section class="hf-card" style="gap: 0; padding: 0; overflow: hidden;" aria-label="' + esc(g.k) + '">' +
      '<header style="display: grid; grid-template-columns: 40px minmax(0, 1fr) auto; gap: 12px; align-items: center; padding: 14px 44px 14px 16px; background: ' + g.tint + '; border-bottom: 1px solid var(--line);">' +
      '<span style="width: 40px; height: 40px; border-radius: 12px; display: grid; place-items: center; background: var(--surface-raised); color: ' + g.ink + ';">' + ico + '</span>' +
      '<span style="display: flex; flex-direction: column; gap: 4px; min-width: 0;"><span style="font-size: 16px; line-height: 24px; font-weight: 600;">' + esc(g.k) + '</span><span class="caption" style="color: var(--ink-muted);">' + g.n + ' posisi · ' + g.share + '</span></span>' +
      '<span class="hf-gv"><span style="font-size: 16px; line-height: 24px; font-weight: 600; font-variant-numeric: tabular-nums; white-space: nowrap;">' + esc(g.v) + '</span>' + (g.u ? '<span class="hf-gv-usd">' + esc(g.u) + '</span>' : '') + '</span></header>' +
      '<div style="padding: 0 16px;">' + g.rows.map(function (r) {
        return '<button type="button" class="hf-detail" aria-haspopup="dialog" data-act="rincian" data-v="' + esc(r.id) + '" style="font: inherit; color: var(--ink); background: transparent; border-left: 0; border-right: 0; border-bottom: 0; text-align: left; cursor: pointer; width: 100%; align-items: center; grid-template-columns: minmax(0, 1fr) auto 16px;"><div class="hf-detail-main"><span class="hf-detail-name">' + esc(r.a) + ' <span style="font-weight: 500; color: var(--ink-muted);">· ' + esc(r.l) + '</span></span><span class="hf-detail-meta">' + esc(r.q + r.p) + '</span></div>' +
          '<div class="hf-detail-figs">' + (r.perlu ? '<span class="hf-badge hf-badge-loss">Perlu diisi</span>' : '<span class="hf-detail-amount">' + esc(r.v) + '</span>') + (r.u ? '<span class="hf-detail-usd">' + esc(r.u) + '</span>' : '') + '</div>' + CHEVR + '</button>'; }).join('') + '</div></section>';
  }

  function main(v) {
    var h = '<main class="hf-scroll" style="flex: 1; min-height: 0; overflow-y: auto; padding: 16px 16px 24px; display: flex; flex-direction: column; gap: 16px;">';
    h += '<div style="display: flex; justify-content: space-between; align-items: center; gap: 8px;"><span class="hf-tot"><span class="label" style="color: var(--ink-muted);">' + v.count + ' posisi · ' + esc(v.total) + '</span>' + (v.totalU ? '<span class="hf-tot-usd">' + esc(v.totalU) + '</span>' : '') + '</span>' +
      '<div class="hf-select" style="position: relative; z-index: ' + (v.lokOpen ? 30 : 'auto') + '; flex: none;"><button class="hf-chip" type="button" aria-haspopup="listbox" aria-expanded="' + v.lokOpen + '" data-act="lok">Lokasi: <span class="sc-interp">' + esc(v.lokLabel) + '</span>' + CHEV + '</button>' +
      (v.lokOpen ? '<ul class="hf-select-menu hf-select-menu-tinggi" role="listbox" aria-label="Lokasi" style="left: auto; right: 0; min-width: 230px; box-sizing: content-box;">' + v.lokOpts.map(function (o) {
        return '<li><button class="hf-select-opt" type="button" role="option" aria-selected="' + o.sel + '" data-act="opt" data-v="' + esc(o.val || '') + '"><span><span class="sc-interp">' + esc(o.l) + '</span></span></button></li>'; }).join('') + '</ul>' : '') + '</div></div>';
    if (v.perlu) h += '<a href="#/harga" style="display: grid; grid-template-columns: minmax(0, 1fr) 16px; gap: 12px; align-items: center; min-height: 44px; box-sizing: border-box; padding: 12px 16px; border-radius: 12px; background: var(--gold-soft); color: var(--ink); font-size: 14px; line-height: 20px; text-decoration: none;"><span>' + esc(v.perlu) + ' <span style="font-weight: 600;">Isi harga</span></span>' + CHEVR + '</a>';
    h += v.groups.map(group).join('');
    if (v.saldo) h += '<button type="button" class="hf-card" data-act="saldo"' + (v.saldo.satu ? '' : ' aria-haspopup="dialog"') + ' style="font: inherit; text-align: left; cursor: pointer; width: 100%; box-sizing: border-box; padding: 12px 16px; display: grid; grid-template-columns: minmax(0, 1fr) 16px; gap: 12px; align-items: center; color: var(--ink);"><span style="display: flex; flex-direction: column; gap: 4px; min-width: 0;"><span style="font-size: 15px; line-height: 22px; font-weight: 600;">' + esc(v.saldo.t) + '</span><span style="font-size: 13px; line-height: 20px; color: var(--ink-muted);">' + esc(v.saldo.s) + (v.saldo.s ? ' ' : '') + '<span style="font-weight: 600; color: var(--ink);">Catat saldo</span></span></span>' + CHEVR + '</button>';
    if (v.hasRows) h += '<p style="margin: 0; text-align: center; font-size: 13px; line-height: 20px; color: var(--ink-muted);">Ada aset lama yang belum tercatat? <a href="#/saldo-awal" style="font-weight: 600;">Catat saldo awal</a>.</p>';
    if (v.empty) h += '<section class="hf-card" style="padding: 24px 16px; gap: 12px; justify-items: center; text-align: center;" aria-label="Belum ada aset"><span style="width: 48px; height: 48px; border-radius: 999px; display: grid; place-items: center; background: var(--brand-soft); color: var(--brand);">' + STACK + '</span>' +
      '<span class="heading">Belum ada aset</span><span style="font-size: 13px; line-height: 20px; color: var(--ink-muted);">Catat saldo awal tiap aset, satu per satu.</span>' +
      '<a class="hf-btn hf-btn-primary hf-btn-block" href="#/saldo-awal">' + PLUS + 'Catat aset pertama</a></section>';
    return h + '</main>';
  }

  /* Lembar pilihan aset tanpa saldo (board 03.f): memilih satu membuka Catat saldo awal dengan aset itu sudah terpilih. Daftarnya bisa belasan aset,
     jadi tidak ditaruh di kartu: tab Aset tetap berisi yang dimiliki. */
  function pilihSaldo(s) {
    return '<div class="hf-scrim" data-act="close"></div><section class="hf-sheet hf-sheet-flush" role="dialog" aria-label="Catat saldo awal"><span aria-hidden="true" class="hf-sheet-handle" style="margin-bottom: 8px;"></span>' +
      '<div style="flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 0 16px 12px; display: flex; flex-direction: column; gap: 16px;">' +
      '<div style="display: flex; flex-direction: column; gap: 4px;"><span class="heading">Catat saldo awal</span><span style="font-size: 13px; line-height: 20px; color: var(--ink-muted);">Pilih aset yang sudah Anda miliki. Setelah saldonya dicatat, aset itu muncul di tab Aset.</span></div>' +
      '<div style="display: flex; flex-direction: column;">' + s.list.map(function (k) { return root.HF.asetBaris(k, 'pilih-saldo', k.n); }).join('') + '</div></div>' +
      '<div style="flex: none; padding: 12px 16px calc(var(--safe-bottom) + 12px); border-top: 1px solid var(--line); background: var(--surface-raised); font-size: 13px; line-height: 20px; color: var(--ink-muted);">Bukan milik Anda? <a href="#/harga" data-act="atur" data-v="" style="font-weight: 600;">Atur di Harga aset</a></div></section>';
  }

  /* Dua slot tetap (scrim, toast) supaya animasi masuk toast jalan: HF.morph tidak mengubah satu elemen jadi elemen lain. */
  function overlays(v) {
    var scrim = v.rincian ? root.HF.asetRincian.html(v.rincian) : v.pilihSaldo ? pilihSaldo(v.saldo) : (v.lokOpen ? '<div class="hf-scrim" data-act="close"></div>' : ''), ts = '';
    if (saved) ts = '<div class="hf-toast" role="status" style="--toast-bottom: calc(var(--safe-bottom) + 96px);"><span>' + esc(saved.text) + '</span>' + (saved.act ? '<a class="hf-btn hf-btn-sm hf-btn-on-ink" href="#/riwayat" style="flex: none;">' + esc(saved.act) + '</a>' : '') + '</div>';
    return '<div class="rw-slot">' + scrim + '</div><div class="rw-slot">' + ts + '</div>';
  }

  function html(m) { model = m; var v = A.view(m.data, ui); return head(v) + main(v) + nav + overlays(v); }

  /** m = { data, ui?, saved?, real, on: { saldoAwal(nama aset), atur(aset_id, kosong = semua aset) } }. navHtml = menu bawah (dari app.js). */
  function mount(el, m, navHtml) {
    nav = navHtml; model = m; elRef = el; if (m.saved) saved = m.saved;
    ui = Object.assign({ aM: null, aL: null, lokOpen: false, pilihSaldo: false, dt: null, semua: false }, m.ui || {});
    function saldoAwal(n) { ui.pilihSaldo = false; if (m.on && m.on.saldoAwal) m.on.saldoAwal(n); }
    function paint() { if (root.HF.listen.mine(el, tok)) root.HF.morph(el, html(model)); }
    el.innerHTML = html(m); tok = root.HF.listen.own(el);
    el.onclick = function (e) {
      var t = e.target.closest('[data-act]'); if (!t || t.disabled) return;
      var a = t.getAttribute('data-act'), v = t.getAttribute('data-v');
      if (a === 'pill') ui.aM = v || null;
      else if (a === 'lok') ui.lokOpen = !ui.lokOpen;
      else if (a === 'opt') { ui.aL = v || null; ui.lokOpen = false; }
      else if (a === 'close') { ui.lokOpen = false; ui.pilihSaldo = false; ui.dt = null; }
      else if (a === 'rincian') { ui.dt = v; ui.semua = false; }
      else if (a === 'bagian') ui.semua = !!v;
      else if (a === 'atur') { if (!m.on || !m.on.atur) return; e.preventDefault(); ui.dt = null; return m.on.atur(v); }
      else if (a === 'saldo') { var s = A.view(model.data, ui).saldo; if (s && s.satu) return saldoAwal(s.satu); ui.pilihSaldo = true; }
      else if (a === 'pilih-saldo') return saldoAwal(v);
      else return;
      paint();
    };
  }

  /** Data baru di tempat (mis. riwayat harga menyusul): saringan dan lembar yang terbuka tetap. */
  function update(d) { model.data = d; if (root.HF.listen.mine(elRef, tok)) root.HF.morph(elRef, html(model)); }

  /** Toast sementara (mis. setelah Catat menyimpan). Boleh dipanggil sebelum layar terpasang: tampil saat dipasang. */
  function flash(t) {
    saved = t; clearTimeout(flash.t);
    flash.t = setTimeout(function () { saved = null; if (model && root.HF.listen.mine(elRef, tok)) root.HF.morph(elRef, html(model)); }, t && t.on ? 12000 : 4000);
  }

  root.HF = root.HF || {};
  root.HF.asetScreen = { mount: mount, update: update, flash: flash, html: html };
})(typeof globalThis !== 'undefined' ? globalThis : this);
