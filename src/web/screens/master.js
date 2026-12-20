/* Anggota dan Lokasi (board 12-Anggota*, 13-Lokasi*): daftar, form tambah/ubah (HF.setupForm, sama dengan Setup), lembar Hapus, toast.
   Data dan teks di HF.master (engine); berkas ini hanya HTML dan interaksi. Tampilan berubah dulu, server menyusul; gagal = dibatalkan. */
(function (root) {
  'use strict';
  var tok = 0; // tanda pemilik #app (HF.listen.own): timer dan jawaban server tidak menggambar bila layar sudah berganti
  var esc = root.HF.setupForm.esc, SF = root.HF.setupForm, Mx = root.HF.master;
  var SV = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  var BACK = '<svg ' + SV + ' width="20" height="20"><path d="m15 18-6-6 6-6"></path></svg>';
  var CHEV = '<svg ' + SV + ' width="16" height="16" style="color: var(--ink-muted);"><path d="m9 18 6-6-6-6"></path></svg>';
  var M, ui, elRef = null, toastT = null, tmp = 0;

  function idKey() { return M.data.kind === 'anggota' ? 'anggota_id' : 'lokasi_id'; }
  function row(r, i) {
    return '<div style="border-top: ' + (i ? '1px solid var(--line)' : 'none') + ';"><button type="button" class="hf-detail" data-act="ubah" data-i="' + i + '" style="font: inherit; color: var(--ink); background: transparent; text-align: left; cursor: pointer; width: 100%; align-items: center; grid-template-columns: minmax(0, 1fr) auto 16px; min-height: 56px; box-sizing: border-box; border: 0;">' +
      '<span style="display: flex; flex-direction: column; min-width: 0;"><span style="font-size: 15px; line-height: 22px; font-weight: 500; color: var(--ink);">' + esc(r.a) + '</span><span class="caption" style="color: var(--ink-muted);">' + esc(r.sub) + '</span></span><span class="hf-share"></span>' + CHEV + '</button></div>';
  }

  /** Lembar kecil Hapus (board hapus-ditolak, hapus-konfirmasi). */
  function hapusHtml(h) {
    return '<div class="hf-scrim" data-act="tutup" data-k="hapus"></div><section class="hf-sheet hf-sheet-flush" role="dialog" data-k="hapus" aria-label="' + esc(h.title) + '"><span aria-hidden="true" class="hf-sheet-handle" style="margin-bottom: 8px;"></span>' +
      '<div class="su-fm-body"><div class="su-fm-head"><span class="heading">' + esc(h.title) + '</span><span class="su-fm-desc">' + esc(h.desc) + '</span></div></div>' +
      '<div class="su-fm-foot"><button class="hf-btn hf-btn-primary hf-btn-block" type="button" data-act="' + (h.ditolak ? 'tutup' : 'hapus-ya') + '"' + (h.ditolak ? '' : ' style="background: var(--loss); border-color: var(--loss); color: var(--surface);"') + '>' + esc(h.primary) + '</button>' +
      (h.batal ? '<button class="hf-btn hf-btn-ghost hf-btn-block" type="button" data-act="tutup" style="color: var(--brand);">' + esc(h.batal) + '</button>' : '') + '</div></section>';
  }

  function html() {
    var d = M.data, c = Mx.COPY[d.kind], h = '';
    h += '<div class="hf-head"><a href="#/alat" data-back style="align-self: flex-start; display: inline-flex; align-items: center; gap: 4px; min-height: 44px; font-size: 15px; font-weight: 600; text-decoration: none; line-height: 22px;">' + BACK + 'Alat</a><h1 class="title" style="margin: 0;">' + c.title + '</h1></div>';
    h += '<main class="hf-scroll" style="flex: 1; min-height: 0; overflow-y: auto; padding: 16px 16px 24px; display: flex; flex-direction: column; gap: 16px;"><div style="display: flex; flex-direction: column; gap: 8px;"><p style="margin: 0; font-size: 14px; line-height: 20px; color: var(--ink-muted);">' + c.intro + '</p></div>' +
      '<section style="display: flex; flex-direction: column; gap: 8px;" aria-label=""><div class="hf-card" style="padding: 0 16px; gap: 0;">' + d.rows.map(row).join('') + '</div></section></main>';
    h += '<footer style="flex: none; padding: 12px 16px calc(var(--safe-bottom) + 12px); display: flex; flex-direction: column; gap: 8px; background: var(--surface-raised); border-top: 1px solid var(--line);"><button class="hf-btn hf-btn-primary hf-btn-block" type="button" data-act="tambah">' + c.cta + '</button></footer>';
    if (ui.fm) h += SF.render(ui.fm);
    else if (ui.hapus != null && d.rows[ui.hapus]) h += hapusHtml(Mx.hapusSheet(d.kind, d.rows[ui.hapus]));
    if (ui.toast) h += '<div class="hf-toast" role="status" style="--toast-bottom: calc(var(--safe-bottom) + 89px);">' + esc(ui.toast) + '</div>';
    return h;
  }

  function paint() { if (!root.HF.listen.mine(elRef, tok)) return; root.HF.morph(elRef, html()); }
  function say(t) { ui.toast = t; clearTimeout(toastT); toastT = setTimeout(function () { ui.toast = ''; if (elRef) paint(); }, 4000); }
  function swap(id, rec) { M.data.rows = M.data.rows.reduce(function (o, r) { if (r.id !== id) o.push(r); else if (rec) o.push(rec); return o; }, []); }
  function mkRow(rec) { // baris dari catatan server/form; ringkasan aset tidak berubah oleh tambah/ubah
    var ang = M.data.kind === 'anggota', old = M.data.rows.filter(function (r) { return r.id === rec[idKey()]; })[0], n = old ? old.n : 0, rw = old ? old.riwayat : false;
    var tail = old ? old.sub.slice(old.sub.indexOf(' · ') + 3) : (ang ? 'Belum ada aset' : 'belum dipakai');
    return { id: rec[idKey()], a: rec.nama, n: n, riwayat: rw, rec: rec, sub: (ang ? rec.hubungan : rec.jenis) + ' · ' + tail };
  }
  var SYNC = 'Google Sheet tidak merespons. ';
  function formError(e) {
    if (/^Sudah ada/.test(e.message)) return { title: 'Nama sudah dipakai', text: e.message.replace(/"/g, '') + ' Ganti nama, lalu simpan lagi.', retry: false };
    return { title: 'Belum tersimpan', text: SYNC + 'Periksa koneksi internet, lalu ketuk Coba lagi. Isian Anda tidak hilang.', retry: true };
  }

  function openForm(mode, i) {
    var ang = M.data.kind === 'anggota', r = mode === 'ubah' ? M.data.rows[i] : null, rec = r && r.rec, owner = ang && (mode === 'tambah' ? M.data.rows.length === 0 : !!rec.is_pengelola), pre = ui.formPre || M.data.pre || {};
    ui.fm = { k: M.data.kind, mode: mode, owner: owner, name: r ? r.a : '', id: r ? r.id : null, old: rec || null, at: i, pk: null, error: null, busy: false,
      v: rec ? { nama: rec.nama, rel: rec.hubungan, jenis: rec.jenis } : Object.assign({ nama: '', rel: '', jenis: '' }, pre),
      sec: mode === 'ubah' && !owner ? Mx.COPY[M.data.kind].hapus : null };
  }
  function save() {
    var fm = ui.fm, ang = fm.k === 'anggota', nama = fm.v.nama.trim(), rec, p, on = M.on || {};
    if (fm.mode === 'tambah') {
      rec = ang ? { anggota_id: 'tmp-' + (++tmp), nama: nama, hubungan: fm.owner ? 'Diri sendiri' : fm.v.rel, is_pengelola: fm.owner, aktif: true } : { lokasi_id: 'tmp-' + (++tmp), nama: nama, jenis: fm.v.jenis, aktif: true };
      M.data.rows = M.data.rows.concat([mkRow(rec)]);
      p = on.tambah ? on.tambah(ang ? { nama: nama, hubungan: fm.v.rel } : { nama: nama, jenis: fm.v.jenis }) : Promise.resolve(rec);
    } else {
      rec = Object.assign({}, fm.old, ang ? { nama: nama, hubungan: fm.old.is_pengelola ? fm.old.hubungan : fm.v.rel } : { nama: nama, jenis: fm.v.jenis });
      var was = M.data.rows.filter(function (r) { return r.id === fm.id; })[0]; swap(fm.id, null); M.data.rows.splice(fm.at, 0, mkRowWith(rec, was));
      p = on.ubah ? on.ubah(fm.id, ang ? { nama: nama, hubungan: fm.v.rel } : { nama: nama, jenis: fm.v.jenis }) : Promise.resolve(rec);
    }
    var tid = rec[idKey()]; ui.fm = null; say(fm.mode === 'tambah' ? nama + ' ditambahkan' : Mx.COPY[fm.k].ubah); paint();
    p.then(function (r) { if (r && r[idKey()]) { var cur = M.data.rows.filter(function (x) { return x.id === tid; })[0]; if (cur) { cur.id = r[idKey()]; cur.rec = r; } } })
      .catch(function (e) {
        if (fm.mode === 'tambah') swap(tid, null); else { swap(fm.id, null); M.data.rows.splice(fm.at, 0, mkRowWith(fm.old, was)); }
        ui.toast = ''; fm.busy = false; fm.error = formError(e); ui.fm = fm; paint();
      });
  }
  function mkRowWith(rec, was) { var ang = M.data.kind === 'anggota'; return { id: rec[idKey()], a: rec.nama, n: was.n, riwayat: was.riwayat, rec: rec, sub: (ang ? rec.hubungan : rec.jenis) + was.sub.slice(was.sub.indexOf(' · ')) }; }
  function hapusYa() {
    var i = ui.hapus, r = M.data.rows[i], h = Mx.hapusSheet(M.data.kind, r), on = M.on || {};
    swap(r.id, null); ui.hapus = null; say(h.toast); paint();
    (on.hapus ? Promise.resolve(on.hapus(r.id)) : Promise.resolve()).catch(function () { M.data.rows.splice(i, 0, r); say('Belum tersimpan. ' + SYNC + 'Ulangi penghapusan tadi.'); paint(); });
  }
  function syncSave() {
    var v = ui.fm.v, ok = !!String(v.nama).trim() && (ui.fm.k === 'anggota' ? (ui.fm.owner || !!v.rel) : !!v.jenis), b = elRef.querySelector('[data-act="fm-save"]'); if (b) b.disabled = !ok;
  }

  var A = {
    tambah: function () { openForm('tambah'); },
    ubah: function (t) { var i = +t.getAttribute('data-i'); if (String(M.data.rows[i].id).indexOf('tmp-') === 0) return; openForm('ubah', i); },
    tutup: function () { ui.fm = null; ui.hapus = null; },
    'fm-close': function () { ui.fm = null; },
    'fm-save': function () { if (!t0(ui.fm)) return; save(); },
    'fm-sec': function () { ui.hapus = ui.fm.at; ui.fm = null; },
    'hapus-ya': function () { hapusYa(); },
    sel: function (t) { var k = t.getAttribute('data-key'); ui.fm.pk = ui.fm.pk === k ? null : k; },
    opt: function (t) { ui.fm.v[ui.fm.pk] = t.getAttribute('data-val'); ui.fm.pk = null; }
  };
  function t0(fm) { var v = fm.v; return !!String(v.nama).trim() && (fm.k === 'anggota' ? (fm.owner || !!v.rel) : !!v.jenis); }

  /** m = { data: { kind, rows }, ui?, on?: { tambah, ubah, hapus }, real }. */
  function mount(el, m) {
    M = m; elRef = el; ui = Object.assign({ fm: null, hapus: null, toast: '' }, m.ui || {});
    if (ui.form) { var f = ui.form; delete ui.form; ui.formPre = f.v; openForm(f.mode, f.at); delete ui.formPre; }
    el.innerHTML = html();
    root.HF.listen.reset(el); tok = root.HF.listen.own(el);
    root.HF.listen.on(el, 'click', function (e) {
      var t = e.target.closest('[data-act]'); if (!t || !el.contains(t) || t.disabled) return;
      var a = A[t.getAttribute('data-act')]; if (!a) return;
      a(t); paint();
    });
    root.HF.listen.on(el, 'input', function (e) {
      var key = e.target.getAttribute && e.target.getAttribute('data-in'); if (!key || !ui.fm) return;
      ui.fm.v[key] = e.target.value; syncSave();
    });
  }

  root.HF = root.HF || {};
  root.HF.masterScreen = { mount: mount };
})(typeof globalThis !== 'undefined' ? globalThis : this);
