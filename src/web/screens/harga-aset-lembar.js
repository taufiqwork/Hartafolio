/* Isi lembar di layar Harga aset: Ubah, Hapus, Tambah aset (pilihan dan pencarian), Aset tersembunyi, Saldo awal. Modelnya dari HF.kelola.sheet (engine);
   berkas ini hanya HTML, kliknya ditangani harga-aset.js lewat data-act dan data-in. Mengikuti board 04.e sampai 04.r dan, untuk lembar yang tidak berubah, board Kelola aset lama di Arsip. */
(function (root) {
  'use strict';
  var esc = root.HF.setupForm.esc;
  var SV = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  var PLUS = '<svg ' + SV + '><path d="M5 12h14"></path><path d="M12 5v14"></path></svg>';
  var SEARCH = '<svg ' + SV + ' width="18" height="18"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path></svg>';
  var LBL = 'color: var(--ink-muted);', MUTED = 'font-size: 13px; line-height: 20px; color: var(--ink-muted);';

  function field(f, key) {
    var inner = f.seg ? '<div class="hf-toggle" role="group" aria-label="' + esc(f.l) + '" style="display: grid; grid-template-columns: repeat(' + f.seg.length + ', minmax(0, 1fr)); width: 100%; box-sizing: border-box;">' + f.seg.map(function (o) {
        return '<button type="button" aria-pressed="' + (f.v === o) + '" data-act="seg-kelas" data-v="' + esc(o) + '" style="width: auto; height: 40px; font: inherit; font-size: 14px; font-weight: 600; line-height: 20px;">' + esc(o) + '</button>'; }).join('') + '</div>' : f.input ? '<input class="hf-input hf-input-num" type="text" value="' + esc(f.v) + '" aria-label="' + esc(f.l) + '"' + (key ? ' data-in="' + key + '"' : '') + '>'
      : '<span style="min-height: 48px; display: flex; align-items: center; padding: 0 12px; border-radius: 12px; background: var(--surface-sunken); color: var(--ink-muted); font-size: 16px; line-height: 24px;">' + esc(f.v) + '</span>';
    return '<div style="display: flex; flex-direction: column; gap: 8px;"><span class="label" style="' + LBL + '">' + esc(f.l) + '</span>' + inner + (f.hint ? '<span class="caption" style="' + LBL + '">' + esc(f.hint) + '</span>' : '') + '</div>';
  }

  function radios(S, act) {
    return '<div role="radiogroup" aria-label="' + esc(S.optLabel || 'Pilihan') + '" style="display: flex; flex-direction: column; gap: 8px;">' + (S.optLabel ? '<span class="label" style="' + LBL + '">' + esc(S.optLabel) + '</span>' : '') +
      S.opts.map(function (o, i) {
        var on = i === S.optDef;
        return '<button type="button" role="radio" aria-checked="' + on + '" data-act="' + act + '" data-v="' + i + '" style="font: inherit; display: grid; grid-template-columns: 22px minmax(0, 1fr); gap: 12px; align-items: start; padding: 12px 16px; border-radius: 12px; border: 1.5px solid ' + (on ? 'var(--brand)' : 'var(--line)') +
          '; background: ' + (on ? 'var(--brand-soft)' : 'var(--surface-raised)') + '; color: var(--ink); text-align: left; cursor: pointer;"><span style="width: 22px; height: 22px; min-width: 22px; flex: none; aspect-ratio: 1 / 1; margin-top: 1px; border-radius: 999px; border: 2px solid ' +
          (on ? 'var(--brand)' : 'var(--line-strong)') + '; box-sizing: border-box; display: grid; place-items: center;"><span style="width: 10px; height: 10px; border-radius: 999px; background: ' + (on ? 'var(--brand)' : 'transparent') + ';"></span></span>' +
          '<span style="display: flex; flex-direction: column; gap: 4px;"><span style="font-size: 15px; line-height: 22px; font-weight: 600;">' + esc(o.l) + '</span>' + (o.d ? '<span style="' + MUTED + '">' + esc(o.d) + '</span>' : '') + '</span></button>';
      }).join('') + '</div>';
  }

  /* Hasil di chip lain: chip memakai data-act="cat" yang sama dengan baris chip, jadi mengetuknya pindah chip. */
  function lainHtml(L) {
    return L ? '<div class="hf-cari-lain" role="status"><span>' + esc(L.t) + '</span><div class="hf-cari-lain-chips">' + L.chips.map(function (c) { return '<button class="hf-chip" type="button" data-act="cat" data-v="' + esc(c.l) + '">' + esc(c.l) + ' · ' + c.n + '</button>'; }).join('') + '</div></div>' : '';
  }

  function picker(P) {
    return '<label class="hf-search" style="display: flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 12px; border-radius: 12px; background: var(--surface-sunken); color: var(--ink-muted); flex: none;">' + SEARCH +
      '<input type="search" value="' + esc(P.q) + '" placeholder="' + esc(P.ph) + '" aria-label="' + esc(P.ph) + '" data-in="q" style="flex: 1; min-width: 0; border: 0; background: transparent; font: inherit; font-size: 16px; color: var(--ink); line-height: 24px;"></label>' +
      '<div style="display: flex; gap: 8px; flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; flex: none; margin: 0 -16px; padding: 0 16px;">' +
      P.chips.map(function (l) { return '<button class="hf-chip" type="button" aria-pressed="' + (P.cat === l) + '" data-act="cat" data-v="' + esc(l) + '" style="flex: none;">' + esc(l) + '</button>'; }).join('') + '</div>' +
      (P.notice ? '<div role="status" style="font-size: 14px; line-height: 20px; padding: 12px 16px; border-radius: 12px; background: var(--gold-soft); color: var(--ink); display: flex; flex-direction: column; gap: 8px; align-items: flex-start;"><span>' + esc(P.notice.t) + '</span>' + (P.notice.act ? '<button class="hf-btn hf-btn-sm hf-btn-ghost" type="button" data-act="cari-ulang" style="color: var(--brand); padding-left: 0;">' + esc(P.notice.act) + '</button>' : '') + '</div>' : '') +
      '<div style="display: flex; flex-direction: column;">' + P.sections.map(function (sc) { return sc.items.length ? '<span class="label" style="color: var(--ink-muted); padding: 8px 0 4px;">' + esc(sc.t) + '</span>' + sc.items.map(function (k) {
        return root.HF.asetBaris(k, 'pick-kat', k.key || k.id);
      }).join('') : ''; }).join('') + '</div>' + lainHtml(P.lain);
  }

  function lines(ls) {
    return '<div style="display: flex; flex-direction: column; border: 1px solid var(--line); border-radius: 12px; overflow: hidden;">' + ls.map(function (l) {
      return '<div style="display: grid; grid-template-columns: ' + (l.length ? '84px minmax(0, 1fr)' : 'minmax(0, 1fr)') + '; gap: 12px; padding: 12px; border-top: 1px solid var(--line);">' +
        (l.length ? '<span class="label" style="color: var(--ink);">' + esc(l[0]) + '</span><span style="' + MUTED + '">' + esc(l[1]) + '</span>' : '<span style="' + MUTED + '">' + esc(l) + '</span>') + '</div>'; }).join('') + '</div>';
  }

  /** S = model HF.kelola.sheet. */
  function html(S) {
    var body = '<div style="display: flex; flex-direction: column; gap: 4px;"><span class="heading">' + esc(S.title) + '</span>' + (S.desc ? '<span style="' + MUTED + ' white-space: pre-line;">' + esc(S.desc) + '</span>' : '') + '</div>';
    if (S.awal) body += '<a class="hf-ha-awal" href="#/saldo-awal" data-act="awal-buka"><span>' + esc(S.awal) + ' <span class="hf-ha-awal-l">Catat saldo awal</span></span><svg ' + SV + '><path d="m9 18 6-6-6-6"></path></svg></a>';
    if (S.picker) body += picker(S.picker);
    if (S.opts) body += radios(S, S.optLabel ? 'radio' : 'hid-pilih');
    (S.fields2 || []).forEach(function (f) { body += field(f, f.key || (f.input ? 'harga' : null)); }); // Sumber harga dan harganya dulu (alasan terbanyak membuka lembar ini), baru nama dan jenis
    (S.fields || []).forEach(function (f) { body += field(f, f.key || (f.input ? 'nama' : null)); });
    if (S.lines) body += lines(S.lines);
    var foot = '';
    if (S.picker) foot += '<div style="display: flex; flex-direction: column; gap: 8px;"><span class="caption" style="' + LBL + '">' + esc(S.picker.note) + '</span><button class="hf-btn hf-btn-ghost" type="button" data-act="add-manual" style="align-self: flex-start;">' + PLUS + esc(S.picker.link) + '</button></div>';
    if (S.primary) foot += '<button class="hf-btn hf-btn-primary hf-btn-block" type="button" data-act="' + S.primary.act + '"' + (S.primary.danger ? ' style="background: var(--loss); border-color: var(--loss); color: var(--surface);"' : '') + '>' + esc(S.primary.l) + '</button>';
    if (S.secondary) foot += '<button class="hf-btn hf-btn-ghost hf-btn-block" type="button" data-act="' + S.secondary.act + '" style="color: ' + (S.secondary.danger ? 'var(--loss)' : 'var(--brand)') + ';">' + esc(S.secondary.l) + '</button>';
    return '<div class="hf-scrim" data-act="tutup"></div><section class="hf-sheet hf-sheet-flush" role="dialog" aria-label="' + esc(S.title) + '"><span aria-hidden="true" class="hf-sheet-handle" style="margin-bottom: 8px;"></span>' +
      '<div style="flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 0 16px 12px; display: flex; flex-direction: column; gap: 16px;">' + body + '</div>' +
      '<div style="flex: none; padding: 10px 16px calc(var(--safe-bottom) + 12px); display: flex; flex-direction: column; gap: 8px; border-top: 1px solid var(--line); background: var(--surface-raised);">' + foot + '</div></section>';
  }

  root.HF.hargaAsetLembar = html;
})(typeof globalThis !== 'undefined' ? globalThis : this);
