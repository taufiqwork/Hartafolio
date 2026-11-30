/* Lembar Export (board hfExport, dipakai Laporan, Alat › Import / Export, Google Sheet): HTML dari HF.ekspor.vals.
   Aksi bernama "ex-..." (data-act) diteruskan layar pemilik ke HF.ekspor.aksi; "ex-go" memanggil server lewat layar pemilik. */
(function (root) {
  'use strict';
  var esc = function (s) { return root.HF.setupForm.esc(s); };
  var SV = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  var DL = '<svg ' + SV + ' width="18" height="18"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><path d="m7 10 5 5 5-5"></path><path d="M12 15V3"></path></svg>';
  var DOWN = '<svg ' + SV + '><path d="m6 9 6 6 6-6"></path></svg>';
  var OK = '<svg ' + SV + ' width="28" height="28"><path d="M20 6 9 17l-5-5"></path></svg>';
  var WARN = '<svg ' + SV + ' width="28" height="28"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><path d="M12 9v4"></path><path d="M12 17h.01"></path></svg>';
  var OPEN = '<svg ' + SV + ' width="18" height="18"><path d="M15 3h6v6"></path><path d="M10 14 21 3"></path><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path></svg>';
  var SHARE = '<svg ' + SV + ' width="18" height="18"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path><path d="m16 6-4-4-4 4"></path><path d="M12 2v13"></path></svg>';
  var CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" width="20" height="20"><path d="M20 6 9 17l-5-5"></path></svg>';
  var CAUSE = function (t, d) { return '<div style="display: grid; font-size: 14px; line-height: 20px;"><span style="font-weight: 600;">' + t + '</span><span style="color: var(--ink-muted);">' + d + '</span></div>'; };

  /** Isi (tanpa bingkai). head = judul "Export" dan konteks (lembar di Laporan); halaman Import / Export tanpa judul. */
  function body(x, head) {
    var h = '';
    if (x.form) {
      if (head) h += '<div style="display: flex; flex-direction: column; gap: 4px;"><span class="heading">Export</span><span style="font-size: 13px; line-height: 20px; color: var(--ink-muted);">' + esc(x.ctx) + '</span></div>';
      h += '<div class="hf-toggle" role="group" aria-label="Jenis export" style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); width: 100%; box-sizing: border-box; flex: none;">' + x.jenis.map(function (c) { return '<button type="button" aria-pressed="' + c.pressed + '" data-act="ex-jenis" data-v="' + c.k + '" style="width: auto; height: 40px; font: inherit; font-size: 14px; font-weight: 600; line-height: 20px;">' + esc(c.l) + '</button>'; }).join('') + '</div>' +
        '<span style="font-size: 13px; line-height: 20px; color: var(--ink-muted); margin-top: -4px;">' + esc(x.jenisDesc) + '</span>' +
        x.sels.map(function (f) { return '<div style="display: flex; flex-direction: column; gap: 8px;"><span class="label" style="color: var(--ink-muted);">' + esc(f.l) + '</span><button class="hf-select-btn" type="button" aria-haspopup="dialog" aria-expanded="' + f.open + '" data-act="ex-sel" data-v="' + f.k + '" style="min-height: 48px; font-size: 16px;"><span>' + esc(f.v) + '</span>' + DOWN + '</button></div>'; }).join('') +
        '<div role="radiogroup" aria-label="Format" style="display: flex; flex-direction: column; gap: 8px;"><span class="label" style="color: var(--ink-muted);">Format</span>' + x.fmts.map(function (o) {
          return '<button type="button" role="radio" aria-checked="' + o.on + '" data-act="ex-fmt" data-v="' + o.k + '" style="font: inherit; display: grid; grid-template-columns: 22px minmax(0, 1fr); gap: 12px; align-items: start; padding: 12px 16px; border-radius: 12px; border: 1.5px solid ' + (o.on ? 'var(--brand)' : 'var(--line)') + '; background: ' + (o.on ? 'var(--brand-soft)' : 'var(--surface-raised)') + '; color: var(--ink); text-align: left; cursor: pointer;">' +
            '<span style="width: 22px; height: 22px; min-width: 22px; margin-top: 1px; border-radius: 999px; border: 2px solid ' + (o.on ? 'var(--brand)' : 'var(--line-strong)') + '; box-sizing: border-box; display: grid; place-items: center;"><span style="width: 10px; height: 10px; border-radius: 999px; background: ' + (o.on ? 'var(--brand)' : 'transparent') + ';"></span></span>' +
            '<span style="display: flex; flex-direction: column; gap: 4px;"><span style="font-size: 15px; line-height: 22px; font-weight: 600;">' + esc(o.l) + '</span><span style="font-size: 13px; line-height: 20px; color: var(--ink-muted);">' + esc(o.d) + '</span></span></button>';
        }).join('') + '</div><span class="caption" style="color: var(--ink-muted);">' + esc(x.scope) + '</span>';
    }
    if (x.done) h += '<div style="display: flex; flex-direction: column; gap: 12px; align-items: flex-start; padding-top: 4px;"><span style="width: 56px; height: 56px; border-radius: 999px; display: grid; place-items: center; background: var(--brand-soft); color: var(--brand);">' + OK + '</span><span class="title" style="margin: 0;">Export berhasil</span><span style="font-size: 15px; line-height: 24px; color: var(--ink-muted);">' + esc(x.doneDesc) + '</span></div>' +
      '<div style="display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 20px; background: var(--surface-sunken);"><span style="width: 40px; height: 40px; border-radius: 8px; display: grid; place-items: center; background: var(--brand-soft); color: var(--brand); font-size: 11px; font-weight: 600; line-height: 16px;">' + esc(x.ext) + '</span><div style="display: flex; flex-direction: column; gap: 4px; min-width: 0;"><span style="font-size: 15px; font-weight: 600; line-height: 22px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">' + esc(x.file) + '</span><span class="caption" style="color: var(--ink-muted);">' + esc(x.fileMeta) + '</span></div></div>' +
      '<section class="hf-card" style="gap: 8px;" aria-label="Isi file"><span class="heading">Isi file</span>' + x.isi.map(function (r) { return '<div style="display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 12px; align-items: center; font-size: 14px; line-height: 20px; color: var(--ink);"><span>' + esc(r.a) + '</span><span class="hf-badge">' + esc(r.b) + '</span></div>'; }).join('') +
      (x.hasHidden ? '<span class="caption" style="color: var(--ink-muted); padding-top: 4px; border-top: 1px solid var(--line);">' + esc(x.hidden) + '</span>' : '') + '</section>';
    if (x.fail) h += '<div style="display: flex; flex-direction: column; gap: 12px; align-items: flex-start; padding-top: 4px;"><span style="width: 56px; height: 56px; border-radius: 999px; display: grid; place-items: center; background: var(--loss-soft); color: var(--loss);">' + WARN + '</span><span class="title" style="margin: 0;">File belum tersimpan</span><span style="font-size: 15px; line-height: 24px; color: var(--ink-muted);">Data Anda aman dan tidak berubah. Yang gagal hanya menyimpan file ke perangkat.</span></div>' +
      '<section class="hf-card" style="gap: 12px;" aria-label="Penyebab"><span class="heading">Penyebab yang umum</span>' + CAUSE('Penyimpanan perangkat penuh', 'Kosongkan sedikit ruang, lalu coba lagi.') + CAUSE('Unduhan diblokir browser', 'Izinkan unduhan untuk Hartafolio di pengaturan browser.') + CAUSE('Koneksi terputus', 'Data diambil dari Google Sheet Anda. Sambungkan internet, lalu coba lagi.') + '</section>';
    return h;
  }
  function foot(x) {
    var h = '';
    if (x.form) h += (x.idle ? '<button class="hf-btn hf-btn-primary hf-btn-block" type="button" data-act="ex-go">' + DL + '<span>' + esc(x.cta) + '</span></button>' : '') +
      (x.busy ? '<div class="hf-progress" style="height: 4px; border-radius: 999px; background: var(--surface-sunken); overflow: hidden;" role="progressbar" aria-label="Membuat file" aria-valuenow="60" aria-valuemin="0" aria-valuemax="100"><span style="display: block; width: 60%; height: 100%; background: var(--brand);"></span></div><button class="hf-btn hf-btn-primary hf-btn-block" type="button" disabled="">Membuat file…</button>' : '') +
      '<span style="font-size: 12px; line-height: 18px; color: var(--ink-muted); text-align: center;">' + esc(x.footNote) + '</span>';
    if (x.done) h += '<button class="hf-btn hf-btn-primary hf-btn-block" type="button" data-act="ex-open">' + OPEN + '<span>Buka file</span></button><button class="hf-btn hf-btn-block" type="button" data-act="ex-share">' + SHARE + '<span>Bagikan</span></button><button class="hf-btn hf-btn-ghost hf-btn-block" type="button" data-act="ex-finish">Selesai</button>';
    if (x.fail) h += '<button class="hf-btn hf-btn-primary hf-btn-block" type="button" data-act="ex-retry">Coba lagi</button><button class="hf-btn hf-btn-ghost hf-btn-block" type="button" data-act="ex-finish">Batal</button>';
    return h;
  }
  function picker(x) {
    if (!x.pkOn) return '';
    return '<div class="hf-scrim" data-act="ex-pkclose" style="z-index: 22;"></div><div class="hf-sheet" role="dialog" aria-label="' + esc(x.pkTitle) + '" style="z-index: 23; gap: 4px; padding-left: 8px; padding-right: 8px;"><span class="hf-sheet-handle" style="margin-bottom: 8px;" aria-hidden="true"></span><span class="heading" style="padding: 0 8px 6px;">' + esc(x.pkTitle) + '</span>' +
      x.pkOpts.map(function (o) { return '<button type="button" role="option" aria-selected="' + o.sel + '" data-act="ex-opt" data-v="' + esc(o.l) + '" style="font: inherit; display: grid; grid-template-columns: minmax(0, 1fr) 20px; gap: 12px; align-items: center; min-height: 48px; padding: 4px 12px; border: 0; border-radius: 12px; background: ' + (o.sel ? 'var(--brand-soft)' : 'transparent') + '; color: var(--ink); text-align: left; cursor: pointer;"><span style="display: flex; flex-direction: column;"><span style="font-size: 15px; line-height: 22px; font-weight: 600;">' + esc(o.l) + '</span>' + (o.sub ? '<span class="caption" style="color: var(--ink-muted);">' + esc(o.sub) + '</span>' : '') + '</span><span style="color: var(--brand); display: grid; visibility: ' + (o.sel ? 'visible' : 'hidden') + ';">' + CHECK + '</span></button>'; }).join('') + '</div>';
  }
  /** Lembar lengkap (Laporan, Google Sheet): scrim, bingkai lembar, isi, footer, lalu pemilih periode/anggota. */
  function html(x) {
    return '<div class="hf-scrim" data-act="ex-close"></div><section class="hf-sheet hf-sheet-flush" role="dialog" aria-label="Export"><span aria-hidden="true" class="hf-sheet-handle" style="margin-bottom: 8px;"></span>' +
      '<div style="flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 0 16px 12px; display: flex; flex-direction: column; gap: 16px;">' + body(x, true) +
      '</div><div style="flex: none; padding: 10px 16px calc(var(--safe-bottom) + 12px); display: flex; flex-direction: column; gap: 8px; border-top: 1px solid var(--line); background: var(--surface-raised);">' + foot(x) + '</div></section>' + picker(x);
  }
  root.HF = root.HF || {};
  root.HF.eksporLembar = { html: html, body: body, foot: foot, picker: picker };
})(typeof globalThis !== 'undefined' ? globalThis : this);
