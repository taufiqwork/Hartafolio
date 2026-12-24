/* Zakat mal (board 08-Zakat*): kartu zakat saat ini, pengingat, harga acuan, kartu emas dan perak per anggota, Riwayat haul,
   lembar Nishob dan haul, Pengingat, Catat pembayaran, Pilih aset, toast Urungkan. Nilai tampilan datang dari M.vals(ui)
   (HF.zakatDemo.vals atau HF.zakatView.fromState); berkas ini hanya HTML dan interaksi. Pembaruan di tempat lewat HF.morph. */
(function (root) {
  'use strict';
  var tok = 0; // tanda pemilik #app (HF.listen.own): timer dan jawaban server tidak menggambar bila layar sudah berganti
  var esc = root.HF.setupForm.esc;
  var SV = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  var BACK = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"></path></svg>';
  var I = {
    hist: '<svg ' + SV + ' width="18" height="18"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path><path d="M12 7v5l4 2"></path></svg>',
    info: '<svg ' + SV + ' width="18" height="18"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg>',
    alarm: '<svg ' + SV + ' width="20" height="20"><circle cx="12" cy="13" r="8"></circle><path d="M12 9v4l2 2"></path><path d="M5 3 2 6"></path><path d="m22 6-3-3"></path><path d="M6.38 18.7 4 21"></path><path d="M17.64 18.67 20 21"></path></svg>',
    chev: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg>',
    coins: '<svg ' + SV + ' width="24" height="24"><circle cx="8" cy="8" r="6"></circle><path d="M18.09 10.37A6 6 0 1 1 10.34 18"></path><path d="M7 6h1v4"></path><path d="m16.71 13.88.7.71-2.82 2.82"></path></svg>',
    warn: '<svg ' + SV + ' width="20" height="20"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"></path><path d="M12 9v4"></path><path d="M12 17h.01"></path></svg>',
    chk: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>',
    next: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg>'
  };
  var BACKS = { alat: ['Alat', '#/alat'], beranda: ['Beranda', '#/beranda'] };
  var M, ui, elRef = null, toastT = null;
  var TXT = 'font-size: 14px; line-height: 20px; color: var(--ink-muted);';
  var radio = function (on) { return '<span style="width: 22px; height: 22px; min-width: 22px; flex: none; aspect-ratio: 1 / 1; border-radius: 999px; border: 2px solid ' + (on ? 'var(--brand)' : 'var(--line-strong)') + '; box-sizing: border-box; display: grid; place-items: center;"><span style="width: 10px; height: 10px; border-radius: 999px; background: ' + (on ? 'var(--brand)' : 'transparent') + ';"></span></span>'; };

  function card(c) {
    var h = '<section class="hf-card" style="gap: 16px;" aria-label="' + esc(c.k) + '"><div style="display: flex; justify-content: space-between; align-items: center;"><span class="heading">' + esc(c.k) + '</span><span class="' + c.statusCls + '">' + esc(c.status) + '</span></div>' +
      '<div style="display: flex; flex-direction: column; gap: 12px;"><div style="display: flex; justify-content: space-between; align-items: baseline; gap: 12px;"><span style="font-size: 24px; line-height: 32px; font-weight: 700; font-variant-numeric: tabular-nums;">' + esc(c.g) + '</span><span class="caption" style="color: var(--ink-muted);">nishob ' + esc(c.n) + '</span></div>' +
      '<div class="hf-track" role="img" aria-label="' + esc(c.aria) + '"><span style="width: ' + c.w + '; background: var(--gold-fill);"></span></div><span class="caption" style="color: var(--ink-muted);">' + esc(c.parts) + '</span></div>';
    if (c.run) h += '<div style="display: flex; flex-direction: column; gap: 12px; padding-top: 14px; border-top: 1px solid var(--line);"><div style="display: flex; justify-content: space-between; font-size: 14px; line-height: 20px;"><span style="font-weight: 600;">Haul hari ' + c.day + '</span><span style="color: var(--ink-muted); font-variant-numeric: tabular-nums;">dari ' + (c.of || 354) + '</span></div>' +
      '<div class="hf-track"><span style="width: ' + c.hw + '; background: var(--brand);"></span></div><span class="caption" style="color: var(--ink-muted);">' + esc(c.dates) + '</span></div>';
    if (c.warn) h += '<div style="display: grid; grid-template-columns: 20px minmax(0, 1fr); gap: 12px; padding: 12px; border-radius: 12px; background: var(--gold-soft); color: var(--ink);"><span style="color: var(--gold); display: grid; padding-top: 1px;">' + I.warn + '</span><span style="font-size: 13px; line-height: 20px;">' + esc(c.warnText) + '</span></div>';
    if (c.hint) h += '<p style="margin: 0; font-size: 13px; line-height: 20px; color: var(--ink-muted);">' + esc(c.hint) + '</p>';
    return h + '</section>';
  }

  function main(v) {
    var h = '<div style="display: flex; flex-direction: column; gap: 4px;"><p style="margin: 0; ' + TXT + '">Per anggota, dari emas dan perak saja (fisik maupun digital). Haul mulai otomatis saat nishob tercapai.</p>' +
      '<button class="hf-btn hf-btn-ghost" type="button" data-act="info" style="align-self: flex-start;">' + I.info + 'Apa itu nishob dan haul?</button></div>';
    if (!v.kosong) {
      h += '<section class="hf-card" style="gap: 8px;" aria-label="Zakat saat ini"><div style="display: flex; justify-content: space-between; align-items: center; gap: 8px;"><span class="label" style="color: var(--ink-muted); min-width: 0;">' + esc(v.dueLabel) + '</span>' +
        (v.dueBadge ? '<span class="' + v.dueBadgeCls + '" style="flex: none; white-space: nowrap;">' + esc(v.dueBadge) + '</span>' : '') + '</div>' +
        '<span style="font-size: 24px; line-height: 32px; font-weight: 700; font-variant-numeric: tabular-nums;">' + esc(v.dueAmt) + '</span>' + (v.dueUsd ? '<span class="hf-tot-usd">' + esc(v.dueUsd) + '</span>' : '') + '<span class="caption" style="color: var(--ink-muted);">' + esc(v.dueNote) + '</span>' +
        (v.canPay ? '<button class="hf-btn hf-btn-primary hf-btn-block" type="button" data-act="bayar" style="margin-top: 4px;">Catat pembayaran</button>' : '') + '</section>';
      h += '<section class="hf-card" style="gap: 12px;" aria-label="Pengingat zakat"><div style="display: grid; grid-template-columns: 36px minmax(0, 1fr) auto; gap: 12px; align-items: center;"><span style="width: 36px; height: 36px; border-radius: 8px; display: grid; place-items: center; background: var(--gold-soft); color: var(--gold);">' + I.alarm + '</span>' +
        '<span style="display: flex; flex-direction: column; gap: 4px; min-width: 0;"><span style="font-size: 15px; font-weight: 600; line-height: 22px;">Pengingat zakat</span><span class="caption" style="color: var(--ink-muted);">' + esc(v.remSum) + '</span></span><button class="hf-btn hf-btn-ghost" type="button" data-act="rem">Atur</button></div></section>';
      h += '<a href="#/harga" class="hf-card" style="text-decoration: none; color: var(--ink); gap: 4px;" aria-label="Harga acuan"><span class="label" style="color: var(--ink-muted);">' + esc(v.hargaLabel) + '</span><span style="font-size: 14px; line-height: 20px; font-variant-numeric: tabular-nums;">' + esc(v.hargaText) + '</span>' + (v.hargaUsd ? '<span class="hf-tot-usd">' + esc(v.hargaUsd) + '</span>' : '') +
        '<span style="font-size: 14px; font-weight: 600; color: var(--brand); display: inline-flex; align-items: center; gap: 4px; line-height: 20px;">Lihat harga terkini' + I.chev + '</span></a>';
    } else {
      h += '<section class="hf-card" style="padding: 24px 16px; gap: 12px; justify-items: center; text-align: center;" aria-label="Belum ada emas atau perak"><span style="width: 48px; height: 48px; border-radius: 999px; display: grid; place-items: center; background: var(--gold-soft); color: var(--gold);">' + I.coins + '</span>' +
        '<span class="heading">Belum ada emas atau perak</span><span style="font-size: 13px; line-height: 20px; color: var(--ink-muted);">Zakat dihitung dari emas dan perak. Catat saldo awalnya dulu.</span><a class="hf-btn hf-btn-primary hf-btn-block" href="#/saldo-awal" data-act="awal">Catat saldo awal</a></section>';
    }
    return h + v.cards.map(card).join('');
  }

  function hist(v) {
    return '<div style="display: flex; flex-direction: column; gap: 4px;"><p style="margin: 0; ' + TXT + '">Setiap haul yang berjalan atau selesai, beserta zakat yang sudah dibayar.</p></div>' + v.histGroups.map(function (g) {
      return '<section style="display: flex; flex-direction: column; gap: 8px;" aria-label="' + esc(g.t) + '"><span class="label" style="color: var(--ink-muted);">' + esc(g.t) + '</span><div class="hf-card" style="padding: 4px 16px; gap: 0;">' +
        g.rows.map(function (r) { return '<div class="hf-detail" style="grid-template-columns: minmax(0, 1fr) auto;"><div class="hf-detail-main"><span class="hf-detail-name">' + esc(r.a) + '</span><span class="hf-detail-meta">' + esc(r.m) + '</span></div><div class="hf-detail-figs"><span class="hf-detail-amount">' + esc(r.v) + '</span><span class="hf-figs-b is-lencana">' + (r.u ? '<span class="hf-tot-usd">' + esc(r.u) + '</span>' : '') + '<span class="' + r.bcls + '">' + esc(r.b) + '</span></span></div></div>'; }).join('') +
        (g.rows.length ? '' : '<p style="margin: 0; padding: 16px 0; font-size: 14px; color: var(--ink-muted); line-height: 20px;">' + esc(g.emptyText) + '</p>') + '</div></section>';
    }).join('');
  }

  function sheets(v) {
    var s = v.sheet, h = '';
    if (!s) return '';
    h += '<div class="hf-scrim" data-act="tutup"></div>';
    var blok = function (t, d, extra) { return '<div style="display: flex; flex-direction: column; gap: 4px;"><span style="font-size: 15px; font-weight: 600; line-height: 22px;">' + t + '</span><span style="' + TXT + '">' + esc(d) + '</span>' + (extra || '') + '</div>'; };
    if (s === 'info') h += '<section class="hf-sheet" role="dialog" aria-label="Nishob dan haul"><span aria-hidden="true" class="hf-sheet-handle"></span><span class="heading">Nishob dan haul</span>' +
      blok('Nishob', v.nisabInfo, '<a class="hf-tap" href="#/nishob" style="display: inline-flex; align-items: center; min-height: 44px; font-size: 14px; font-weight: 600; text-decoration: underline; align-self: flex-start; line-height: 20px;">Ubah nishob</a>') +
      blok('Haul', 'Harta bertahan di atas nishob selama 354 hari. Turun di bawahnya, hitungan diulang. Setelah bayar, haul baru mulai dari tanggal bayar.') +
      blok('Besar zakat', '2,5% dari harta saat haul selesai, dengan harga hari itu. Harga diambil otomatis.') +
      blok('Emas atau perak yang dipinjamkan', 'Selama dipinjamkan, tidak dihitung zakat dan mengurangi harta zakat. Bila sisa harta turun di bawah nishob, hitungan haul diulang. Setelah diterima kembali, dihitung lagi.') +
      '<button class="hf-btn hf-btn-block" type="button" data-act="tutup">Mengerti</button></section>';
    if (s === 'rem') h += '<section class="hf-sheet" role="dialog" aria-label="Pengingat zakat"><span aria-hidden="true" class="hf-sheet-handle"></span><div style="display: flex; flex-direction: column; gap: 4px;"><span class="heading">Pengingat zakat</span><span class="caption" style="color: var(--ink-muted);">' + esc(v.remCap) + '</span></div>' +
      '<div style="display: flex; flex-direction: column;" role="group" aria-label="Kapan diingatkan">' + v.remOpts.map(function (o, i) {
        return '<button type="button" role="checkbox" aria-checked="' + o.on + '" data-act="remtap" data-v="' + i + '" style="font: inherit; color: var(--ink); text-align: left; display: grid; grid-template-columns: minmax(0, 1fr) 22px; gap: 12px; align-items: center; min-height: 48px; padding: 8px 0; border: 0; border-top: 1px solid var(--line); background: transparent; cursor: pointer;"><span style="font-size: 15px; line-height: 24px;">' + esc(o.t) + '</span>' +
          '<span style="box-sizing: content-box; width: 22px; height: 22px; border-radius: 8px; border: 2px solid ' + (o.on ? 'var(--brand)' : 'var(--line-strong)') + '; background: ' + (o.on ? 'var(--brand)' : 'transparent') + '; display: grid; place-items: center; color: var(--surface);">' + (o.on ? I.chk : '') + '</span></button>';
      }).join('') + '</div><div style="padding: 12px; border-radius: 12px; background: var(--surface-sunken); display: flex; flex-direction: column; gap: 4px;"><span class="caption" style="color: var(--ink-muted);">Contoh di Beranda</span><span style="font-size: 13px; line-height: 20px;">' + esc(v.remSample) + '</span></div>' +
      '<button class="hf-btn hf-btn-primary hf-btn-block" type="button" data-act="remsave">Simpan pengingat</button></section>';
    if (s === 'bayar') h += bayar(v);
    if (s === 'pilih') h += '<section class="hf-sheet" role="dialog" aria-label="Pilih aset yang dikurangi" style="z-index: 22;"><span aria-hidden="true" class="hf-sheet-handle"></span><div style="display: flex; flex-direction: column; gap: 4px;"><span class="heading">Aset yang dikurangi</span><span class="caption" style="color: var(--ink-muted);">' + esc(v.pickCap) + '</span></div>' +
      '<div class="hf-card" style="padding: 0 16px; gap: 0;">' + v.pickOpts.map(function (o, i) {
        return '<button type="button" role="radio" aria-checked="' + o.on + '" data-act="pick" data-v="' + i + '" class="hf-detail" style="font: inherit; color: var(--ink); background: transparent; border: 0; text-align: left; align-items: center; grid-template-columns: minmax(0, 1fr) auto 22px; min-height: 56px; cursor: pointer;"><span style="display: flex; flex-direction: column;"><span style="font-size: 15px; font-weight: 600; line-height: 22px;">' + esc(o.n) + '</span><span class="caption" style="color: ' + (o.low ? 'var(--gold)' : 'var(--ink-muted)') + '; font-weight: 500;">' + esc(o.cap) + '</span></span>' +
          '<span style="font-size: 14px; font-weight: 600; font-variant-numeric: tabular-nums; line-height: 20px;">−' + esc(o.cut) + '</span>' + radio(o.on) + '</button>';
      }).join('') + '</div><button class="hf-btn hf-btn-primary hf-btn-block" type="button" data-act="pickdone">Pakai aset ini</button></section>';
    return h;
  }

  /* Label kolom jumlah dengan alih kecil IDR | USD (bentuknya sama dengan Harga beli di Catat). Tanpa kurs dolar: hanya Rupiah. */
  function jumlahLabel(v) {
    var ada = v.curs && v.curs.length;
    return '<div class="ct-lr ct-lt"><label for="zjml" class="label ct-m">Jumlah dibayar' + (ada ? '' : ' (Rp)') + '</label>' + (ada ? '<div class="hf-toggle ct-ct" role="group" aria-label="Mata uang">' + v.curs.map(function (c) {
      return '<button type="button" aria-pressed="' + (v.cur === c) + '" data-act="cur" data-v="' + c + '">' + c + '</button>'; }).join('') + '</div>' : '') + '</div>';
  }

  function bayar(v) {
    var h = '<section class="hf-sheet hf-sheet-flush" role="dialog" aria-label="Catat pembayaran zakat"><span aria-hidden="true" class="hf-sheet-handle" style="margin-bottom: 8px;"></span><div style="flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 0 16px 12px; display: flex; flex-direction: column; gap: 16px;">' +
      '<div style="display: flex; flex-direction: column; gap: 4px;"><span class="heading">Catat pembayaran zakat</span><span class="caption" style="color: var(--ink-muted);">' + esc(v.payTitle) + '</span></div>' +
      '<div role="radiogroup" aria-label="Dibayar dari" style="display: flex; flex-direction: column; gap: 8px;"><span class="label" style="color: var(--ink-muted);">Dibayar dari</span>' + v.srcOpts.map(function (o) {
        return '<button type="button" role="radio" aria-checked="' + o.on + '" data-act="src" data-v="' + o.k + '" style="font: inherit; display: grid; grid-template-columns: 22px minmax(0, 1fr); gap: 12px; align-items: start; padding: 12px 16px; border-radius: 12px; border: 1.5px solid ' + (o.on ? 'var(--brand)' : 'var(--line)') + '; background: ' + (o.on ? 'var(--brand-soft)' : 'var(--surface-raised)') + '; color: var(--ink); text-align: left; cursor: pointer;">' +
          '<span style="width: 22px; height: 22px; min-width: 22px; flex: none; aspect-ratio: 1 / 1; margin-top: 1px; border-radius: 999px; border: 2px solid ' + (o.on ? 'var(--brand)' : 'var(--line-strong)') + '; box-sizing: border-box; display: grid; place-items: center;"><span style="width: 10px; height: 10px; border-radius: 999px; background: ' + (o.on ? 'var(--brand)' : 'transparent') + ';"></span></span>' +
          '<span style="display: flex; flex-direction: column; gap: 4px;"><span style="font-size: 15px; line-height: 22px; font-weight: 600;">' + esc(o.t) + '</span><span style="font-size: 13px; line-height: 20px; color: var(--ink-muted);">' + esc(o.d) + '</span></span></button>';
      }).join('');
    if (v.fromAset) {
      h += '<button type="button" class="hf-select-btn" data-act="pickopen" aria-label="Pilih aset yang dikurangi" style="min-height: 68px; width: 100%; justify-content: space-between; padding: 14px 16px; gap: 12px;"><span style="display: flex; flex-direction: column; align-items: flex-start; text-align: left;"><span class="caption" style="color: var(--ink-muted);">Aset yang dikurangi</span><span style="font-size: 15px; font-weight: 600; line-height: 22px;">' + esc(v.pickName) + '</span></span>' + I.next + '</button>' +
        '<span class="caption" style="color: var(--ink-muted);">Berkurang ' + esc(v.pickCut) + ' dari saldo ' + esc(v.pickBal) + ', dinilai harga pasar hari ini.</span>';
      if (v.nearWarn) h += '<span style="font-size: 13px; line-height: 20px; padding: 10px 12px; border-radius: 12px; background: var(--gold-soft); color: var(--ink);">' + esc(v.nearTxt) + '</span>';
      if (v.belowWarn) h += '<span role="alert" style="font-size: 13px; line-height: 20px; padding: 10px 12px; border-radius: 12px; background: var(--gold-soft); color: var(--ink); border: 1.5px solid var(--gold-fill);"><b>Di bawah nishob.</b> ' + esc(v.belowTxt) + '</span>';
    }
    h += '</div><div style="display: flex; flex-direction: column; gap: 8px;">' + jumlahLabel(v) + '<input class="hf-input hf-input-num" id="zjml" data-in="amt" type="text" inputmode="decimal" value="' + esc(ui.amt != null ? ui.amt : v.payAmt) + '"><span class="caption" style="color: var(--ink-muted);">' + (v.payEq ? '<b class="hf-setara">' + esc(v.payEq) + '</b> ' : '') + esc(v.payCap) + '</span></div>' +
      '<div style="display: flex; flex-direction: column; gap: 8px;"><label for="ztgl" class="label" style="color: var(--ink-muted);">Tanggal bayar</label><input class="hf-input" id="ztgl" type="text" readonly value="' + esc(v.payDate) + '"></div>' +
      '<div style="display: flex; flex-direction: column; gap: 8px; padding: 12px; border-radius: 12px; background: var(--surface-sunken);"><span class="label">Setelah disimpan</span>' + v.afterLines.map(function (l) { return '<span class="caption" style="color: var(--ink-muted);">' + esc(l) + '</span>'; }).join('') + '</div>' +
      '</div><div style="flex: none; padding: 10px 16px calc(var(--safe-bottom) + 12px); border-top: 1px solid var(--line); background: var(--surface-raised);"><button class="hf-btn hf-btn-primary hf-btn-block" type="button" data-act="simpan"' + (ui.busy ? ' aria-busy="true"' : '') + '>Simpan pembayaran</button></div></section>';
    return h;
  }

  function html() {
    var v = M.vals(ui), back = BACKS[v.dari] || BACKS.alat, h = '';
    M.last = v;
    if (v.view !== 'hist') {
      h += '<div class="hf-head"><a href="' + back[1] + '" data-back style="align-self: flex-start; display: inline-flex; align-items: center; gap: 4px; min-height: 44px; font-size: 15px; font-weight: 600; text-decoration: none; line-height: 22px;">' + BACK + esc(back[0]) + '</a>' +
        '<header style="display: flex; justify-content: space-between; align-items: center; gap: 12px;"><h1 class="title" style="margin: 0;">Zakat mal</h1><button class="hf-btn hf-btn-sm" type="button" aria-label="Riwayat haul dan pembayaran" data-act="hist" style="flex: none;">' + I.hist + 'Riwayat haul</button></header>' +
        '<div style="display: flex; flex-wrap: wrap; gap: 8px;" role="group" aria-label="Anggota">' + v.members.map(function (m) { return '<button class="hf-chip" type="button" aria-pressed="' + (v.zM === m) + '" data-act="zm" data-v="' + esc(m) + '">' + esc(m) + '</button>'; }).join('') + '</div></div>';
    } else {
      h += '<div class="hf-head"><button type="button" data-act="main" style="font: inherit; align-self: flex-start; display: inline-flex; align-items: center; gap: 4px; min-height: 44px; font-size: 15px; font-weight: 600; color: var(--brand); background: transparent; border: 0; padding: 0; cursor: pointer; line-height: 22px;">' + BACK + 'Zakat</button><h1 class="title" style="margin: 0;">Riwayat haul</h1></div>';
    }
    h += '<main class="hf-scroll" style="flex: 1; min-height: 0; overflow-y: auto; padding: 16px 16px calc(var(--safe-bottom) + 24px); display: flex; flex-direction: column; gap: 16px;">' + (v.view === 'hist' ? hist(v) : main(v)) + '</main>';
    h += sheets(v);
    if (v.toast) h += '<div class="hf-toast" role="status"><span>' + esc(v.toastTxt) + '</span>' + (v.undo === false ? '' : '<button class="hf-btn hf-btn-sm hf-btn-on-ink" type="button" data-act="urung" style="flex: none;">Urungkan</button>') + '</div>';
    return h;
  }

  function paint() { if (!root.HF.listen.mine(elRef, tok)) return; root.HF.morph(elRef, html()); }
  function toastLater() { clearTimeout(toastT); toastT = setTimeout(function () { ui.toast = false; ui.msg = ''; paint(); }, 5000); }

  var A = {
    zm: function (v) { ui.zM = v; ui.amt = null; ui.cur = null; ui.pick = undefined; },
    hist: function () { ui.view = 'hist'; }, main: function () { ui.view = 'main'; },
    info: function () { ui.sheet = 'info'; }, rem: function () { ui.sheet = 'rem'; ui.remEdit = (M.last.rem || []).slice(); },
    tutup: function () { if (ui.sheet === 'rem' && ui.remEdit) ui.rem = ui.remEdit; ui.sheet = null; ui.remEdit = null; },
    remtap: function (i) { var r = (ui.rem || M.last.rem).slice(); r[+i] = !r[+i]; ui.rem = r; },
    remsave: function () {
      ui.sheet = null; var r = ui.rem || M.last.rem;
      if (M.on && M.on.pengingat) Promise.resolve(M.on.pengingat(r)).catch(function (e) { ui.rem = ui.remEdit; ui.toast = true; ui.msg = 'Pengingat belum tersimpan. ' + ((e && e.message) || ''); paint(); toastLater(); });
    },
    bayar: function () { ui.sheet = 'bayar'; ui.amt = null; ui.cur = null; },
    cur: function (c) { if (c === M.last.cur) return; if (ui.amt != null) ui.amt = M.last.payLain; ui.cur = c; }, // jumlah yang sudah diketik ikut dihitung ulang
    src: function (k) { ui.src = k; }, pickopen: function () { ui.sheet = 'pilih'; }, pick: function (i) { ui.pick = +i; }, pickdone: function () { ui.sheet = 'bayar'; },
    awal: function () { if (M.on && M.on.saldoAwal) M.on.saldoAwal(); },
    simpan: function () {
      if (!M.on || !M.on.bayar) { ui.sheet = null; ui.paid = true; ui.toast = true; return; } // data contoh: seperti board
      if (ui.busy) return;
      ui.busy = true;
      Promise.resolve(M.on.bayar(ui)).then(function (r) {
        ui.busy = false; ui.sheet = null; ui.toast = true; ui.lastBayar = r && r.bayar_id; ui.msg = ''; ui.amt = null; paint(); toastLater();
      }).catch(function (e) { ui.busy = false; ui.toast = true; ui.msg = (e && e.message) || 'Pembayaran belum tersimpan. Coba lagi.'; paint(); toastLater(); });
    },
    urung: function () {
      if (!M.on || !M.on.batal) { ui.paid = false; ui.toast = false; return; }
      var id = ui.lastBayar; ui.toast = false;
      if (id) Promise.resolve(M.on.batal(id)).then(paint).catch(function (e) { ui.toast = true; ui.msg = (e && e.message) || 'Belum bisa diurungkan.'; paint(); toastLater(); });
    }
  };

  /** m = { vals(ui) -> nilai tampilan, ui?, on?: { bayar(ui) -> Promise<{bayar_id}>, batal(id), pengingat(bools), saldoAwal() } }. */
  function mount(el, m) {
    M = m; elRef = el; ui = Object.assign({}, m.ui || {});
    el.innerHTML = html();
    root.HF.listen.reset(el); tok = root.HF.listen.own(el);
    root.HF.listen.on(el, 'click', function (e) {
      var t = e.target.closest('[data-act]'); if (!t || !el.contains(t) || t.disabled) return;
      var a = A[t.getAttribute('data-act')]; if (!a) return;
      if (t.tagName !== 'A') e.preventDefault();
      a(t.getAttribute('data-v')); paint();
    });
    root.HF.listen.on(el, 'input', function (e) { if (e.target.getAttribute && e.target.getAttribute('data-in') === 'amt') { ui.cur = M.last.cur; ui.amt = e.target.value; paint(); } });
  }
  /** Data berubah (mis. pembayaran tersimpan atau diurungkan di server): gambar ulang di tempat. */
  function refresh() { paint(); }

  root.HF = root.HF || {};
  root.HF.zakatScreen = { mount: mount, refresh: refresh };
})(typeof globalThis !== 'undefined' ? globalThis : this);
