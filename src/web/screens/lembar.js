/* Lembar bawah umum untuk pengaturan (board 16-Nishob-2a/2b, 09-Lainnya-2a/2c): judul, kolom angka atau baca-saja, pilihan radio, kotak keterangan, tombol.
   Hanya menghasilkan HTML; state (isian, pilihan) dipegang layar yang memakainya. Aksi: l-close, l-primary, l-secondary, l-opt (data-i); isian data-in. */
(function (root) {
  'use strict';
  var esc = root.HF.setupForm.esc;
  function field(f, v) {
    var lab = '<span class="label" style="color: var(--ink-muted);">' + esc(f.l) + '</span>';
    var inner = f.ro ? '<span style="min-height: 48px; display: flex; align-items: center; padding: 0 12px; border-radius: 12px; background: var(--surface-sunken); color: var(--ink-muted); font-size: 16px; line-height: 24px;">' + esc(f.v) + '</span>'
      : '<input class="hf-input hf-input-num" type="text" inputmode="decimal" data-in="' + f.key + '" value="' + esc(v) + '" aria-label="' + esc(f.l) + '"' + (f.bad ? ' aria-invalid="true"' : '') + '>';
    return '<div style="display: flex; flex-direction: column; gap: 8px;">' + lab + inner + (f.hint ? '<span class="caption" style="color: var(--ink-muted);">' + esc(f.hint) + '</span>' : '') + '</div>';
  }
  function opts(d, cur) {
    return '<div role="radiogroup" aria-label="' + esc(d.optLabel) + '" style="display: flex; flex-direction: column; gap: 8px;"><span class="label" style="color: var(--ink-muted);">' + esc(d.optLabel) + '</span>' + d.opts.map(function (l, i) {
      var on = i === cur;
      return '<button type="button" role="radio" aria-checked="' + on + '" data-act="l-opt" data-i="' + i + '" style="font: inherit; display: grid; grid-template-columns: 22px minmax(0, 1fr); gap: 12px; align-items: start; padding: 12px 16px; border-radius: 12px; border: 1.5px solid ' + (on ? 'var(--brand)' : 'var(--line)') + '; background: ' + (on ? 'var(--brand-soft)' : 'var(--surface-raised)') + '; color: var(--ink); text-align: left; cursor: pointer;">' +
        '<span style="width: 22px; height: 22px; min-width: 22px; flex: none; aspect-ratio: 1 / 1; margin-top: 1px; border-radius: 999px; border: 2px solid ' + (on ? 'var(--brand)' : 'var(--line-strong)') + '; box-sizing: border-box; display: grid; place-items: center;"><span style="width: 10px; height: 10px; border-radius: 999px; background: ' + (on ? 'var(--brand)' : 'transparent') + ';"></span></span>' +
        '<span style="display: flex; flex-direction: column; gap: 4px;"><span style="font-size: 15px; line-height: 22px; font-weight: 600;">' + esc(l) + '</span></span></button>';
    }).join('') + '</div>';
  }
  var PWA = '<svg viewBox="0 0 342 132" width="100%" role="img" aria-label="Letak ikon Bagikan di Safari iPhone dan menu titik tiga di Chrome Android" style="display: block;"><g style="font-family: \'Plus Jakarta Sans\', system-ui, sans-serif; font-size: 11px;"><text x="8" y="16" style="fill: var(--ink); font-weight: 600;">Safari (iPhone)</text><text x="8" y="30" style="fill: var(--ink-muted);">bilah bawah</text><rect x="8" y="48" width="154" height="44" rx="14" style="fill: var(--surface-sunken);"/><g style="fill: none; stroke: var(--ink-muted); stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round;"><path d="M27 64l-6 6 6 6"/><path d="M50 64l6 6-6 6"/><path d="M93 76v-14M88 66l5-5 5 5M88 70h-3v10h16V70h-3"/><path d="M121 62h10a2 2 0 0 1 2 2v12H123a2 2 0 0 1-2-2z"/><rect x="141" y="62" width="10" height="12" rx="2"/></g><circle cx="93" cy="70" r="17" style="fill: none; stroke: var(--brand); stroke-width: 2;"/><path d="M93 76v-14M88 66l5-5 5 5M88 70h-3v10h16V70h-3" style="fill: none; stroke: var(--brand); stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round;"/><text x="93" y="112" text-anchor="middle" style="fill: var(--brand); font-weight: 600;">Bagikan</text><text x="180" y="16" style="fill: var(--ink); font-weight: 600;">Chrome (Android)</text><text x="180" y="30" style="fill: var(--ink-muted);">pojok kanan atas</text><rect x="180" y="48" width="154" height="44" rx="14" style="fill: var(--surface-sunken);"/><rect x="188" y="56" width="98" height="28" rx="14" style="fill: var(--surface-raised);"/><text x="200" y="74" style="fill: var(--ink-muted);">hartafolio.app</text><circle cx="312" cy="70" r="17" style="fill: none; stroke: var(--brand); stroke-width: 2;"/><g style="fill: var(--brand);"><circle cx="312" cy="62" r="2.2"/><circle cx="312" cy="70" r="2.2"/><circle cx="312" cy="78" r="2.2"/></g><text x="312" y="112" text-anchor="middle" style="fill: var(--brand); font-weight: 600;">Menu</text></g></svg>';
  function lines(ls) {
    return '<div style="display: flex; flex-direction: column; border: 1px solid var(--line); border-radius: 12px; overflow: hidden;">' + ls.map(function (l) {
      var h = Array.isArray(l);
      return '<div style="display: grid; grid-template-columns: ' + (h ? '84px minmax(0, 1fr)' : 'minmax(0, 1fr)') + '; gap: 12px; padding: 12px; border-top: 1px solid var(--line);">' + (h ? '<span class="label" style="color: var(--ink);">' + esc(l[0]) + '</span>' : '') +
        '<span style="font-size: 13px; line-height: 20px; color: var(--ink-muted);">' + esc(h ? l[1] : l) + '</span></div>';
    }).join('') + '</div>';
  }
  /** d = definisi dari HF.pengaturan; st = { v: { kunci: isi }, opt: indeks }. */
  function html(d, st) {
    st = st || {};
    return '<div class="hf-scrim" data-act="l-close"></div><section class="hf-sheet hf-sheet-flush" role="dialog" aria-label="' + esc(d.title) + '"><span aria-hidden="true" class="hf-sheet-handle" style="margin-bottom: 8px;"></span>' +
      '<div style="flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 0 16px 12px; display: flex; flex-direction: column; gap: 16px;">' +
      '<div style="display: flex; flex-direction: column; gap: 4px;"><span class="heading">' + esc(d.title) + '</span>' + (d.desc ? '<span style="font-size: 13px; line-height: 20px; color: var(--ink-muted);">' + esc(d.desc) + '</span>' : '') + '</div>' +
      (d.fields || []).map(function (f) { return field(f, st.v ? st.v[f.key] : f.v); }).join('') + (d.opts ? opts(d, st.opt == null ? d.opt : st.opt) : '') + (d.id === 'pwa' ? PWA : '') + (d.lines ? lines(d.lines) : '') + '</div>' +
      '<div style="flex: none; padding: 10px 16px calc(var(--safe-bottom) + 12px); display: flex; flex-direction: column; gap: 8px; border-top: 1px solid var(--line); background: var(--surface-raised);">' +
      '<button class="hf-btn hf-btn-primary hf-btn-block" type="button" data-act="l-primary"' + (st.off ? ' disabled' : '') + '>' + esc(d.primary) + '</button>' +
      (d.secondary ? '<button class="hf-btn hf-btn-ghost hf-btn-block" type="button" data-act="l-secondary" style="color: var(--brand);">' + esc(d.secondary) + '</button>' : '') + '</div></section>';
  }

  root.HF = root.HF || {};
  root.HF.lembar = { html: html };
})(typeof globalThis !== 'undefined' ? globalThis : this);
