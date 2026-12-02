/* Alat › Import / Export (board 10-Import*): tahap Pilih file, Periksa, Selesai, tab Export (lembar export satu sumber, tampil penuh).
   Nilai tampilan dari M.vals(ui) (HF.imporDemo.vals atau HF.impor.view); berkas ini hanya HTML dan interaksi. */
(function (root) {
  'use strict';
  var tok = 0; // tanda pemilik #app (HF.listen.own): timer dan jawaban server tidak menggambar bila layar sudah berganti
  var esc = root.HF.setupForm.esc, svg = root.HF.setupForm.svg;
  var SV = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  var BACK20 = '<svg ' + SV + ' width="20" height="20"><path d="m15 18-6-6 6-6"></path></svg>', BACK16 = '<svg ' + SV + ' width="16" height="16"><path d="m15 18-6-6 6-6"></path></svg>';
  var DLI = '<svg ' + SV + ' width="18" height="18"><path d="M12 15V3"></path><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><path d="m7 10 5 5 5-5"></path></svg>';
  var UP = '<svg ' + SV + ' width="18" height="18"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><path d="m17 8-5-5-5 5"></path><path d="M12 3v12"></path></svg>';
  var FILE = '<svg ' + SV + ' width="22" height="22"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"></path><path d="M14 2v4a2 2 0 0 0 2 2h4"></path><path d="M8 13h2"></path><path d="M14 13h2"></path><path d="M8 17h2"></path><path d="M14 17h2"></path></svg>';
  var CK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" width="20" height="20"><path d="M20 6 9 17l-5-5"></path></svg>';
  var CK32 = '<svg ' + SV + ' width="32" height="32"><path d="M20 6 9 17l-5-5"></path></svg>', UNDO32 = '<svg ' + SV + ' width="32" height="32"><path d="M9 14 4 9l5-5"></path><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"></path></svg>';
  var M, ui, elRef = null, toastT = null;
  var num = function (n) { return '<span style="width: 28px; height: 28px; border-radius: 999px; display: grid; place-items: center; background: var(--brand-soft); color: var(--brand); font-size: 13px; font-weight: 600; line-height: 20px;">' + n + '</span>'; };

  function rowsCard(v) {
    return '<section class="hf-card" style="gap: 0; padding: 4px 16px;" aria-label="' + (v.stage === 3 ? 'Yang tersimpan' : 'Isi file') + '">' + v.rows.map(function (r) {
      return '<div class="hf-detail" style="grid-template-columns: 40px minmax(0, 1fr) auto;"><span style="width: 40px; height: 40px; border-radius: 12px; display: grid; place-items: center; background: var(--brand-soft); color: var(--brand);">' + svg(r.icon, 20) + '</span>' +
        '<div class="hf-detail-main"><span class="hf-detail-name">' + esc(r.n) + '</span><span class="hf-detail-meta" style="white-space: normal;">' + esc(r.d) + '</span></div><span class="' + r.cls + '">' + esc(r.badge) + '</span></div>';
    }).join('') + '</section>';
  }

  function html() {
    var v = M.vals(ui), imp = v.tab === 'imp', s1 = v.stage === 1, h = '<div class="hf-head">';
    M.last = v;
    if (v.gagal) return gagalHtml(v.gagal);
    if (v.rinci) return rinciHtml(v.rinci);
    if (v.gagalSimpan) return gagalSimpanHtml(v.gagalSimpan);
    var X = root.HF.ekspor.vals(v.exX, ui.ex || v.exE);
    if (!s1) h += '<div style="display: flex; flex-direction: column; gap: 8px;"><div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px;" aria-hidden="true">' + [1, 2, 3].map(function (i) { return '<span style="height: 4px; border-radius: 999px; background: ' + (i <= v.stage ? 'var(--brand)' : 'var(--surface-sunken)') + ';"></span>'; }).join('') + '</div>' +
      '<div style="display: flex; justify-content: space-between; align-items: center;"><span style="font-size: 13px; line-height: 20px; font-weight: 500; color: var(--ink-muted);">Import · ' + esc(v.label) + '</span>' + (v.stage < 3 ? '<a class="hf-tap" href="#/impor" data-act="kembali" style="display: inline-flex; align-items: center; gap: 2px; font-size: 13px; line-height: 20px; font-weight: 600; text-decoration: none; min-height: 32px;">' + BACK16 + 'Kembali</a>' : '') + '</div></div>';
    else h += '<a href="#/alat" data-back style="align-self: flex-start; display: inline-flex; align-items: center; gap: 4px; min-height: 44px; margin-top: -4px; font-size: 15px; font-weight: 600; text-decoration: none; line-height: 22px;">' + BACK20 + 'Alat</a><h1 class="title" style="margin: -8px 0 0;">Import / Export</h1>' +
      '<div class="hf-toggle" role="group" aria-label="Arah" style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); width: 100%; box-sizing: border-box;"><button type="button" aria-pressed="' + imp + '" data-act="tab" data-v="imp" style="width: auto; height: 40px; font: inherit; font-size: 14px; font-weight: 600; line-height: 20px;">Import</button><button type="button" aria-pressed="' + !imp + '" data-act="tab" data-v="exp" style="width: auto; height: 40px; font: inherit; font-size: 14px; font-weight: 600; line-height: 20px;">Export</button></div>';
    h += '</div><main class="hf-scroll" style="flex: 1; min-height: 0; overflow-y: auto; padding: 16px 16px 16px; display: flex; flex-direction: column; gap: 20px;">';
    if (s1 && imp) {
      h += '<p style="margin: 0; font-size: 15px; line-height: 24px; color: var(--ink-muted);">Pindahkan catatan lama sekaligus lewat template Hartafolio. Yang sudah ada tidak dicatat dua kali.</p>';
      if (!v.file) h += '<section class="hf-card" style="gap: 16px; padding: 16px;" aria-label="Import dengan template"><div style="display: grid; grid-template-columns: 28px minmax(0, 1fr); gap: 12px; align-items: start;">' + num(1) + '<div style="display: flex; flex-direction: column; gap: 8px;"><div style="display: flex; flex-direction: column; gap: 4px;"><span style="font-size: 15px; line-height: 22px; font-weight: 600;">Unduh template</span><span class="caption" style="color: var(--ink-muted);">Anggota, lokasi, dan aset Anda sudah jadi pilihan.</span></div><button class="hf-btn hf-btn-block" type="button" data-act="tpl">' + DLI + 'Template tabel Hartafolio</button></div></div>' +
        '<div style="height: 1px; background: var(--line); margin-left: 40px;"></div><div style="display: grid; grid-template-columns: 28px minmax(0, 1fr); gap: 12px; align-items: start;">' + num(2) + '<div style="display: flex; flex-direction: column; gap: 8px;"><div style="display: flex; flex-direction: column; gap: 4px;"><span style="font-size: 15px; line-height: 22px; font-weight: 600;">Isi, lalu unggah</span><span class="caption" style="color: var(--ink-muted);">Cukup sheet Transaksi, simpan sebagai .xlsx.</span></div><button class="hf-btn hf-btn-primary hf-btn-block" type="button" data-act="pilih">' + UP + '<span>Pilih file template</span></button></div></div></section>';
      else {
        h += '<section class="hf-card" style="gap: 12px;" aria-label="File terpilih"><div style="display: grid; grid-template-columns: 44px minmax(0, 1fr) auto; gap: 12px; align-items: center;"><span style="width: 44px; height: 44px; border-radius: 12px; display: grid; place-items: center; background: var(--brand-soft); color: var(--brand);">' + FILE + '</span>' +
          '<span style="display: flex; flex-direction: column; gap: 4px; min-width: 0;"><span style="font-size: 15px; line-height: 22px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">' + esc(v.fileName) + '</span><span class="caption" style="color: var(--ink-muted);">' + esc(v.fileMeta) + '</span></span><button class="hf-btn hf-btn-ghost" type="button" data-act="ganti">Ganti</button></div></section>';
        if (v.reading) h += '<section class="hf-card" style="gap: 12px;" aria-label="Membaca file"><span class="heading">Membaca file…</span><div class="hf-progress" style="height: 6px; border-radius: 999px; background: var(--surface-sunken); overflow: hidden;" role="progressbar" aria-label="Membaca file" aria-valuenow="40" aria-valuemin="0" aria-valuemax="100"><span style="display: block; width: 40%; height: 100%; background: var(--brand);"></span></div><span style="font-size: 13px; line-height: 20px; color: var(--ink-muted);">Mengenali sheet Transaksi, Aset, dan Nilai bulanan. Belum ada yang disimpan.</span></section>';
        else h += rowsCard(v);
      }
    }
    if (v.stage === 2 && imp) {
      var segs = v.legend.filter(function (g) { return g.n > 0; });
      h += '<h1 class="title" style="margin: 0;">' + esc(v.titel || 'Periksa sebelum disimpan') + '</h1><div style="display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 20px; background: var(--surface-sunken);"><span style="width: 40px; height: 40px; border-radius: 8px; display: grid; place-items: center; background: var(--brand-soft); color: var(--brand); font-size: 11px; font-weight: 600; line-height: 16px;">XLSX</span><div style="display: flex; flex-direction: column; gap: 4px; min-width: 0;"><span style="font-size: 15px; font-weight: 600; line-height: 22px;">' + esc(v.fileName) + '</span><span class="caption" style="color: var(--ink-muted);">Template dikenali · ' + v.nBaris + ' baris</span></div></div>' +
        '<section class="hf-card" style="gap: 12px;" aria-label="Hasil pemeriksaan"><div style="display: flex; justify-content: space-between; align-items: baseline;"><span class="heading">Hasil pemeriksaan</span><span class="caption" style="color: var(--ink-muted);">' + v.nBaris + ' baris</span></div>' +
        '<div style="display: flex; gap: 2px; height: 8px; border-radius: 999px; overflow: hidden;" role="img" aria-label="' + v.legend[0].n + ' siap disimpan, ' + v.legend[1].n + ' perlu dilengkapi, ' + v.legend[2].n + ' dilewati">' + segs.map(function (g) { return '<span style="flex: ' + g.n + ' 1 0; background: ' + g.c + ';"></span>'; }).join('') + '</div>' +
        '<div style="display: flex; flex-direction: column; gap: 8px;">' + v.legend.map(function (g) { return '<div style="display: grid; grid-template-columns: 10px minmax(0, 1fr) auto; gap: 12px; align-items: center;"><span style="width: 10px; height: 10px; border-radius: 999px; background: ' + g.c + ';"></span><span style="font-size: 14px; line-height: 20px; color: ' + g.fg + ';">' + esc(g.l) + '</span><span style="font-size: 14px; line-height: 20px; font-weight: 600; font-variant-numeric: tabular-nums; color: ' + g.fg + ';">' + g.n + '</span></div>'; }).join('') + '</div></section>';
      var P = v.perlu;
      var item = function (n, right, left) { return '<div style="display: grid; grid-template-columns: ' + (left ? '20px ' : '') + 'minmax(0, 1fr) auto; gap: 12px; align-items: center;">' + (left || '') + '<span style="display: flex; flex-direction: column; min-width: 0;"><span style="font-size: 15px; font-weight: 600; line-height: 22px;">' + esc(n.n) + '</span><span class="caption" style="color: var(--ink-muted); white-space: normal;">' + esc(n.d) + '</span></span>' + right + '</div>'; };
      var ubahBtn = function (n) { return '<button class="hf-btn hf-btn-sm hf-btn-ghost" type="button" data-act="' + n.act + '" data-v="' + esc(n.v) + '">Ubah</button>'; };
      var CK12 = '<span style="width: 20px; height: 20px; border-radius: 999px; display: grid; place-items: center; background: var(--brand); color: var(--on-brand);"><svg ' + SV + ' width="12" height="12"><path d="M20 6 9 17l-5-5"></path></svg></span>';
      if (P.n) h += '<section class="hf-card" style="gap: 12px; background: var(--gold-soft); border-color: transparent;" aria-label="' + esc(P.head) + '"><div style="display: flex; flex-direction: column; gap: 4px;"><span class="heading">' + esc(P.head) + '</span><span style="font-size: 13px; line-height: 20px; color: var(--ink-muted);">' + esc(P.sub) + '</span></div>' +
        (P.sudah.length ? P.sudah.map(function (n) { return item(n, ubahBtn(n), CK12); }).join('') + '<div style="height: 1px; background: var(--line);"></div>' : '') +
        '<div style="display: flex; flex-direction: column; gap: 8px;">' + P.items.map(function (n) { return item(n, '<button class="hf-btn hf-btn-sm hf-btn-gold" type="button" data-act="' + n.act + '" data-v="' + esc(n.v) + '">' + esc(n.btn) + '</button>'); }).join('') + '</div></section>';
      if (P.done.length) h += '<section class="hf-card" style="gap: 12px;" aria-label="Sudah dilengkapi"><span class="heading">Sudah dilengkapi</span>' + P.done.map(function (n) { return item(n, n.act ? ubahBtn(n) : '<span style="color: var(--brand); display: grid;">' + CK + '</span>'); }).join('') +
        (P.done.some(function (n) { return !n.act; }) ? '<button class="hf-btn hf-btn-ghost" type="button" data-act="lengkapi" data-v="0" style="justify-self: start;">Ubah</button>' : '') + '</section>';
      if (v.lew && v.lew.mode !== 'kosong' && v.lew.mode !== 'baris') h += lewatCards(v);
      else if (v.legend[2].n > 0 || v.errs.length) h += '<section class="hf-card" style="gap: 12px;" aria-label="Dilewati"><div style="display: flex; flex-direction: column; gap: 4px;"><span class="heading">Dilewati · ' + v.legend[2].n + ' baris</span><span style="font-size: 13px; line-height: 20px; color: var(--ink-muted);">Tidak ikut disimpan. Perbaiki di template, lalu import lagi dari menu Alat. Data tidak akan dobel.</span></div>' +
        v.errs.map(function (e) { return '<div style="display: grid; grid-template-columns: 56px minmax(0, 1fr); gap: 12px; padding: 8px 12px; border-radius: 8px; background: var(--surface-sunken); font-size: 13px; line-height: 20px;"><span style="font-weight: 700;">' + esc(e.r) + '</span><span>' + esc(e.t) + '</span></div>'; }).join('') + '</section>';
      if (v.recog.n) h += '<section class="hf-card" style="gap: 8px;" aria-label="Dikenali otomatis"><div style="display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 12px; align-items: center;"><span class="heading">Dikenali otomatis · ' + v.recog.n + ' aset</span><span style="color: var(--brand); display: grid;">' + CK + '</span></div><span style="font-size: 13px; line-height: 20px; color: var(--ink-muted);">' + esc(v.recog.t) + '</span></section>';
    }
    if (v.stage === 3 && imp) {
      h += '<div style="display: flex; flex-direction: column; gap: 12px; align-items: flex-start; padding-top: 8px;"><span style="width: 64px; height: 64px; border-radius: 999px; display: grid; place-items: center; background: ' + (v.undone ? 'var(--surface-sunken)' : 'var(--brand-soft)') + '; color: ' + (v.undone ? 'var(--ink-muted)' : 'var(--brand)') + ';">' + (v.undone ? UNDO32 : CK32) + '</span>' +
        '<h1 class="title" style="margin: 0;">' + (v.undone ? 'Import diurungkan' : 'Import selesai') + '</h1><p style="margin: 0; font-size: 15px; line-height: 24px; color: var(--ink-muted);">' + esc(v.s3Desc) + '</p></div>' + (v.undone ? '' : rowsCard(v)) +
        '<span style="font-size: 13px; line-height: 20px; color: var(--ink-muted);">' + esc(v.doneNote) + '</span>';
    }
    if (!imp) h += eksporBody(X);
    h += '</main>';
    var foot = !(s1 && imp && !v.file); // board: isS1 = tahap 1 dan tab Import
    if (foot) {
      h += '<footer style="position: relative; padding: 12px 16px calc(var(--safe-bottom) + 12px); display: flex; flex-direction: column; gap: 8px; background: var(--surface); border-top: 1px solid var(--line);">';
      if (!imp) h += eksporFoot(X);
      if (s1 && imp && v.file && !v.reading) h += '<a class="hf-btn hf-btn-primary hf-btn-block" href="#/impor" data-act="periksa">Periksa ' + v.nBaris + ' baris</a>';
      if (s1 && imp && v.reading) h += '<button class="hf-btn hf-btn-primary hf-btn-block" type="button" disabled="">Membaca file…</button>';
      if (v.stage === 2 && imp) {
        if (v.perlu.n) h += '<button class="hf-btn hf-btn-primary hf-btn-block" type="button" disabled="">' + esc(v.perlu.tombol) + '</button>' + (v.perlu.lewatiSemua ? '<button class="hf-btn hf-btn-ghost hf-btn-block" type="button" data-act="lewati-semua">Lewati semua yang belum lengkap</button>' : '');
        else if (!v.legend[0].n && v.lew && v.lew.n) h += '<button class="hf-btn hf-btn-primary hf-btn-block" type="button" data-act="pilih">Pilih file yang sudah diperbaiki</button>' + csvBtn('csv-lewat', 'Unduh baris dilewati (CSV)'); // tidak ada yang siap (board 4n)
        else if (!v.legend[0].n) h += '<button class="hf-btn hf-btn-primary hf-btn-block" type="button" disabled="">' + esc(v.saveLabel) + '</button>';
        else if (!v.saving) h += '<a class="hf-btn hf-btn-primary hf-btn-block" href="#/impor" data-act="simpan">' + esc(v.saveLabel) + '</a>' + (v.lew && (v.lew.mode === 'ringkas' || v.lew.mode === 'sama') ? csvBtn('csv-lewat', 'Unduh baris dilewati (CSV)') : '') + (v.lew && v.lew.mode === 'ganda' ? '<button class="hf-btn hf-btn-ghost hf-btn-block" type="button" data-act="batal">Batal, jangan simpan apa pun</button>' : '');
        else h += '<div class="hf-progress" style="height: 4px; border-radius: 999px; background: var(--surface-sunken); overflow: hidden;" role="progressbar" aria-label="Menyimpan" aria-valuenow="70" aria-valuemin="0" aria-valuemax="100"><span style="display: block; width: 70%; height: 100%; background: var(--brand);"></span></div><button class="hf-btn hf-btn-primary hf-btn-block" type="button" disabled="">' + esc(v.savingLabel) + '</button>';
        if (v.legend[0].n || v.perlu.n || !(v.lew && v.lew.n)) h += '<span style="font-size: 12px; line-height: 18px; color: var(--ink-muted); text-align: center;">' + (v.saving ? 'Jangan tutup halaman ini sampai selesai' : 'Belum ada yang tersimpan sampai Anda menekan Simpan') + '</span>';
      }
      if (v.stage === 3 && imp) {
        if (!v.undone) h += '<a class="hf-btn hf-btn-primary hf-btn-block" href="#/alat">Selesai</a><a class="hf-btn hf-btn-ghost hf-btn-block" href="#/impor" data-act="urung">Urungkan import ini</a>';
        else h += '<a class="hf-btn hf-btn-primary hf-btn-block" href="#/impor" data-act="ulang">Pilih file lagi</a>';
        h += '<span style="font-size: 12px; line-height: 18px; color: var(--ink-muted); text-align: center;">' + (v.undone ? 'Perbaiki file bila perlu, lalu import lagi' : 'Bisa diurungkan selama 7 hari dari halaman ini') + '</span>';
      }
      if (v.toast && imp) h += '<div class="hf-toast" role="status" style="--toast-bottom: calc(100% + 17px);">' + esc(v.toast) + '</div>';
      h += '</footer>';
    } else if (v.toast && imp) h += '<div class="hf-toast" role="status" style="--toast-bottom: calc(var(--safe-bottom) + 16px);">' + esc(v.toast) + '</div>';
    if (!imp && X.pkOn) h += pick(X);
    if (v.fm) h += root.HF.setupForm.render(v.fm);
    else if (v.radio) h += radioSheet(v.radio);
    else if (v.keluar) h += keluarSheet();
    return h;
  }
  var DL16 = '<svg ' + SV + ' width="16" height="16"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><path d="m7 10 5 5 5-5"></path><path d="M12 15V3"></path></svg>';
  var NOTE = function (t) { return '<span style="font-size: 12px; line-height: 18px; color: var(--ink-muted); text-align: center;">' + esc(t) + '</span>'; };
  var FOOT = '<footer style="position: relative; padding: 12px 16px calc(var(--safe-bottom) + 12px); display: flex; flex-direction: column; gap: 8px; background: var(--surface); border-top: 1px solid var(--line);">';
  var MAIN = '<main class="hf-scroll" style="flex: 1; min-height: 0; overflow-y: auto; padding: 16px 16px 16px; display: flex; flex-direction: column; gap: 20px;">';
  function csvBtn(act, label, primary) { return '<button class="hf-btn ' + (primary ? 'hf-btn-primary' : 'hf-btn-ghost') + ' hf-btn-block" type="button" data-act="' + act + '">' + DL16 + ' ' + esc(label) + '</button>'; }
  function progHead(label, back) {
    return '<div class="hf-head"><div style="display: flex; flex-direction: column; gap: 8px;"><div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px;" aria-hidden="true"><span style="height: 4px; border-radius: 999px; background: var(--brand);"></span><span style="height: 4px; border-radius: 999px; background: var(--brand);"></span><span style="height: 4px; border-radius: 999px; background: var(--surface-sunken);"></span></div>' +
      '<div style="display: flex; justify-content: space-between; align-items: center;"><span style="font-size: 13px; line-height: 20px; font-weight: 500; color: var(--ink-muted);">' + esc(label) + '</span>' + (back ? '<a class="hf-tap" href="#/impor" data-act="' + back + '" style="display: inline-flex; align-items: center; gap: 2px; font-size: 13px; line-height: 20px; font-weight: 600; text-decoration: none; min-height: 32px;">' + BACK16 + 'Kembali</a>' : '') + '</div></div></div>';
  }
  var LR = 'display: grid; grid-template-columns: 64px minmax(0, 1fr); gap: 12px; padding: 8px 12px; border-radius: 8px; background: var(--surface-sunken); font-size: 13px; line-height: 20px;';
  var HEAD = function (t, sub) { return '<div style="display: flex; flex-direction: column; gap: 4px;"><span class="heading">' + esc(t) + '</span>' + (sub ? '<span style="font-size: 13px; line-height: 20px; color: var(--ink-muted);">' + esc(sub) + '</span>' : '') + '</div>'; };
  var CARD = function (aria, inner) { return '<section class="hf-card" style="gap: 12px;" aria-label="' + esc(aria) + '">' + inner + '</section>'; };
  /** Kartu Dilewati untuk 3 bentuk (board 4l ringkas, 4n sama, 4q ganda) dan kartu pasangannya (Yang akan disimpan, Langkah berikutnya). */
  function lewatCards(v) {
    var L = v.lew, ok = v.legend[0].n, h = '', teks = function (t) { return '<span style="font-size: 14px; line-height: 22px; color: var(--ink-muted);">' + esc(t) + '</span>'; };
    if (L.mode === 'ganda') {
      h += CARD('Sudah ada di Sheet · ' + L.n + ' baris', HEAD('Sudah ada di Sheet · ' + L.n + ' baris', 'No. referensi sama, atau tanggal, jenis, anggota, aset, lokasi, dan jumlahnya sama persis, dengan transaksi yang sudah tersimpan. Dianggap file yang pernah diimpor, jadi tidak dicatat dua kali.') +
        '<div style="display: flex; flex-direction: column; gap: 8px;">' + L.contohGanda.map(function (r) { return '<div style="' + LR + '"><span style="font-weight: 600;">' + esc(r.r) + '</span><span style="color: var(--ink-muted);">' + esc(r.t) + '</span></div>'; }).join('') +
        (L.n > 2 ? '<span class="caption" style="color: var(--ink-muted);">Dan ' + (L.n - 2) + ' baris lainnya.</span>' : '') + '</div>');
      return h + CARD('Yang akan disimpan · ' + ok + ' baris', HEAD('Yang akan disimpan · ' + ok + ' baris', 'Yang belum ada di Sheet akan disimpan. Periksa tanggal dan jumlahnya sebelum menyimpan.'));
    }
    h += CARD('Dilewati · ' + L.n + ' baris', HEAD('Dilewati · ' + L.n + ' baris', L.mode === 'sama' ? 'Semua baris punya masalah yang sama.' : 'Tidak ikut disimpan. Perbaiki di template lalu import lagi, atau terima dan lanjut.') +
      (L.mode === 'sama' ? '<div style="display: flex; flex-direction: column; gap: 8px;"><div style="' + LR + '"><span style="font-weight: 600;">' + L.n + ' baris</span><span style="color: var(--ink-muted);">' + esc(L.sama) + '</span></div></div>' :
        '<div style="display: flex; flex-direction: column; gap: 8px;">' + L.kelompok.map(function (k) { return '<div style="display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 12px; align-items: center; padding: 8px 12px; border-radius: 8px; background: var(--surface-sunken); font-size: 14px; line-height: 20px;"><span>' + esc(k[0]) + '</span><span class="hf-badge">' + k[1] + ' baris</span></div>'; }).join('') + '</div>' +
        '<a href="#/impor" class="hf-btn hf-btn-ghost" data-act="rinci" style="justify-self: start; align-self: flex-start;">Lihat rincian per baris</a>'));
    return h + (ok ? CARD('Yang akan disimpan', HEAD('Yang akan disimpan') + teks(v.simpanTeks)) : CARD('Langkah berikutnya', HEAD('Langkah berikutnya') + teks('Unduh daftar baris untuk melihat tiap alasan, perbaiki di template, lalu pilih file-nya lagi. Tidak ada yang disimpan dan Sheet Anda tidak berubah.')));
  }
  /** Rincian per baris (board 4m). */
  function rinciHtml(R) {
    return progHead('Import · Periksa (2/3)', 'rinci-tutup') + MAIN + '<div style="display: flex; flex-direction: column; gap: 8px;"><h1 class="title" style="margin: 0;">' + esc(R.title) + '</h1><p style="margin: 0; font-size: 15px; line-height: 24px; color: var(--ink-muted);">' + esc(R.sub) + '</p></div>' +
      '<div role="group" aria-label="Saring" style="display: flex; gap: 8px; flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none;">' + R.chips.map(function (c) { return '<button class="hf-chip" type="button" aria-pressed="' + c.on + '" data-act="saring" data-v="' + c.k + '">' + esc(c.l) + '</button>'; }).join('') + '</div>' +
      '<div style="display: flex; flex-direction: column; gap: 8px;">' + R.kartu.map(function (k) {
        return '<div style="display: flex; flex-direction: column; gap: 4px; padding: 12px 16px; border-radius: 12px; background: var(--surface-sunken);"><div style="display: flex; justify-content: space-between; align-items: baseline; gap: 12px;"><span style="font-size: 14px; line-height: 20px; font-weight: 600;">' + esc(k.judul) + '</span><span class="caption" style="color: var(--ink-muted);">' + esc(k.sheet) + '</span></div><span style="font-size: 13px; line-height: 20px;">' + esc(k.alasan) + '</span><span style="font-size: 13px; line-height: 20px; color: var(--ink-muted);">' + esc(k.cara) + '</span></div>'; }).join('') + '</div></main>' +
      FOOT + csvBtn('csv-lewat', 'Unduh daftar (CSV)', true) + '<button class="hf-btn hf-btn-ghost hf-btn-block" type="button" data-act="rinci-tutup">Kembali ke hasil periksa</button>' + NOTE('CSV berisi nomor baris, sheet, alasan, dan cara memperbaiki') + '</footer>';
  }
  /** Belum tersimpan (board 4o): semua atau tidak sama sekali. */
  function gagalSimpanHtml(G) {
    var OFF = '<svg ' + SV + ' width="28" height="28"><path d="m2 2 20 20"></path><path d="M5.782 5.782A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.307-.193"></path><path d="M21.532 16.5A4.5 4.5 0 0 0 17.5 10h-1.79A7.008 7.008 0 0 0 10 5.07"></path></svg>';
    var C = [['Tidak ada koneksi', 'Sambungkan internet, lalu coba lagi. Hasil periksa tetap di sini.'], ['Izin Google dicabut', 'Buka Google Sheet Anda, pilih menu Hartafolio › Periksa struktur, izinkan bila diminta, lalu simpan lagi.'], ['Sedang dipakai', 'Hartafolio sedang menulis dari perangkat lain. Tunggu semenit, lalu simpan lagi.']];
    return progHead('Import · Periksa (2/3)', '') + MAIN + '<div style="display: flex; flex-direction: column; gap: 12px; align-items: flex-start; padding-top: 8px;"><span style="width: 64px; height: 64px; border-radius: 999px; display: grid; place-items: center; background: var(--loss-soft); color: var(--loss);">' + OFF + '</span>' +
      '<h1 class="title" style="margin: 0;">Belum tersimpan</h1><p style="margin: 0; font-size: 15px; line-height: 24px; color: var(--ink-muted);">Hartafolio tidak bisa menulis ke Google Sheet Anda. Semua atau tidak sama sekali: tidak ada baris yang masuk setengah jalan.</p></div>' +
      CARD('Yang terjadi', HEAD('Yang terjadi', 'Pilih sesuai pesan yang muncul.') + '<div style="display: flex; flex-direction: column; gap: 8px;">' + C.map(function (r) { return '<div style="display: grid; font-size: 14px; line-height: 20px;"><span style="font-weight: 600;">' + esc(r[0]) + '</span><span style="color: var(--ink-muted);">' + esc(r[1]) + '</span></div>'; }).join('') + '</div>') + '</main>' +
      FOOT + '<button class="hf-btn hf-btn-primary hf-btn-block" type="button" data-act="simpan">Coba simpan lagi</button>' + csvBtn('csv-periksa', 'Unduh hasil periksa (CSV)') + NOTE('Hasil periksa ' + G.n + ' baris tetap di halaman ini sampai berhasil') + '</footer>';
  }
  /** Keluar tanpa menyimpan? (board 4p) */
  function keluarSheet() {
    return '<div class="hf-scrim" data-act="keluar-tetap"></div><section class="hf-sheet hf-sheet-flush" role="dialog" aria-label="Keluar tanpa menyimpan?"><span aria-hidden="true" class="hf-sheet-handle" style="margin-bottom: 8px;"></span>' +
      '<div style="flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 0 16px 12px; display: flex; flex-direction: column; gap: 16px;">' + HEAD('Keluar tanpa menyimpan?', 'Pilihan yang sudah Anda buat di halaman ini akan hilang. Tidak ada yang tersimpan di Sheet Anda.') + '</div>' +
      '<div style="flex: none; padding: 10px 16px calc(var(--safe-bottom) + 12px); display: flex; flex-direction: column; gap: 8px; border-top: 1px solid var(--line); background: var(--surface-raised);"><button class="hf-btn hf-btn-primary hf-btn-block" type="button" data-act="keluar-tetap">Tetap di sini</button><button class="hf-btn hf-btn-loss hf-btn-block" type="button" data-act="keluar-ya">Keluar tanpa menyimpan</button></div></section>';
  }
  /** Lembar pilihan satu nama (board 10-Import-4k Tentukan, 4r Gabungkan). r = HF.impor.lembarNama(...).radio. */
  function radioSheet(r) {
    return '<div class="hf-scrim" data-act="nm-tutup"></div><section class="hf-sheet hf-sheet-flush" role="dialog" aria-label="' + esc(r.title) + '"><span aria-hidden="true" class="hf-sheet-handle" style="margin-bottom: 8px;"></span>' +
      '<div style="flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 0 16px 12px; display: flex; flex-direction: column; gap: 16px;"><div style="display: flex; flex-direction: column; gap: 4px;"><span class="heading">' + esc(r.title) + '</span><span style="font-size: 13px; line-height: 20px; color: var(--ink-muted);">' + esc(r.desc) + '</span></div>' +
      '<div role="radiogroup" aria-label="' + esc(r.aria) + '" style="display: flex; flex-direction: column; gap: 8px;">' + r.opts.map(function (o) {
        return '<div role="radio" tabindex="0" aria-checked="' + !!o.on + '" data-act="' + r.act + '" data-v="' + esc(o.v) + '" style="display: grid; grid-template-columns: 20px minmax(0, 1fr); gap: 12px; align-items: start; padding: 12px 16px; border-radius: 12px; border: 1.5px solid ' + (o.on ? 'var(--brand)' : 'var(--line)') + '; background: ' + (o.on ? 'var(--brand-soft)' : 'transparent') + '; cursor: pointer;">' +
          '<span style="width: 20px; height: 20px; border-radius: 999px; box-sizing: border-box; border: 2px solid ' + (o.on ? 'var(--brand)' : 'var(--line-strong)') + '; display: grid; place-items: center;">' + (o.on ? '<span style="width: 10px; height: 10px; border-radius: 999px; background: var(--brand);"></span>' : '') + '</span>' +
          '<span style="display: flex; flex-direction: column; gap: 4px;"><span style="font-size: 15px; line-height: 22px; font-weight: 600;">' + esc(o.l) + '</span><span style="font-size: 13px; line-height: 20px; color: var(--ink-muted);">' + esc(o.sub) + '</span></span></div>';
      }).join('') + '</div>' +
      (r.what ? '<div style="display: flex; flex-direction: column; gap: 8px; padding: 12px 16px; border-radius: 12px; background: var(--surface-sunken);"><span style="font-size: 13px; line-height: 20px; font-weight: 600;">Yang akan terjadi</span>' + r.what.map(function (t) { return '<span style="font-size: 13px; line-height: 20px; color: var(--ink-muted);">' + esc(t) + '</span>'; }).join('') + '</div>' : '') + '</div>' +
      '<div style="flex: none; padding: 10px 16px calc(var(--safe-bottom) + 12px); display: flex; flex-direction: column; gap: 8px; border-top: 1px solid var(--line); background: var(--surface-raised);"><button class="hf-btn hf-btn-primary hf-btn-block" type="button" data-act="nm-lanjut"' + (r.ok ? '' : ' disabled=""') + '>' + esc(r.primary) + '</button><button class="hf-btn hf-btn-ghost hf-btn-block" type="button" data-act="nm-batal">' + esc(r.sec) + '</button></div></section>';
  }
  function eksporBody(X) { return root.HF.eksporLembar.body(X, false); }
  function eksporFoot(X) { return root.HF.eksporLembar.foot(X); }
  function pick(X) { return root.HF.eksporLembar.picker(X); }

  /** Galat tingkat file (board 4g, 4h, 4i): tahap 1 dengan Kembali, judul, file, dua kartu, tombol. */
  function gagalHtml(g) {
    var DL16 = '<svg ' + SV + ' width="16" height="16"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><path d="m7 10 5 5 5-5"></path><path d="M12 15V3"></path></svg>';
    var h = '<div class="hf-head"><div style="display: flex; flex-direction: column; gap: 8px;"><div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px;" aria-hidden="true"><span style="height: 4px; border-radius: 999px; background: var(--brand);"></span><span style="height: 4px; border-radius: 999px; background: var(--surface-sunken);"></span><span style="height: 4px; border-radius: 999px; background: var(--surface-sunken);"></span></div>' +
      '<div style="display: flex; justify-content: space-between; align-items: center;"><span style="font-size: 13px; line-height: 20px; font-weight: 500; color: var(--ink-muted);">Import · Pilih file (1/3)</span><a class="hf-tap" href="#/impor" data-act="ganti" style="display: inline-flex; align-items: center; gap: 2px; font-size: 13px; line-height: 20px; font-weight: 600; text-decoration: none; min-height: 32px;">' + BACK16 + 'Kembali</a></div></div></div>' +
      '<main class="hf-scroll" style="flex: 1; min-height: 0; overflow-y: auto; padding: 16px 16px 16px; display: flex; flex-direction: column; gap: 20px;"><div style="display: flex; flex-direction: column; gap: 8px;"><h1 class="title" style="margin: 0;">' + esc(g.title) + '</h1><p style="margin: 0; font-size: 15px; line-height: 24px; color: var(--ink-muted);">' + esc(g.desc) + '</p></div>' +
      '<div style="display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 20px; background: var(--surface-sunken);"><span style="width: 40px; height: 40px; border-radius: 8px; display: grid; place-items: center; background: var(--loss-soft); color: var(--loss); font-size: 11px; font-weight: 600; line-height: 16px;">' + esc(g.ext) + '</span><div style="display: flex; flex-direction: column; gap: 4px; min-width: 0;"><span style="font-size: 15px; font-weight: 600; line-height: 22px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">' + esc(g.file) + '</span><span class="caption" style="color: var(--ink-muted);">' + esc(g.meta) + '</span></div></div>' +
      '<section class="hf-card" style="gap: 12px;" aria-label="' + esc(g.card.aria) + '"><div style="display: flex; flex-direction: column; gap: 4px;"><span class="heading">' + esc(g.card.heading) + '</span><span style="font-size: 13px; line-height: 20px; color: var(--ink-muted);">' + esc(g.card.sub) + '</span></div><div style="display: flex; flex-direction: column; gap: 8px;">' +
      (g.card.rows ? g.card.rows.map(function (r) { return '<div style="' + g.card.rs + '"><span>' + esc(r[0]) + '</span><span class="' + r[2] + '">' + esc(r[1]) + '</span></div>'; }).join('') : g.card.causes.map(function (r) { return '<div style="display: grid; grid-template-columns: minmax(0, 1fr); font-size: 14px; line-height: 20px;"><span style="font-weight: 600;">' + esc(r[0]) + '</span><span style="color: var(--ink-muted);">' + esc(r[1]) + '</span></div>'; }).join('')) + '</div></section>' +
      (g.card2 ? '<section class="hf-card" style="gap: 12px;" aria-label="' + esc(g.card2.aria) + '"><div style="display: flex; flex-direction: column; gap: 4px;"><span class="heading">' + esc(g.card2.heading) + '</span></div><span style="font-size: 14px; line-height: 22px; color: var(--ink-muted);">' + esc(g.card2.text) + '</span></section>' : '') + '</main>' +
      '<footer style="position: relative; padding: 12px 16px calc(var(--safe-bottom) + 12px); display: flex; flex-direction: column; gap: 8px; background: var(--surface); border-top: 1px solid var(--line);">' +
      g.buttons.map(function (b) { return '<button class="' + b[1] + '" type="button" data-act="' + b[2] + '">' + (b[3] ? DL16 + ' ' : '') + esc(b[0]) + '</button>'; }).join('') +
      '<span style="font-size: 12px; line-height: 18px; color: var(--ink-muted); text-align: center;">Tidak ada yang diubah di Sheet Anda</span></footer>';
    return h;
  }

  function paint() { if (!root.HF.listen.mine(elRef, tok)) return; root.HF.morph(elRef, html()); }
  function E() { return root.HF.ekspor.vals(M.last.exX, ui.ex || M.last.exE).E; }
  var A = {
    tab: function (k) { ui.tab = k; if (k === 'exp') ui.toast = ''; },
    tpl: function () { if (M.on && M.on.template) M.on.template(ui); else ui.toast = 'Hartafolio-Template-Azlan.xlsx diunduh'; },
    pilih: function () { if (M.on && M.on.pilih) M.on.pilih(ui); else { ui.file = true; ui.toast = ''; } },
    ganti: function () { ui.file = false; if (M.on && M.on.ganti) M.on.ganti(ui); },
    lengkapi: function (i) { ui.sheet = true; ui.toast = ''; ui.fmi = +i; },
    'fm-close': function () { if (ui.nm) ui.nm = null; else ui.sheet = false; },
    sel: function (v, t) { var k = t.getAttribute('data-key'); if (ui.nm) ui.nm = Object.assign({}, ui.nm, { v: (M.last.fm || {}).v, pk: ui.nm.pk === k ? null : k }); else ui.fmPk = M.last.fm && M.last.fm.pk === k ? null : k; },
    opt: function (v, t) {
      if (ui.nm) { var o = {}; o[ui.nm.j === 'A' ? 'rel' : 'jenis'] = t.getAttribute('data-val'); ui.nm = Object.assign({}, ui.nm, { v: Object.assign({}, (M.last.fm || {}).v, o), pk: null }); return; }
      ui.fmv = Object.assign({}, (M.last.fm || {}).v, { jenis: t.getAttribute('data-val'), sat: null }); ui.fmPk = null;
    },
    seg: function (v, t) { ui.fmv = Object.assign({}, (M.last.fm || {}).v, { sat: t.getAttribute('data-val') }); },
    'fm-save': function () { if (ui.nm) return simpanNama(); Object.assign(ui, M.last.onFmSave(ui)); }, 'fm-sec': function () { if (ui.nm) { ui.nm = Object.assign({}, ui.nm, { step: 'tentukan' }); return; } Object.assign(ui, M.last.onFmSec(ui)); },
    /* Anggota/lokasi yang belum ada (board 4k, 4r, 4s, 4t): ui.nm = lembar terbuka, ui.anggota/ui.lokasi = pilihan per nama. */
    tentukan: function (j) { ui.toast = ''; ui.nm = { j: j, nama: M.last.namaBerikut(j), step: 'tentukan', pilih: 'tambah' }; },
    'ubah-nama': function (v) {
      var j = v.slice(0, 1), nama = v.slice(2), o = opsi(j)[low(nama)] || {};
      ui.toast = ''; ui.nm = { j: j, nama: nama, step: 'tentukan', pilih: o.gabung ? 'gabung' : (o.tambah ? 'tambah' : 'tambah'), ke: o.gabung || null, v: o.tambah ? (j === 'A' ? { nama: o.tambah.nama, rel: o.tambah.hubungan } : { nama: o.tambah.nama, jenis: o.tambah.jenis }) : null };
    },
    'nm-pilih': function (v) { ui.nm = Object.assign({}, ui.nm, { pilih: v }); },
    'nm-ke': function (v) { ui.nm = Object.assign({}, ui.nm, { ke: v }); },
    'nm-tutup': function () { ui.nm = null; },
    'nm-batal': function () { if (ui.nm.step === 'gabung') ui.nm = Object.assign({}, ui.nm, { step: 'tentukan' }); else ui.nm = null; },
    'nm-lanjut': function () {
      var nm = ui.nm;
      if (nm.step === 'gabung') { if (nm.ke) atur(nm.j, nm.nama, { gabung: nm.ke }, '"' + nm.nama + '" digabung · ' + M.last.barisNama(nm.j, nm.nama) + ' baris siap'); return; }
      if (nm.pilih === 'lewati') { atur(nm.j, nm.nama, { lewati: true }, ''); return; }
      ui.nm = Object.assign({}, nm, { step: nm.pilih });
    },
    'lewati-semua': function () {
      var h = M.last.hasilPeriksa; if (!h) return;
      (h.needAnggota || []).forEach(function (x) { opsi('A')[low(x.nama)] = { lewati: true }; });
      (h.needLokasi || []).forEach(function (x) { opsi('L')[low(x.nama)] = { lewati: true }; });
      ui.lewati = (ui.lewati || []).concat(h.need.map(function (x) { return low(x.nama); }));
      ui.toast = ''; ulang();
    },
    periksa: function () { if (M.on && M.on.periksa) M.on.periksa(ui); }, simpan: function () { ui.gagalSimpan = false; if (M.on && M.on.simpan) M.on.simpan(ui); },
    urung: function () { if (M.on && M.on.urung) M.on.urung(ui); }, ulang: function () { if (M.on && M.on.ulang) M.on.ulang(ui); }, kembali: function () { if (adaPilihan()) ui.keluar = true; else if (M.on && M.on.kembali) M.on.kembali(ui); },
    'keluar-tetap': function () { ui.keluar = false; }, 'keluar-ya': function () { ui.keluar = false; if (M.on && M.on.kembali) M.on.kembali(ui, true); },
    rinci: function () { ui.rinci = true; ui.saring = 'semua'; }, 'rinci-tutup': function () { ui.rinci = false; }, saring: function (v) { ui.saring = v; },
    'csv-lewat': function () { if (M.on && M.on.csv) M.on.csv('lewat'); else ui.toast = 'Baris-dilewati.csv diunduh'; }, 'csv-periksa': function () { if (M.on && M.on.csv) M.on.csv('periksa'); },
    batal: function () { if (M.on && M.on.ulang) M.on.ulang(ui); },
    'ex-go': function () { ui.ex = root.HF.ekspor.aksi(E(), 'ex-go'); kirim(); }, 'ex-retry': function () { ui.ex = root.HF.ekspor.aksi(E(), 'ex-retry'); kirim(); },
    'ex-finish': function () { ui.ex = Object.assign(E(), { view: 'form', hasil: null }); },
    'ex-open': function () { var r = (ui.ex || {}).hasil; if (r && M.on && M.on.buka) M.on.buka(r); },
    'ex-share': function () { var r = (ui.ex || {}).hasil; if (r && M.on && M.on.bagikan) M.on.bagikan(r); }
  };
  function kirim() {
    if (!M.on || !M.on.ekspor) return; // data contoh: berhenti di "Membuat file…" seperti board
    var e = Object.assign({}, ui.ex, { fmt: root.HF.ekspor.vals(M.last.exX, ui.ex).fmt });
    Promise.resolve(M.on.ekspor(e)).then(function (r) { ui.ex = Object.assign({}, ui.ex, { view: 'done', hasil: r }); paint(); }).catch(function () { ui.ex = Object.assign({}, ui.ex, { view: 'fail' }); paint(); });
  }
  function adaPilihan() { return ['anggota', 'lokasi', 'lengkapi'].some(function (k) { return ui[k] && Object.keys(ui[k]).length; }) || (ui.lewati && ui.lewati.length); }
  function low(x) { return String(x || '').replace(/\s+/g, ' ').trim().toLowerCase(); }
  function opsi(j) { var k = j === 'A' ? 'anggota' : 'lokasi'; ui[k] = Object.assign({}, ui[k]); return ui[k]; }
  function ulang() { if (M.on && M.on.ulangPeriksa) M.on.ulangPeriksa(ui); }
  function atur(j, nama, o, toast) { opsi(j)[low(nama)] = o; ui.nm = null; ui.toast = toast; ulang(); }
  function simpanNama() {
    var nm = ui.nm, v = (M.last.fm || {}).v || {}, nama = String(v.nama || '').trim() || nm.nama;
    atur(nm.j, nm.nama, { tambah: nm.j === 'A' ? { nama: nama, hubungan: v.rel } : { nama: nama, jenis: v.jenis } }, nama + ' ditambahkan · ' + M.last.barisNama(nm.j, nm.nama) + ' baris siap');
  }
  function say(t) { ui.toast = t; paint(); clearTimeout(toastT); toastT = setTimeout(function () { ui.toast = ''; paint(); }, 4000); }

  /** m = { vals(ui), ui?, on?: { template, pilih, ganti, periksa, simpan, urung, ulang, kembali, ekspor(E), buka(r), bagikan(r), input(ui, key, val) } }. */
  function mount(el, m) {
    M = m; elRef = el; ui = Object.assign({}, m.ui || {});
    el.innerHTML = html();
    root.HF.listen.reset(el); tok = root.HF.listen.own(el);
    root.HF.listen.on(el, 'click', function (e) {
      var t = e.target.closest('[data-act]'); if (!t || !el.contains(t) || t.disabled) return;
      var act = t.getAttribute('data-act'), a = A[act];
      if (!a && /^ex-/.test(act)) a = function (v) { ui.ex = root.HF.ekspor.aksi(E(), act, v) || Object.assign(E(), { view: 'form' }); };
      if (!a) return;
      e.preventDefault(); a(t.getAttribute('data-v'), t); paint();
    });
    root.HF.listen.on(el, 'input', function (e) { var k = e.target.getAttribute && e.target.getAttribute('data-in'); if (!k) return; if (ui.nm) { ui.nm.v = Object.assign({}, (M.last.fm || {}).v); ui.nm.v[k] = e.target.value; return; } ui.fmv = Object.assign({}, (M.last.fm || {}).v); ui.fmv[k] = e.target.value; });
  }
  root.HF = root.HF || {};
  root.HF.imporScreen = { mount: mount, refresh: paint, say: say, state: function () { return ui; } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
