/* Lembar rincian satu aset di tab Aset (board 03.d dan 03.e): nilai, jumlah, dan harga sekarang, lalu satu kartu per anggota yang memilikinya
   (cincin = bagiannya dari aset itu, lokasi di dalam kartu), dan pintu ke lembar aset itu di Harga aset. Saat daftar disaring, pilihan bagian di atasnya ("Milik Azlan | Semua anggota") menentukan isinya. Dolar di atas Rupiah hanya di lembar ini.
   Modelnya dari HF.aset (rincian); berkas ini hanya HTML, kliknya ditangani aset.js lewat data-act. */
(function (root) {
  'use strict';
  var esc = root.HF.setupForm.esc;
  function svg(isi, n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" width="' + n + '" height="' + n + '">' + isi + '</svg>'; }
  var TAG = svg('<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"></path><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"></circle>', 18);
  var PIN = svg('<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"></path><circle cx="12" cy="10" r="3"></circle>', 12);
  var KET = '<span style="font-size: 14px; line-height: 20px; color: var(--ink-muted);">', KET2 = KET.replace('style="', 'style="display: flex; flex-direction: column; '), KANAN = '<span style="display: flex; flex-direction: column; align-items: flex-end;">';

  function kartu(o, i) {
    return '<div class="hf-milik" style="--i: ' + i + '; --mc: var(--chart-' + o.w + ');"><span class="hf-milik-av"><svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true"><circle cx="24" cy="24" r="21" pathLength="100" class="hf-milik-rel"></circle><circle cx="24" cy="24" r="21" pathLength="100" class="hf-milik-isi" style="stroke-dasharray: ' + o.d + ' 100;"></circle></svg><span aria-hidden="true">' + esc(o.in) + '</span></span>' +
      '<span class="hf-milik-t"><span class="hf-milik-n">' + esc(o.n) + '</span><span class="hf-milik-s">' + esc(o.s) + '</span></span><span class="hf-milik-v"><span class="hf-milik-u">' + esc(o.u) + '</span><span class="hf-milik-rp">' + esc(o.v) + '</span></span>' +
      '<span class="hf-milik-lok">' + o.lok.map(function (k) { return '<span class="hf-milik-l">' + PIN + esc(k.l) + (k.q ? '<span class="hf-milik-lq">' + esc(k.q) + '</span>' : '') + '</span>'; }).join('') + '</span></div>';
  }

  function bagian(r) {
    return r.bagian ? '<div class="hf-toggle hf-bagian' + (r.panjang ? ' is-panjang' : '') + '" role="group" aria-label="Bagian yang ditampilkan">' + r.bagian.map(function (b) {
      return '<button type="button" aria-pressed="' + b.pressed + '" data-act="bagian" data-v="' + b.v + '"><span>' + esc(b.l) + '</span></button>'; }).join('') + '</div>' : '';
  }

  /** r = HF.aset.view(...).rincian. */
  function html(r) {
    var harga = r.perlu ? '<span class="hf-badge hf-badge-loss">Perlu diisi</span>' : '<span style="font-size: 14px; line-height: 20px; font-weight: 600; font-variant-numeric: tabular-nums;">' + esc(r.p) + '<span style="font-size: 12px; font-weight: 500; color: var(--ink-muted);">' + esc(r.per) + '</span></span>';
    return '<div class="hf-scrim" data-act="close"></div><section class="hf-sheet hf-sheet-flush" role="dialog" aria-label="Rincian ' + esc(r.t) + '"><span aria-hidden="true" class="hf-sheet-handle" style="margin-bottom: 8px;"></span>' +
      '<div style="flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 0 16px 16px; display: flex; flex-direction: column; gap: 16px;">' +
      '<div style="display: flex; flex-direction: column; gap: 4px;"><span class="heading">' + esc(r.t) + '</span><span style="font-size: 13px; line-height: 20px; color: var(--ink-muted);">' + esc(r.s) + '</span></div>' + bagian(r) +
      '<div style="display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 12px 16px; padding: 12px 16px; border-radius: 12px; background: var(--surface-sunken);">' +
      KET2 + 'Nilai' + (r.dari ? '<span class="caption">' + esc(r.dari) + '</span>' : '') + '</span>' + KANAN + '<span class="caption" style="color: var(--ink-muted);">' + esc(r.u) + '</span><span style="font-size: 16px; line-height: 24px; font-weight: 600; font-variant-numeric: tabular-nums;">' + esc(r.v) + '</span></span>' +
      KET + 'Jumlah</span><span style="font-size: 14px; line-height: 20px; font-weight: 600; text-align: right;">' + esc(r.q) + '</span>' +
      KET + 'Harga sekarang</span>' + KANAN + harga + '<span class="hf-delta ' + (r.k > 0 ? 'hf-delta-up' : r.k < 0 ? 'hf-delta-down' : 'hf-delta-flat') + '">' + esc(r.ket) + '</span></span></div>' +
      '<div style="display: flex; flex-direction: column; gap: 8px;"><span class="label" style="color: var(--ink-muted);">' + esc(r.judul) + '</span>' + r.milik.map(kartu).join('') + '</div></div>' +
      '<div style="flex: none; padding: 10px 16px calc(var(--safe-bottom) + 12px); display: flex; flex-direction: column; gap: 8px; border-top: 1px solid var(--line); background: var(--surface-raised);"><a class="hf-btn hf-btn-outline hf-btn-block" href="#/harga" data-act="atur" data-v="' + esc(r.id) + '">' + TAG + (r.perlu ? 'Isi' : 'Atur') + (r.perlu ? ' harga' : '') + ' di Harga aset</a></div></section>';
  }

  root.HF.asetRincian = { html: html, TAG: TAG };
})(typeof globalThis !== 'undefined' ? globalThis : this);
