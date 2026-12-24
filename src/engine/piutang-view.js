/**
 * Piutang dari data nyata: nilai tampilan untuk src/web/screens/piutang.js, bentuk sama dengan HF.piutangDemo.vals (board 18-Piutang).
 * Status, jadwal, tunggakan dari HF.piutang.status. ui = keadaan layar (view, sel, sheet, filter, F, pk, cal, toast).
 * Juga kalender pilih tanggal (`cal`) yang dipakai data contoh dan nyata.
 */
(function (root) {
  'use strict';
  var MN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  var MFULL = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  var CH = [['Bulan depan', 1], ['3 bulan lagi', 3], ['6 bulan lagi', 6], ['1 tahun lagi', 12]];
  function H() { return root.HF; }
  function arr(iso) { var p = String(iso).split('-'); return [+p[0], +p[1] - 1, +p[2]]; }
  function iso(a) { return a[0] + '-' + ('0' + (a[1] + 1)).slice(-2) + '-' + ('0' + a[2]).slice(-2); }
  function fmtD(a) { return a[2] + ' ' + MN[a[1]] + ' ' + a[0]; }
  function tgl(s) { return s ? fmtD(arr(String(s).slice(0, 10))) : ''; }
  function dim(y, mo) { return new Date(y, mo + 1, 0).getDate(); }
  function plusM(sd, i) { var t = sd[1] + i, y = sd[0] + Math.floor(t / 12), mo = ((t % 12) + 12) % 12; return [y, mo, Math.min(sd[2], dim(y, mo))]; }

  /** Kalender pilih tanggal: calS = { key, y, m (0-11), pick [y,m,d] }, cic = cicilan, today = [y, m, d]. */
  function cal(calS, cic, today) {
    var cy = calS.y, cm = calS.m, lead = (new Date(cy, cm, 1).getDay() + 6) % 7, nd = dim(cy, cm), pk2 = calS.pick;
    var isP = function (n) { return pk2 && pk2[0] === cy && pk2[1] === cm && pk2[2] === n; };
    var isPast = function (n) { return new Date(cy, cm, n) <= new Date(today[0], today[1], today[2]); };
    var days = []; for (var k = 0; k < 42; k++) { var n = k - lead + 1, real = n >= 1 && n <= nd; days.push({ n: real ? n : '', vis: real ? 'visible' : 'hidden', on: !!(real && isP(n)), off: !real || isPast(n), ring: real && cy === today[0] && cm === today[1] && n === today[2] ? 'inset 0 0 0 1.5px var(--brand)' : 'none' }); }
    return { title: cic ? 'Pilih tanggal mulai melunasi' : 'Pilih tanggal jatuh tempo', desc: cic ? 'Cicilan pertama jatuh tempo di tanggal ini, lalu tiap bulan di tanggal yang sama.' : 'Tanggal peminjam membayar sekaligus.',
      month: MFULL[cm] + ' ' + cy, wdays: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'], prevOff: cy === today[0] && cm === today[1], nextOff: cy >= today[0] + 5, days: days,
      note: cic && pk2 && pk2[2] > 28 ? 'Di bulan yang lebih pendek, jatuh tempo mundur ke tanggal terakhir bulan itu.' : 'Hari ini ' + fmtD(today) + '. Pilih tanggal setelahnya.',
      btnOff: !pk2, btn: pk2 ? 'Pakai ' + fmtD(pk2) : 'Pilih satu tanggal' };
  }
  function hariIniDari(s) {
    var d = String(s.serverWaktu || '').slice(0, 10); if (/^\d{4}-\d{2}-\d{2}$/.test(d)) return d;
    var n = new Date(); return n.getFullYear() + '-' + ('0' + (n.getMonth() + 1)).slice(-2) + '-' + ('0' + n.getDate()).slice(-2);
  }

  function fromState(s, ui, opt) {
    ui = ui || {}; opt = opt || {};
    var F0 = H().format, Pu = H().piutang, V = H().valuation, B = H().beranda, C = H().catalog, Lg = H().ledger, D = H().dates;
    var hariIni = opt.hariIni || hariIniDari(s), TODAY = arr(hariIni);
    var A = {}; (s.aset || []).forEach(function (a) { A[a.aset_id] = a; });
    var ang = {}, lok = {}; (s.anggota || []).forEach(function (m) { ang[m.anggota_id] = m.nama; }); (s.lokasi || []).forEach(function (l) { lok[l.lokasi_id] = l.nama; });
    var trx = (s.transaksi || []).filter(function (t) { return !t.status || t.status === 'aktif'; });
    var hp = B.hargaPerkiraan(s, trx);
    var lab = function (a) { return !a ? '?' : a.sumber_harga === 'manual' ? a.nama : (a.bentuk === 'Fisik' ? a.nama + ' fisik' : a.simbol); };
    var kas = function (a) { return !!a && a.sumber_harga === 'tetap'; }; // Rupiah: nilainya tetap, tanpa "× Rp 1"
    var unitOf = function (a) { return !a ? '' : a.satuan === 'gram' ? 'g' : a.sumber_harga === 'tetap' ? 'Rp' : a.simbol || a.satuan; };
    var nf = function (v, a) { var u = unitOf(a); if (u === 'Rp') return F0.rupiah(v); return F0.number(+(+v).toFixed(a && a.kelas === 'Crypto' && v < 1 ? 4 : 3)) + (u === 'g' ? ' g' : ' ' + u); };
    var usd = function (v) { return root.HF.format.dolar(v, hp.kurs); };
    var price = function (a) { var h = a ? V.hargaIdr(a, hp.prices, hp.kurs) : null; return h > 0 ? h : null; };
    var rp = function (v) { return v == null || isNaN(v) ? '—' : F0.rupiah(v); };
    var zak = function (a) { return !!(a && (a.kategori_zakat || C.zakatKategori(a))); };

    var items = (s.piutang || []).filter(function (p) { return p.status !== 'dihapus'; }).map(function (p) {
      var a = A[p.aset_id], st = Pu.status(p, s.transaksi || [], hariIni), h = price(a), mulai = (trx.filter(function (t) { return t.jenis === 'Pinjamkan' && t.link_id === p.piutang_id; })[0] || {}).tanggal || String(p.dibuat_pada || '').slice(0, 10);
      var next = st.berikutnya, due = next ? D.diffDays(next.tanggal, hariIni) : null;
      return { p: p, a: a, st: st, h: h, mulai: mulai, due: due, closed: st.lunas || p.status === 'lunas' };
    });
    var bOf = function (it) { return it.closed ? ['Lunas', 'hf-badge hf-badge-brand'] : it.st.terlambat ? ['Terlambat', 'hf-badge hf-badge-loss'] : it.due !== null && it.due <= 7 ? [it.due === 0 ? 'Jatuh tempo hari ini' : 'Jatuh tempo ' + it.due + ' hari', 'hf-badge hf-badge-gold'] : ['Aktif', 'hf-badge']; };
    var filter = ui.filter || 'aktif', open = items.filter(function (x) { return !x.closed; });
    var shown = items.filter(function (x) { return filter === 'lunas' ? x.closed : !x.closed; }).sort(function (x, y) { return (y.st.terlambat - x.st.terlambat) || ((x.due == null ? 1e9 : x.due) - (y.due == null ? 1e9 : y.due)); });
    var rows = shown.map(function (it) { var b = bOf(it); return { id: it.p.piutang_id, n: it.p.peminjam_nama, sub: 'Dari ' + (ang[it.p.pemberi_anggota_id] || '?') + ' · ' + lab(it.a) + ' · sisa ' + nf(it.st.sisa, it.a) + (it.st.tunggakan > 0 ? ' · tunggakan ' + nf(it.st.tunggakan, it.a) : ''), v: it.h ? rp(it.st.sisa * it.h) : '—', b: b[0], bcls: b[1] }; });
    var lateOpen = open.filter(function (x) { return x.st.terlambat; });
    var view = ui.view || 'list', cur = items.filter(function (x) { return x.p.piutang_id === ui.sel; })[0] || items[0];
    var d = null, payInit = {}, planInit = {};
    if (cur) {
      var p = cur.p, a = cur.a, st = cur.st, own = ang[p.pemberi_anggota_id] || '?', done = cur.closed, js = st.jadwal, b = bOf(cur);
      var nextI = -1; js.some(function (c, i) { if (c.status !== 'lunas') { nextI = i; return true; } return false; });
      var lateN = js.filter(function (c) { return c.status === 'terlambat'; }).length;
      d = { n: p.peminjam_nama, valLabel: done ? 'Sudah lunas' : 'Nilai sisa hari ini', val: done ? rp(cur.h ? p.jumlah_pokok * cur.h : null) : rp(cur.h ? st.sisa * cur.h : null), usd: cur.h ? usd((done ? +p.jumlah_pokok : st.sisa) * cur.h) : '',
        valCap: done ? 'Seluruh ' + nf(p.jumlah_pokok, a) + ' sudah kembali.' : kas(a) ? nf(st.sisa, a) + '. Dalam Rupiah, nilainya tetap.' : nf(st.sisa, a) + (cur.h ? ' × ' + rp(cur.h) + (unitOf(a) === 'g' ? ' per gram' : '') : '') + '. Mengikuti harga terbaru, dinilai ulang saat dicicil atau dilunasi.',
        b: b[0], bcls: b[1], bNote: done ? '' : st.terlambat ? 'Tanpa denda' : 'Pengingat 3 hari sebelum jatuh tempo',
        facts: [['Peminjam', p.peminjam_nama], ['Pemberi pinjaman', own], p.catatan ? ['Catatan', p.catatan] : null, ['Aset dipinjamkan', lab(a) + ' · ' + (lok[p.lokasi_id] || '?')], ['Jumlah dipinjamkan', nf(p.jumlah_pokok, a) + ' · ' + tgl(cur.mulai)],
          ['Rencana pelunasan', done && p.mulai_atau_jatuh_tempo ? (p.cara === 'cicilan' && +p.jumlah_cicilan > 1 ? p.jumlah_cicilan + ' cicilan · mulai ' : 'Sekali bayar · ') + tgl(String(p.mulai_atau_jatuh_tempo).slice(0, 10)) : js.length > 1 ? js.length + ' cicilan · mulai ' + tgl(js[0].tanggal) : 'Sekali bayar · ' + tgl((js[0] || {}).tanggal)], ['Sudah diterima', nf(st.terbayar, a)], ['Sisa', nf(st.sisa, a)], st.tunggakan > 0 ? ['Tunggakan', nf(st.tunggakan, a)] : null]
          .filter(Boolean).map(function (x) { return { k: x[0], v: x[1] }; }),
        hasLate: st.tunggakan > 0 && !done, lateT: 'Tunggakan ' + nf(st.tunggakan, a) + ' · ' + rp(cur.h ? st.tunggakan * cur.h : null), lateD: lateN + ' cicilan lewat jatuh tempo, ' + (lateN > 1 ? 'dan cicilan berikutnya ikut terlambat bila belum dibayar. ' : '') + 'Tidak ada denda. Pembayaran yang masuk melunasi cicilan paling lama lebih dulu.',
        schedT: js.length > 1 ? 'Jadwal cicilan' : 'Jatuh tempo',
        sched: js.map(function (c, i) { return { d: tgl(c.tanggal), q: nf(c.jumlah, a), b: c.status === 'lunas' ? 'Diterima' : c.status === 'terlambat' ? 'Terlambat ' + D.diffDays(hariIni, c.tanggal) + ' hari' : (i === nextI ? 'Berikutnya' : 'Menunggu'), bcls: c.status === 'lunas' ? 'hf-badge hf-badge-brand' : c.status === 'terlambat' ? 'hf-badge hf-badge-loss' : (i === nextI ? 'hf-badge hf-badge-gold' : 'hf-badge') }; }),
        zakat: !zak(a) ? lab(a) + ' tidak dihitung zakat mal, jadi piutang ini tidak memengaruhi zakat.' : 'Selama dipinjamkan, ' + lab(a) + ' ini tidak dihitung zakat dan mengurangi harta zakat ' + own + '. Setelah diterima kembali, otomatis dihitung lagi.' };
      var sisaN = js.filter(function (c) { return c.status !== 'lunas'; }).length, nx = js[nextI < 0 ? 0 : nextI] || { jumlah: 0 };
      payInit = { got: F0.number(+(+(nx.sisa != null ? nx.sisa : nx.jumlah)).toFixed(8)), lok: null };
      planInit = { pm: sisaN > 1 ? 'cicil' : 'sekali', pn: String(Math.max(1, sisaN)), pst: 0, pnote: p.catatan || '' };
    }

    // Lembar
    var members = (s.anggota || []).filter(function (m) { return m.aktif !== false && m.aktif !== 'tidak'; }), lokasi = (s.lokasi || []).filter(function (l) { return l.aktif !== false && l.aktif !== 'tidak'; });
    var bal = Lg.balances(trx), OWN = {};
    members.forEach(function (m) { OWN[m.anggota_id] = []; });
    Object.keys(bal).forEach(function (k) { var q = Lg.parseKey(k); if (bal[k] > 1e-12 && OWN[q.anggota_id] && A[q.aset_id] && lok[q.lokasi_id]) OWN[q.anggota_id].push({ a: A[q.aset_id], lokasi_id: q.lokasi_id, q: bal[k] }); });
    var sheet = ui.sheet || null, pk = ui.pk || null;
    var F = Object.assign({ nama: '', note: '', st: 0, std: null, pm: 'cicil', pn: '2', pst: 0, pstd: null, pnote: '', a: 0, qty: '', mode: 'sekali', n: '5', lok: null, own: 0, got: '' }, ui.F || {});
    var startOf = function (key) { return F[key] === 'x' && F[key + 'd'] ? F[key + 'd'] : plusM(TODAY, CH[F[key] || 0][1]); };
    var num = function (x) { var v = H().angka.nilai(String(x || '')); return isNaN(v) ? 0 : v; };
    var selField = function (key, l, ph, vtxt, opts, hint) { return { kind: 'sel', key: key, l: l, sv: vtxt || ph, has: !!vtxt, open: pk === key, opts: opts, hint: hint || '' }; };
    var inField = function (key, l, v, ph, im, cls, hint) { return { kind: 'in', key: key, l: l, v: v, ph: ph, im: im, cls: cls, hint: hint || '' }; };
    var startField = function (key, l, hint) { var v = F[key], chips = CH.map(function (c, i) { return { l: c[0], cal: false, pressed: v === i, i: i }; }); chips.push({ l: v === 'x' ? fmtD(startOf(key)) : 'Pilih tanggal', cal: true, pressed: v === 'x', i: 'x' }); return { kind: 'start', key: key, l: l, chips: chips, hint: hint }; };
    var seg = function (key, l, v2) { return { kind: 'seg', key: key, l: l, segs: [['sekali', 'Sekali bayar'], ['cicil', 'Cicilan']].map(function (x) { return { k: x[0], l: x[1], pressed: v2 === x[0] }; }), hint: '' }; };
    var form = null, req = null, okToast = '';
    if (sheet === 'add') {
      var om = members[F.own] || members[0] || {}, own2 = om.nama || '', HOLD = OWN[om.anggota_id] || [], ai = Math.min(F.a, Math.max(0, HOLD.length - 1)), ho = HOLD[ai];
      var qn = num(F.qty), nc = Math.max(1, parseInt(F.n, 10) || 1), over = !!ho && qn > ho.q + 1e-12, sd = startOf('st'), an = ho ? lab(ho.a) : '', al = ho ? lok[ho.lokasi_id] : '';
      var fields = [inField('nama', 'Nama peminjam', F.nama, 'Contoh: Pak Rahman', 'text', 'hf-input'),
        selField('own', 'Pemberi pinjaman (pemilik aset)', 'Pilih anggota', own2, members.map(function (x) { return { l: x.nama, sub: (OWN[x.anggota_id] || []).length + ' aset bisa dipinjamkan', sel: om === x }; }), 'Aset anggota ini yang keluar, dan cicilannya kembali ke anggota ini.'),
        selField('a', 'Aset milik ' + own2, 'Pilih aset', ho ? an + ' · ' + al : '', HOLD.map(function (h2, i) { return { l: lab(h2.a) + ' · ' + lok[h2.lokasi_id], sub: 'Saldo ' + nf(h2.q, h2.a), sel: ai === i }; })),
        inField('qty', 'Jumlah (' + (ho ? unitOf(ho.a) : 'unit') + ')', F.qty, ho && kas(ho.a) ? 'Contoh: 1.000.000' : 'Contoh: 5', 'decimal', 'hf-input hf-input-num', !ho ? own2 + ' belum punya aset yang bisa dipinjamkan.' : over ? 'Melebihi saldo ' + own2 + ' di ' + al + ': ' + nf(ho.q, ho.a) + '.' : 'Saldo ' + an + ' milik ' + own2 + ' di ' + al + ': ' + nf(ho.q, ho.a) + '.'),
        seg('mode', 'Cara pelunasan', F.mode)];
      if (F.mode === 'cicil') fields.push(inField('n', 'Jumlah cicilan (bulanan)', F.n, 'Contoh: 5', 'numeric', 'hf-input hf-input-num', qn && ho ? 'Tiap cicilan ' + nf(qn / nc, ho.a) + ', jatuh tempo tiap bulan.' : 'Jumlah per cicilan dihitung otomatis.'));
      fields.push(startField('st', F.mode === 'cicil' ? 'Mulai melunasi' : 'Jatuh tempo', F.mode === 'cicil' ? 'Cicilan pertama jatuh tempo ' + fmtD(sd) + ', lalu tiap bulan di tanggal yang sama.' : 'Tanggal peminjam membayar sekaligus: ' + fmtD(sd) + '.'));
      fields.push(inField('note', 'Catatan (opsional)', F.note, 'Contoh: tetangga, untuk modal usaha', 'text', 'hf-input', 'Hanya untuk Anda. Tidak memengaruhi hitungan.'));
      var hh = ho ? price(ho.a) : null;
      form = { title: 'Catat piutang', desc: 'Aset milik anggota yang dipinjamkan ke orang lain. Ditagih dalam aset yang sama dan kembali ke anggota itu.', primary: 'Simpan piutang', ok: !!String(F.nama).trim() && qn > 0 && !over && !!ho, fields: fields,
        after: !ho ? [] : ['1. ' + an + ' milik ' + own2 + ' di ' + al + ' berkurang ' + nf(qn, ho.a) + ' (' + nf(ho.q, ho.a) + ' → ' + nf(Math.max(0, ho.q - qn), ho.a) + ').', '2. Piutang ' + nf(qn, ho.a) + ' tercatat' + (hh && !kas(ho.a) ? ', dinilai ' + rp(qn * hh) + ' dengan harga hari ini' : '') + '. Total harta tidak berubah.', (!zak(ho.a) ? '3. ' + an + ' tidak dihitung zakat mal.' : '3. ' + nf(qn, ho.a) + ' tidak dihitung dalam zakat ' + own2 + ' selama dipinjamkan.'), '4. Pengingat 3 hari sebelum tiap jatuh tempo.', '5. Jatuh tempo pertama ' + fmtD(sd) + (F.mode === 'cicil' ? ', lalu tiap bulan.' : '.')] };
      if (ho) { req = { pemberi_anggota_id: om.anggota_id, peminjam_nama: String(F.nama).trim(), aset_id: ho.a.aset_id, lokasi_id: ho.lokasi_id, jumlah_pokok: qn, cara: F.mode === 'cicil' ? 'cicilan' : 'sekali', jumlah_cicilan: F.mode === 'cicil' ? nc : '', mulai_atau_jatuh_tempo: iso(sd), catatan: String(F.note).trim() }; okToast = 'Piutang ' + req.peminjam_nama + ' ' + nf(qn, ho.a) + ' dari aset ' + own2 + ' tercatat'; }
    } else if (sheet === 'pay' && cur) {
      var js2 = cur.st.jadwal, ni = -1; js2.some(function (c, i) { if (c.status !== 'lunas') { ni = i; return true; } return false; });
      var sx = js2[ni < 0 ? 0 : ni], a2 = cur.a, gq = num(F.got), li = F.lok == null ? Math.max(0, lokasi.map(function (l) { return l.lokasi_id; }).indexOf(cur.p.lokasi_id)) : F.lok, toL = lokasi[li] || {};
      var lunasNow = gq >= cur.st.sisa - 1e-9, after = ['1. ' + lab(a2) + ' milik ' + (ang[cur.p.pemberi_anggota_id] || '') + ' di ' + toL.nama + ' bertambah ' + nf(gq, a2) + '.', '2. Sisa piutang ' + nf(Math.max(0, cur.st.sisa - gq), a2) + (cur.h && !kas(a2) ? ' (' + rp(Math.max(0, cur.st.sisa - gq) * cur.h) + ' dengan harga hari ini)' : '') + '.', '3. Tercatat di Riwayat sebagai "' + (gq >= cur.st.sisa - 1e-9 ? 'Pelunasan diterima' : 'Cicilan diterima') + '"' + (cur.h && !kas(a2) ? ', dinilai ' + rp(cur.h) + (unitOf(a2) === 'g' ? ' per gram' : '') : '') + ', tanpa biaya.', (zak(a2) ? '4. ' + nf(gq, a2) + ' kembali dihitung untuk zakat mal.' : (lunasNow ? '4. Piutang ini lunas. Pengingat berhenti.' : '4. Pengingat berikutnya diatur otomatis.'))];
      if (lunasNow && zak(a2)) after.push('5. Piutang ini lunas. Pengingat berhenti.'); // pembayaran terakhir: tidak ada pengingat berikutnya
      if (cur.st.tunggakan > 0) after.push((after.length + 1) + '. Dipakai melunasi cicilan paling lama dulu. Tunggakan jadi ' + nf(Math.max(0, cur.st.tunggakan - gq), a2) + '. Tidak ada denda.');
      form = { title: 'Catat cicilan diterima', desc: cur.p.peminjam_nama + ' · jadwal ' + tgl(sx.tanggal) + ' · ' + nf(sx.jumlah, a2) + ' · kembali ke aset ' + (ang[cur.p.pemberi_anggota_id] || ''), primary: 'Catat cicilan', ok: gq > 0 && gq <= cur.st.sisa + 1e-9, after: after,
        fields: [inField('got', 'Jumlah diterima (' + unitOf(a2) + ')', F.got, F0.number(sx.jumlah), 'decimal', 'hf-input hf-input-num', 'Sesuai jadwal ' + nf(sx.jumlah, a2) + '. Ubah bila jumlahnya berbeda.'),
          selField('lok', 'Masuk ke lokasi', 'Pilih lokasi', toL.nama, lokasi.map(function (x, i) { return { l: x.nama, sub: '', sel: li === i }; }))] };
      var nrem = Math.max(0, cur.st.sisa - gq);
      req = { piutang_id: cur.p.piutang_id, jumlah: gq, lokasi_id: toL.lokasi_id }; okToast = nrem <= 1e-9 ? 'Lunas · ' + cur.p.peminjam_nama + ' sudah membayar semua' : 'Cicilan ' + nf(gq, a2) + ' dicatat · Sisa piutang ' + nf(nrem, a2);
    } else if (sheet === 'plan' && cur) {
      var a3 = cur.a, r0 = cur.st.sisa, got = cur.st.terbayar, pn = Math.max(1, Math.min(60, parseInt(F.pn, 10) || 1)), k = F.pm === 'cicil' ? pn : 1, psd = startOf('pst');
      var pf = [seg('pm', 'Cara pelunasan', F.pm)];
      if (F.pm === 'cicil') pf.push(inField('pn', 'Jumlah cicilan sisa (bulanan)', F.pn, 'Contoh: 4', 'numeric', 'hf-input hf-input-num', 'Tiap cicilan ' + nf(r0 / k, a3) + '.'));
      pf.push(startField('pst', F.pm === 'cicil' ? 'Mulai melunasi' : 'Jatuh tempo', F.pm === 'cicil' ? 'Cicilan pertama jatuh tempo ' + fmtD(psd) + ', lalu tiap bulan di tanggal yang sama.' : 'Tanggal peminjam membayar sekaligus: ' + fmtD(psd) + '.'));
      pf.push(inField('pnote', 'Catatan (opsional)', F.pnote, 'Contoh: tetangga', 'text', 'hf-input', ''));
      var pa = ['1. Sisa ' + nf(r0, a3) + ' dijadwalkan ulang: ' + (k > 1 ? k + ' cicilan @ ' + nf(r0 / k, a3) + ', mulai ' + fmtD(psd) + '.' : 'sekali bayar pada ' + fmtD(psd) + '.'), '2. ' + nf(got, a3) + ' yang sudah diterima dan Riwayat tidak berubah.'];
      if (cur.st.tunggakan > 0) pa.push('3. Tunggakan ' + nf(cur.st.tunggakan, a3) + ' ikut dijadwalkan ulang dan status terlambat hilang. Tidak ada denda.');
      pa.push((pa.length + 1) + '. Perubahan tercatat di riwayat piutang ini.');
      form = { title: 'Ubah rencana pelunasan', desc: cur.p.peminjam_nama + ' · yang sudah diterima ' + nf(got, a3) + ' tidak berubah. Perubahan hanya untuk sisa ' + nf(r0, a3) + '.', primary: 'Simpan perubahan', ok: r0 > 1e-9, fields: pf, after: pa };
      req = { piutang_id: cur.p.piutang_id, cara: F.pm === 'cicil' ? 'cicilan' : 'sekali', jumlah_cicilan: k, mulai_atau_jatuh_tempo: iso(psd), catatan: String(F.pnote).trim() };
      okToast = 'Rencana pelunasan diubah · sisa ' + nf(r0, a3) + ', ' + (k > 1 ? k + ' cicilan' : 'sekali bayar');
    }
    var calS = ui.cal || null, sum = function (xs) { return xs.reduce(function (x, y) { return x + y; }, 0); };
    var total = sum(open.map(function (x) { return x.h ? x.st.sisa * x.h : 0; }));
    var noPrice = open.some(function (x) { return !x.h; });
    return {
      back: opt.dari === 'beranda' ? ['Beranda', '#/beranda'] : ['Alat', '#/alat'], view: cur ? view : 'list', d: d || {}, sel: cur ? cur.p.piutang_id : null, sheet: sheet, F: F, pk: pk, filter: filter,
      total: rp(total), totUsd: usd(total), totCap: 'Dinilai dengan harga aset hari ini, jadi ikut naik turun. Tetap masuk total harta, tidak dihitung zakat.' + (noPrice ? ' Sebagian aset belum punya harga.' : ''), activeN: open.length,
      filters: [['aktif', 'Aktif'], ['lunas', 'Lunas']].map(function (x) { return { k: x[0], l: x[1], pressed: filter === x[0] }; }), rows: rows,
      emptyCta: filter === 'aktif', emptyT: filter === 'aktif' ? 'Belum ada piutang' : 'Belum ada yang lunas', emptyD: filter === 'aktif' ? 'Catat aset yang Anda pinjamkan ke orang lain, lalu terima cicilannya di sini.' : 'Piutang yang sudah dibayar penuh muncul di sini.',
      showCta: view === 'detail' && !!cur && !cur.closed && !sheet, form: form, req: req, okToast: okToast, payInit: payInit, planInit: planInit,
      calS: calS, cal: calS ? cal(calS, calS.key === 'st' ? F.mode === 'cicil' : F.pm === 'cicil', TODAY) : null,
      calStart: function (key) { var sd2 = startOf(key); return { key: key, y: sd2[0], m: sd2[1], pick: F[key] === 'x' ? sd2 : null }; },
      topLate: lateOpen.length > 0, topLateT: lateOpen.length + ' peminjam terlambat · tunggakan ' + rp(sum(lateOpen.map(function (x) { return x.h ? x.st.tunggakan * x.h : 0; }))) + '. Tanpa denda.',
      toast: ui.toast || '', toastLink: ui.toastLink !== false
    };
  }

  var api = { fromState: fromState, cal: cal, hariIni: hariIniDari, plusM: plusM, fmtD: fmtD };
  root.HF = root.HF || {};
  root.HF.piutangView = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
