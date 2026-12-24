/* Piutang (board 18-Piutang*): daftar (Aktif/Lunas), detail dengan jadwal, lembar Catat piutang, Catat cicilan diterima,
   Ubah rencana pelunasan, kalender tanggal mulai, toast "Lihat". Nilai tampilan dari M.vals(ui) (HF.piutangDemo.vals atau
   HF.piutangView.fromState); berkas ini hanya HTML dan interaksi. Pembaruan di tempat lewat HF.morph. */
(function (root) {
  'use strict';
  var tok = 0; // tanda pemilik #app (HF.listen.own): timer dan jawaban server tidak menggambar bila layar sudah berganti
  var esc = root.HF.setupForm.esc;
  var SV = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  var BACK = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"></path></svg>';
  var PLUS = '<svg ' + SV + ' width="18" height="18"><path d="M5 12h14"></path><path d="M12 5v14"></path></svg>';
  var CHEV = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="color: var(--ink-muted);"><path d="m9 18 6-6-6-6"></path></svg>';
  var EMPTY = '<svg ' + SV + ' width="24" height="24"><path d="M11 17h2"></path><path d="M3 5h18v14H3z"></path><path d="M7 9h10"></path></svg>';
  var DOWN = '<svg ' + SV + '><path d="m6 9 6 6 6-6"></path></svg>';
  var CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" width="20" height="20"><path d="M20 6 9 17l-5-5"></path></svg>';
  var CAL = '<svg ' + SV + ' width="16" height="16"><path d="M8 2v4"></path><path d="M16 2v4"></path><rect width="18" height="18" x="3" y="4" rx="2"></rect><path d="M3 10h18"></path></svg>';
  var PREV = '<svg ' + SV + ' width="20" height="20"><path d="m15 18-6-6 6-6"></path></svg>', NEXT = '<svg ' + SV + ' width="20" height="20"><path d="m9 18 6-6-6-6"></path></svg>';
  var M, ui, elRef = null, toastT = null;

  function list(v) {
    var h = '<section class="hf-card" style="gap: 4px;" aria-label="Total piutang"><span class="label" style="color: var(--ink-muted);">Piutang aktif · ' + v.activeN + ' peminjam</span><span style="font-size: 28px; line-height: 36px; font-weight: 700; font-variant-numeric: tabular-nums;">' + esc(v.total) + '</span>' + (v.totUsd ? '<span class="hf-tot-usd">' + esc(v.totUsd) + '</span>' : '') + '<span class="caption" style="color: var(--ink-muted);">' + esc(v.totCap) + '</span>' +
      (v.topLate ? '<span class="caption" style="color: var(--loss); font-weight: 600;">' + esc(v.topLateT) + '</span>' : '') + '</section>';
    h += '<div style="display: flex; gap: 8px;" role="group" aria-label="Status">' + v.filters.map(function (p) { return '<button class="hf-chip" type="button" aria-pressed="' + p.pressed + '" data-act="filter" data-v="' + p.k + '">' + esc(p.l) + '</button>'; }).join('') + '</div>';
    if (v.rows.length) h += '<div class="hf-card" style="padding: 0 16px; gap: 0;">' + v.rows.map(function (r, i) {
      return '<button type="button" class="hf-detail" data-act="buka" data-v="' + esc(r.id) + '" style="font: inherit; color: var(--ink); background: transparent; text-align: left; cursor: pointer; width: 100%; align-items: center; grid-template-columns: minmax(0, 1fr) auto 16px; min-height: 64px; box-sizing: border-box; border: 0; border-top: ' + (i ? '1px solid var(--line)' : '0') + ';">' +
        '<span style="display: flex; flex-direction: column; min-width: 0;"><span style="font-size: 15px; line-height: 22px; font-weight: 600;">' + esc(r.n) + '</span><span class="caption" style="color: var(--ink-muted);">' + esc(r.sub) + '</span></span>' +
        '<span style="display: flex; flex-direction: column; align-items: flex-end; gap: 4px;"><span style="font-size: 15px; line-height: 22px; font-weight: 600; font-variant-numeric: tabular-nums;">' + esc(r.v) + '</span><span class="' + r.bcls + '">' + esc(r.b) + '</span></span>' + CHEV + '</button>';
    }).join('') + '</div>';
    else h += '<section class="hf-card" style="padding: 24px 16px; gap: 12px; justify-items: center; text-align: center;" aria-label="Belum ada piutang"><span style="width: 48px; height: 48px; border-radius: 999px; display: grid; place-items: center; background: var(--brand-soft); color: var(--brand);">' + EMPTY + '</span><span class="heading">' + esc(v.emptyT) + '</span><span style="font-size: 13px; line-height: 20px; color: var(--ink-muted);">' + esc(v.emptyD) + '</span>' +
      (v.emptyCta ? '<button class="hf-btn hf-btn-primary hf-btn-block" type="button" data-act="add">Catat piutang pertama</button>' : '') + '</section>';
    return h + '<p style="margin: 0; font-size: 13px; line-height: 20px; color: var(--ink-muted); text-align: center;">Piutang dicatat untuk aset yang dipinjamkan ke orang lain. Ditagih dalam aset yang sama dengan yang dipinjamkan.</p>';
  }

  function detail(d) {
    var tbl = function (rows, f) { return '<div class="hf-card" style="padding: 4px 16px; gap: 0;">' + rows.map(f).join('') + '</div>'; };
    return '<section class="hf-card" style="gap: 4px;" aria-label="Nilai sisa"><span class="label" style="color: var(--ink-muted);">' + esc(d.valLabel) + '</span><span style="font-size: 28px; line-height: 36px; font-weight: 700; font-variant-numeric: tabular-nums;">' + esc(d.val) + '</span>' + (d.usd ? '<span class="hf-tot-usd">' + esc(d.usd) + '</span>' : '') + '<span class="caption" style="color: var(--ink-muted);">' + esc(d.valCap) + '</span><div style="margin-top: 8px; display: flex; gap: 8px; align-items: center;"><span class="' + d.bcls + '">' + esc(d.b) + '</span><span class="caption" style="color: var(--ink-muted);">' + esc(d.bNote) + '</span></div></section>' +
      (d.hasLate ? '<section class="hf-card" style="gap: 4px; background: var(--loss-soft); border-color: transparent;" aria-label="Tunggakan"><span class="label" style="color: var(--loss);">' + esc(d.lateT) + '</span><span style="font-size: 13px; line-height: 20px; color: var(--ink);">' + esc(d.lateD) + '</span></section>' : '') +
      '<section style="display: flex; flex-direction: column; gap: 8px;" aria-label="Rincian"><span class="label" style="color: var(--ink-muted);">Rincian</span>' + tbl(d.facts, function (f, i) { return '<div class="hf-detail" style="grid-template-columns: minmax(0, 1fr) auto; border-top: ' + (i ? '1px solid var(--line)' : '0') + ';"><div class="hf-detail-main"><span class="hf-detail-name" style="font-weight: 500;">' + esc(f.k) + '</span></div><div class="hf-detail-figs"><span class="hf-detail-amount" style="font-weight: 600;">' + esc(f.v) + '</span></div></div>'; }) + '</section>' +
      '<section style="display: flex; flex-direction: column; gap: 8px;" aria-label="Jadwal"><span class="label" style="color: var(--ink-muted);">' + esc(d.schedT) + '</span>' + tbl(d.sched, function (s, i) { return '<div class="hf-detail" style="grid-template-columns: minmax(0, 1fr) auto; border-top: ' + (i ? '1px solid var(--line)' : '0') + ';"><div class="hf-detail-main"><span class="hf-detail-name">' + esc(s.d) + '</span><span class="hf-detail-meta">' + esc(s.q) + '</span></div><div class="hf-detail-figs"><span class="' + s.bcls + '">' + esc(s.b) + '</span></div></div>'; }) + '</section>' +
      '<p style="margin: 0; font-size: 13px; line-height: 20px; color: var(--ink-muted);">' + esc(d.zakat) + '</p>';
  }

  function field(f) {
    var h = '<div style="display: flex; flex-direction: column; gap: 8px;"><span class="label" style="color: var(--ink-muted);">' + esc(f.l) + '</span>';
    if (f.kind === 'in') h += '<input class="' + f.cls + '" type="text" inputmode="' + f.im + '" value="' + esc(f.v) + '" placeholder="' + esc(f.ph) + '" aria-label="' + esc(f.l) + '" data-in="' + f.key + '">';
    if (f.kind === 'sel') h += '<button class="hf-select-btn" type="button" aria-haspopup="listbox" aria-expanded="' + f.open + '" data-act="sel" data-k="' + f.key + '" style="min-height: 48px; font-size: 16px;"><span style="color: ' + (f.has ? 'var(--ink)' : 'var(--ink-muted)') + ';">' + esc(f.sv) + '</span>' + DOWN + '</button>' +
      '<div class="hf-collapse" data-open="' + f.open + '"><div class="hf-collapse-in"><div role="listbox" aria-label="' + esc(f.l) + '" style="display: flex; flex-direction: column; gap: 2px; padding: 4px; border: 1px solid var(--line-strong); border-radius: 12px; background: var(--surface-raised);">' + f.opts.map(function (o, i) {
        return '<button type="button" role="option" aria-selected="' + o.sel + '" data-act="opt" data-k="' + f.key + '" data-v="' + i + '" style="font: inherit; display: grid; grid-template-columns: minmax(0, 1fr) 24px; gap: 12px; align-items: center; min-height: 48px; padding: 4px 12px; border: 0; border-radius: 8px; background: ' + (o.sel ? 'var(--brand-soft)' : 'transparent') + '; color: var(--ink); text-align: left; cursor: pointer;"><span style="display: flex; flex-direction: column;"><span style="font-size: 15px; line-height: 22px; font-weight: 600;">' + esc(o.l) + '</span><span class="caption" style="color: var(--ink-muted);">' + esc(o.sub) + '</span></span><span style="color: var(--brand); display: grid; visibility: ' + (o.sel ? 'visible' : 'hidden') + ';">' + CHECK + '</span></button>';
      }).join('') + '</div></div></div>';
    if (f.kind === 'start') h += '<div style="display: flex; flex-wrap: wrap; gap: 8px;" role="group" aria-label="' + esc(f.l) + '">' + f.chips.map(function (c) { return '<button class="hf-chip" type="button" aria-pressed="' + c.pressed + '" data-act="' + (c.cal ? 'calopen' : 'chip') + '" data-k="' + f.key + '" data-v="' + c.i + '" style="gap: 6px;">' + (c.cal ? CAL : '') + esc(c.l) + '</button>'; }).join('') + '</div>';
    if (f.kind === 'seg') h += '<div class="hf-toggle" role="group" aria-label="' + esc(f.l) + '" style="display: grid; grid-template-columns: 1fr 1fr; width: 100%; box-sizing: border-box;">' + f.segs.map(function (c) { return '<button type="button" aria-pressed="' + c.pressed + '" data-act="seg" data-k="' + f.key + '" data-v="' + c.k + '" style="width: auto; height: 40px; font: inherit; font-size: 14px; font-weight: 600; line-height: 20px;">' + esc(c.l) + '</button>'; }).join('') + '</div>';
    if (f.hint) h += '<span class="caption" style="color: var(--ink-muted);">' + esc(f.hint) + '</span>';
    return h + '</div>';
  }

  function sheet(v) {
    if (!v.sheet) return '';
    var h = '<div class="hf-scrim" data-act="scrim"></div>';
    if (!v.cal && v.form) {
      var f = v.form;
      h += '<section class="hf-sheet hf-sheet-flush" role="dialog" aria-label="' + esc(f.title) + '"><span aria-hidden="true" class="hf-sheet-handle" style="margin-bottom: 8px;"></span><div style="flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 0 16px 12px; display: flex; flex-direction: column; gap: 16px;">' +
        '<div style="display: flex; flex-direction: column; gap: 4px;"><span class="heading">' + esc(f.title) + '</span><span style="font-size: 13px; line-height: 20px; color: var(--ink-muted);">' + esc(f.desc) + '</span></div>' + f.fields.map(field).join('') +
        (f.after.length ? '<div style="display: flex; flex-direction: column; gap: 4px; padding: 12px 16px; border-radius: 12px; background: var(--brand-soft);"><span class="label">Setelah disimpan</span>' + f.after.map(function (l) { return '<span style="font-size: 13px; line-height: 20px;">' + esc(l) + '</span>'; }).join('') + '</div>' : '') +
        '</div><div style="flex: none; padding: 10px 16px calc(var(--safe-bottom) + 12px); display: flex; flex-direction: column; gap: 8px; border-top: 1px solid var(--line); background: var(--surface-raised);"><button class="hf-btn hf-btn-primary hf-btn-block" type="button"' + (f.ok && !ui.busy ? ' data-act="save"' : ' disabled=""') + '>' + esc(f.primary) + '</button></div></section>';
    }
    if (v.cal) {
      var c = v.cal;
      h += '<section class="hf-sheet hf-sheet-flush" role="dialog" aria-label="' + esc(c.title) + '"><div class="hf-scroll" style="overflow-y: auto; min-height: 0; padding: 8px 16px 12px; display: flex; flex-direction: column; gap: 12px;"><span aria-hidden="true" class="hf-sheet-handle"></span>' +
        '<div style="display: flex; flex-direction: column; gap: 4px;"><span class="heading">' + esc(c.title) + '</span><span style="font-size: 13px; line-height: 20px; color: var(--ink-muted);">' + esc(c.desc) + '</span></div>' +
        '<div style="display: flex; justify-content: space-between; align-items: center;"><button type="button" aria-label="Bulan sebelumnya"' + (c.prevOff ? ' disabled' : ' data-act="calgo" data-v="-1"') + ' style="width: 44px; height: 44px; border: 1px solid var(--line); border-radius: 12px; background: transparent; color: var(--ink); display: grid; place-items: center; cursor: pointer;">' + PREV + '</button><span style="font-size: 15px; font-weight: 600; line-height: 22px;">' + esc(c.month) + '</span>' +
        '<button type="button" aria-label="Bulan berikutnya"' + (c.nextOff ? ' disabled' : ' data-act="calgo" data-v="1"') + ' style="width: 44px; height: 44px; border: 1px solid var(--line); border-radius: 12px; background: transparent; color: var(--ink); display: grid; place-items: center; cursor: pointer;">' + NEXT + '</button></div>' +
        '<div style="display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 2px; text-align: center;">' + c.wdays.map(function (w) { return '<span class="caption" style="color: var(--ink-muted); font-weight: 600; padding-bottom: 4px;">' + w + '</span>'; }).join('') +
        c.days.map(function (d) { return '<button class="hf-day" type="button" aria-pressed="' + d.on + '"' + (d.off ? ' disabled' : ' data-act="calday" data-v="' + d.n + '"') + ' style="visibility: ' + d.vis + '; box-shadow: ' + d.ring + ';">' + d.n + '</button>'; }).join('') + '</div>' +
        '<span class="caption" style="color: var(--ink-muted);">' + esc(c.note) + '</span></div><div style="flex: none; padding: 10px 16px calc(var(--safe-bottom) + 12px); display: flex; flex-direction: column; gap: 8px; border-top: 1px solid var(--line); background: var(--surface-raised);"><button class="hf-btn hf-btn-primary hf-btn-block" type="button"' + (c.btnOff ? ' disabled' : ' data-act="caluse"') + '>' + esc(c.btn) + '</button><button class="hf-btn hf-btn-ghost hf-btn-block" type="button" data-act="calback">Kembali</button></div></section>';
    }
    return h;
  }

  function html() {
    var v = M.vals(ui), h = '<div class="hf-head">';
    M.last = v;
    if (v.view === 'list') h += '<a href="' + v.back[1] + '" data-back style="align-self: flex-start; display: inline-flex; align-items: center; gap: 4px; min-height: 44px; font-size: 15px; font-weight: 600; text-decoration: none; line-height: 22px;">' + BACK + esc(v.back[0]) + '</a><header style="display: flex; justify-content: space-between; align-items: center; gap: 12px;"><h1 class="title" style="margin: 0;">Piutang</h1><button class="hf-btn hf-btn-sm" type="button" aria-label="Catat piutang baru" data-act="add" style="flex: none;">' + PLUS + 'Catat</button></header>';
    else h += '<button type="button" data-act="list" style="font: inherit; align-self: flex-start; display: inline-flex; align-items: center; gap: 4px; min-height: 44px; font-size: 15px; font-weight: 600; color: var(--brand); background: transparent; border: 0; padding: 0; cursor: pointer; line-height: 22px;">' + BACK + 'Piutang</button><h1 class="title" style="margin: 0;">' + esc(v.d.n) + '</h1>';
    h += '</div><main class="hf-scroll" style="flex: 1; min-height: 0; overflow-y: auto; padding: 16px 16px 24px; display: flex; flex-direction: column; gap: 16px;">' + (v.view === 'list' ? list(v) : detail(v.d)) + '</main>';
    if (v.showCta) h += '<footer style="flex: none; padding: 12px 16px calc(var(--safe-bottom) + 12px); display: flex; flex-direction: column; gap: 8px; background: var(--surface-raised); border-top: 1px solid var(--line);"><button class="hf-btn hf-btn-primary hf-btn-block" type="button" data-act="pay">Catat cicilan diterima</button><button class="hf-btn hf-btn-ghost hf-btn-block" type="button" data-act="plan">Ubah rencana pelunasan</button></footer>';
    h += sheet(v);
    if (v.toast) h += '<div class="hf-toast" role="status" style="--toast-bottom: calc(var(--safe-bottom) + 16px);"><span>' + esc(v.toast) + '</span>' + (v.toastLink === false ? '' : '<a class="hf-btn hf-btn-sm hf-btn-on-ink" href="#/riwayat" style="flex: none;">Lihat</a>') + '</div>';
    return h;
  }

  function paint() { if (!root.HF.listen.mine(elRef, tok)) return; root.HF.morph(elRef, html()); }
  function F() { return Object.assign({}, M.last.F); }
  function putF(o) { ui.F = Object.assign(F(), o); }
  function sayLater() { clearTimeout(toastT); toastT = setTimeout(function () { ui.toast = null; paint(); }, 5000); }

  var A = {
    add: function () { ui.sheet = 'add'; ui.F = null; ui.pk = null; },
    filter: function (k) { ui.filter = k; },
    buka: function (id) { ui.view = 'detail'; ui.sel = id; },
    list: function () { ui.view = 'list'; },
    pay: function () { ui.sheet = 'pay'; ui.F = M.last.payInit; ui.pk = null; },
    plan: function () { ui.sheet = 'plan'; ui.F = M.last.planInit; ui.pk = null; },
    scrim: function () { if (M.last.calS) ui.cal = null; else { ui.sheet = null; ui.pk = null; ui.cal = null; } },
    sel: function (v, k) { ui.pk = M.last.pk === k ? null : k; },
    opt: function (i, k) { var o = {}; o[k] = +i; if (k === 'own') o.a = 0; putF(o); ui.pk = null; },
    seg: function (v, k) { var o = {}; o[k] = v; putF(o); },
    chip: function (i, k) { var o = {}; o[k] = +i; putF(o); ui.pk = null; },
    calopen: function (v, k) { var c = M.last.calStart(k); ui.cal = c; ui.pk = null; },
    calgo: function (d) { var c = Object.assign({}, M.last.calS), t = c.m + (+d); c.y += Math.floor(t / 12); c.m = ((t % 12) + 12) % 12; ui.cal = c; },
    calday: function (n) { var c = Object.assign({}, M.last.calS); c.pick = [c.y, c.m, +n]; ui.cal = c; },
    caluse: function () { var c = M.last.calS, o = {}; o[c.key] = 'x'; o[c.key + 'd'] = c.pick; putF(o); ui.cal = null; },
    calback: function () { ui.cal = null; },
    save: function () {
      var v = M.last;
      if (v.save) { Object.assign(ui, v.save()); return; } // data contoh: seperti board
      if (!M.on || ui.busy) return;
      ui.busy = true;
      Promise.resolve(M.on.save(v.sheet, v.req, ui)).then(function (r) {
        ui.busy = false; ui.sheet = null; ui.pk = null; ui.F = null; ui.cal = null; ui.toast = r && r.toast; ui.toastLink = true; paint(); sayLater();
      }).catch(function (e) { ui.busy = false; ui.toast = (e && e.message) || 'Belum tersimpan. Coba lagi.'; ui.toastLink = false; paint(); sayLater(); });
    }
  };

  /** m = { vals(ui) -> nilai tampilan, ui?, on?: { save(jenis, req, ui) -> Promise<{ toast }> } }. */
  function mount(el, m) {
    M = m; elRef = el; ui = Object.assign({}, m.ui || {});
    el.innerHTML = html();
    root.HF.listen.reset(el); tok = root.HF.listen.own(el);
    root.HF.listen.on(el, 'click', function (e) {
      var t = e.target.closest('[data-act]'); if (!t || !el.contains(t) || t.disabled) return;
      var a = A[t.getAttribute('data-act')]; if (!a) return;
      e.preventDefault(); a(t.getAttribute('data-v'), t.getAttribute('data-k')); paint();
    });
    root.HF.listen.on(el, 'input', function (e) {
      var k = e.target.getAttribute && e.target.getAttribute('data-in'); if (!k) return;
      var v = e.target.value;
      if ((k === 'qty' || k === 'got') && root.HF.angka) { // titik ribuan otomatis seperti di Catat ("2.000.000")
        var tp = e.inputType || '', ulang = (tp === 'insertText' && e.data !== '.') || /^delete/.test(tp), an = root.HF.angka.analisis(ulang && !/,/.test(v) ? v.replace(/\./g, '') : v);
        if (!an.galat && an.teks !== v) { var ps = root.HF.angka.kursor(v, e.target.selectionStart == null ? v.length : e.target.selectionStart, an.teks); e.target.value = an.teks; if (e.target.setSelectionRange) e.target.setSelectionRange(ps, ps); v = an.teks; }
      }
      var o = {}; o[k] = v; putF(o); paint();
    });
  }
  root.HF = root.HF || {};
  root.HF.piutangScreen = { mount: mount, refresh: paint };
})(typeof globalThis !== 'undefined' ? globalThis : this);
