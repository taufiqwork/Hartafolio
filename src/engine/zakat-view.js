/**
 * Zakat mal dari data nyata: nilai tampilan untuk src/web/screens/zakat.js, bentuk sama dengan HF.zakatDemo.vals (board 08-Zakat).
 * Hitungan haul dari HF.zakat.hitung (tidak dihitung ulang di sini). ui = keadaan layar (zM, view, sheet, src, pick, rem, amt, toast, msg).
 * Kalimat mengikuti board; bagian yang tidak digambar board (dua logam jatuh tempo bersamaan, harga belum ada) dicatat di CHANGELOG.
 */
(function (root) {
  'use strict';
  var BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  var REM = ['30 hari sebelum jatuh tempo', '7 hari sebelum jatuh tempo', '1 hari sebelum jatuh tempo', 'Pada hari jatuh tempo', 'Tiap hari setelah jatuh tempo, sampai dibayar'];
  var CAP = { emas: 'Emas', perak: 'Perak' };
  function HF() { return root.HF; }
  function tgl(iso) { var p = String(iso || '').slice(0, 10).split('-'); return p.length === 3 ? (+p[2]) + ' ' + BLN[+p[1] - 1] + ' ' + p[0] : ''; }
  function dc(x, dec) { return HF().format.number(+x.toFixed(dec)); }
  function gram(x) { var r = Math.round(x * 10) / 10; return (x > 0 && x < 0.1 ? dc(x, 2) : dc(r, 1)) + ' g'; }
  function qty(x, a) { if (a && (a.kelas === 'Mata uang' || /^USD/.test(a.simbol || ''))) return HF().format.number(+x.toFixed(2), 2); return x >= 10 ? x.toFixed(1).replace('.', ',') : x >= 0.1 ? x.toFixed(2).replace('.', ',') : x.toFixed(4).replace('.', ','); }
  function rp(n) { return HF().format.rupiah(n); }
  function hariIniDari(s) {
    var d = String(s.serverWaktu || '').slice(0, 10); if (/^\d{4}-\d{2}-\d{2}$/.test(d)) return d;
    var n = new Date(); return n.getFullYear() + '-' + ('0' + (n.getMonth() + 1)).slice(-2) + '-' + ('0' + n.getDate()).slice(-2);
  }
  /** '11111' = kelima pengingat menyala (bawaan); 'tidak' = semua mati. */
  function remParse(v) { v = String(v == null ? '' : v); if (v === 'tidak') return [false, false, false, false, false]; if (!/^[01]{5}$/.test(v)) return [true, true, true, true, true]; return v.split('').map(function (c) { return c === '1'; }); }
  function remText(arr) { return arr.some(Boolean) ? arr.map(function (b) { return b ? '1' : '0'; }).join('') : 'tidak'; }

  /** Harga acuan zakat: { hp (harga dan kurs semua aset), hg (Rp per gram emas dan perak), auto (jam harga otomatis atau null) }. */
  function acuan(s) {
    var H = HF(), V = H.valuation, C = H.catalog, aset = s.aset || [], A = {}; aset.forEach(function (a) { A[a.aset_id] = a; });
    var trx = (s.transaksi || []).filter(function (t) { return !t.status || t.status === 'aktif'; });
    var hp = H.beranda.hargaPerkiraan(s, trx), hg = {}, auto = {};
    ['emas', 'perak'].forEach(function (l) {
      var base = A[l === 'emas' ? 'AS-EMAS' : 'AS-PERAK'], cand = (base ? [base] : []).concat(aset.filter(function (a) { return (a.kategori_zakat || C.zakatKategori(a)) === l; }));
      for (var i = 0; i < cand.length && !hg[l]; i++) { var h = V.hargaIdr(cand[i], hp.prices, hp.kurs), g = C.gramPerUnit(cand[i]); if (h > 0 && g > 0) { hg[l] = h / g; var p = (s.harga && s.harga.terakhir || {})[cand[i].aset_id]; auto[l] = p && p.status !== 'manual' && p.sumber !== 'manual' ? String(p.waktu || '').slice(11, 16).replace(':', '.') : null; } }
    });
    return { A: A, trx: trx, hp: hp, hg: hg, auto: auto };
  }
  /** Harga per gram dan kurs untuk layar Nishob ("Setara Rp ... · $ ..."): { emas, perak, kurs }. */
  function hargaGram(s) { var x = acuan(s); return { emas: x.hg.emas, perak: x.hg.perak, kurs: x.hp.kurs }; }

  /** Dasar hitungan (tanpa ui): baris zakat, harga per gram, posisi. */
  function dasar(s, hariIni) {
    var H = HF(), Z = H.zakat, Lg = H.ledger, P = H.pengaturan, aset = s.aset || [], x = acuan(s), A = x.A, trx = x.trx, hp = x.hp, hg = x.hg, auto = x.auto;
    var anggota = (s.anggota || []).filter(function (m) { return m.aktif !== false && m.aktif !== 'tidak'; });
    var bayar = (s.zakatBayar || []).filter(function (b) { return b.status !== 'dihapus'; });
    var rows = Z.hitung({ trx: s.transaksi || [], aset: aset, anggota: anggota, bayar: s.zakatBayar || [], pengaturan: s.pengaturan || {}, hariIni: hariIni, hargaGram: hg });
    var lok = {}; (s.lokasi || []).forEach(function (l) { lok[l.lokasi_id] = l.nama; });
    return { A: A, hp: hp, hg: hg, auto: auto, anggota: anggota, bayar: bayar, rows: rows, bal: Lg.balances(trx), lok: lok, haulHari: +((s.pengaturan || {}).haul_hari) || 354, tarif: +((s.pengaturan || {}).tarif_zakat) || 0.025,
      nisab: { emas: P.nilai(s.pengaturan, 'emas'), perak: P.nilai(s.pengaturan, 'perak') } };
  }

  /** Haul yang harus ditampilkan di kartu atas untuk satu anggota: terlambat, jatuh tempo, mendekati (<= 14 hari), lalu berjalan. */
  function utama(rows) {
    var rank = function (r) { return r.status_haul === 'terlambat' ? 0 : r.status_haul === 'jatuh tempo' ? 1 : (r.status_haul === 'berjalan' && r.hari_tersisa <= 14 ? 2 : (r.status_haul === 'berjalan' ? 3 : 9)); };
    return rows.slice().sort(function (a, b) { return rank(a) - rank(b) || (a.hari_tersisa || 0) - (b.hari_tersisa || 0); }).filter(function (r) { return rank(r) < 9; })[0] || null;
  }

  function fromState(s, ui, opt) {
    ui = ui || {}; opt = opt || {};
    var hariIni = opt.hariIni || hariIniDari(s), X = dasar(s, hariIni), F = HF().format, C = HF().catalog, V = HF().valuation, Lg = HF().ledger;
    var names = X.anggota.map(function (m) { return m.nama; }), byName = {}; X.anggota.forEach(function (m) { byName[m.nama] = m; });
    var nm = function (id) { var m = X.anggota.filter(function (x) { return x.anggota_id === id; })[0]; return m ? m.nama : ''; };
    var rowsOf = function (id) { return X.rows.filter(function (r) { return r.anggota_id === id; }); };
    var dueOf = function (r) { return r.hari_tersisa > 14 ? '± ' + tgl(r.jatuh_tempo) : tgl(r.jatuh_tempo); };
    var pilihAwal = function () { var best = null; X.anggota.forEach(function (m) { var u = utama(rowsOf(m.anggota_id)); if (u && u.hari_tersisa <= 14 && (!best || u.hari_tersisa < best.u.hari_tersisa)) best = { m: m, u: u }; }); return best ? best.m.nama : names[0]; };
    var zM = ui.zM && byName[ui.zM] ? ui.zM : pilihAwal(), mem = byName[zM] || {}, mine = rowsOf(mem.anggota_id);
    var kosong = !X.rows.some(function (r) { return r.gram_fisik + r.gram_digital > 0; }) && !X.bayar.length;

    var cards = kosong ? [] : mine.map(function (r) {
      var g = r.gram_fisik + r.gram_digital, n = X.nisab[r.logam], run = ['berjalan', 'jatuh tempo', 'terlambat'].indexOf(r.status_haul) >= 0, done = run && r.hari_tersisa <= 0;
      var parts = r.gram_fisik > 0 && r.gram_digital > 0 ? 'fisik ' + gram(r.gram_fisik).replace(' g', '') + ' · digital ' + gram(r.gram_digital) : (r.gram_fisik > 0 ? 'fisik ' + gram(r.gram_fisik) : (r.gram_digital > 0 ? 'digital ' + gram(r.gram_digital) : 'tidak ada'));
      var day = run ? Math.min(X.haulHari, X.haulHari - r.hari_tersisa + 1) : 0, near = run && !done && g < n * 1.05;
      return { k: CAP[r.logam], n: F.number(n) + ' g', g: gram(g), parts: parts, w: Math.min(100, g / n * 100).toFixed(0) + '%', aria: gram(g) + ' dari nishob ' + F.number(n) + ' g',
        run: run, hw: (day / X.haulHari * 100).toFixed(0) + '%', day: day, of: X.haulHari, dates: run ? 'Mulai ' + tgl(r.mulai_haul) + ' · selesai ' + dueOf(r) : '',
        status: run ? (done ? 'Haul selesai' : 'Haul berjalan') : (g >= n ? 'Mencapai nishob' : (g > 0 ? 'Belum nishob' : 'Tidak ada')), statusCls: run ? 'hf-badge hf-badge-gold' : 'hf-badge',
        warn: near, warnText: near ? 'Hanya ' + gram(g - n) + ' di atas nishob. Bila turun di bawah nishob, hitungan haul diulang.' : '',
        hint: !run && g > 0 && g < n ? 'Kurang ' + gram(n - g) + ' lagi. Haul mulai otomatis saat nishob tercapai.' : '' };
    });

    var u = utama(mine), phase = !u ? 'none' : u.status_haul === 'terlambat' ? 'late' : u.status_haul === 'jatuh tempo' ? 'due' : (u.hari_tersisa <= 14 ? 'soon' : 'run');
    var lastPay = X.bayar.filter(function (b) { return b.anggota_id === mem.anggota_id; }).sort(function (a, b) { return String(b.tanggal_bayar + b.dibuat_pada).localeCompare(String(a.tanggal_bayar + a.dibuat_pada)); })[0];
    if ((phase === 'run' || phase === 'none') && lastPay) phase = 'paid';
    var canPay = phase === 'due' || phase === 'late', hgU = u ? X.hg[u.logam] : 0;
    var cutG = u ? u.saldo_akhir_haul * X.tarif : 0, amt = u && u.zakat_idr ? u.zakat_idr : null;
    var rumus = u ? '2,5% × ' + gram(u.saldo_akhir_haul) + ' = ' + gram(cutG) + ' ' + u.logam + (hgU ? ' × ' + rp(hgU) + ' per gram (harga ' + (X.auto[u.logam] ? 'otomatis' : 'manual') + ').' : '. Harga ' + u.logam + ' belum ada; isi di Harga aset.') : '';
    var dueNote = { none: 'Belum ada haul yang selesai.', due: rumus + ' Haul selesai hari ini, ' + tgl(hariIni) + '.', late: u && rumus + ' Haul selesai ' + tgl(u.jatuh_tempo) + '. Bila dibayar hari ini, haul berikutnya dihitung dari ' + tgl(hariIni) + '.',
      soon: u && 'Dihitung dengan harga hari ini, dinilai ulang saat jatuh tempo ' + tgl(u.jatuh_tempo) + '.', run: u && 'Belum ada haul yang selesai. Haul ' + u.logam + ' selesai ' + dueOf(u) + '.' }[phase];
    if (phase === 'paid') {
      var pr = mine.filter(function (r) { return r.logam === lastPay.logam; })[0] || {}, pg = (pr.gram_fisik || 0) + (pr.gram_digital || 0);
      dueNote = 'Terakhir dibayar ' + tgl(lastPay.tanggal_bayar) + ': ' + rp(lastPay.jumlah_idr) + ' (zakat ' + lastPay.logam + '). ' + (pr.status_haul === 'berjalan' ? 'Haul berikutnya selesai ' + dueOf(pr) + '.' : 'Haul berikutnya belum berjalan: ' + lastPay.logam + ' ' + gram(pg) + ', di bawah nishob ' + F.number(X.nisab[lastPay.logam]) + ' g. Haul mulai saat nishob tercapai lagi.');
    }
    var bd = { due: ['Jatuh tempo hari ini', 'hf-badge hf-badge-gold'], late: ['Terlambat ' + (u ? -u.hari_tersisa : 0) + ' hari', 'hf-badge hf-badge-loss'], soon: [(u ? u.hari_tersisa : 0) + ' hari lagi', 'hf-badge hf-badge-gold'] }[phase];

    // Riwayat haul: semua anggota.
    var running = [], done = [], pada = HF().kurs.pada(s); // yang sudah dibayar memakai kurs di sekitar tanggal bayarnya
    X.rows.forEach(function (r) {
      var a = CAP[r.logam] + ' · ' + nm(r.anggota_id);
      if (r.status_haul === 'berjalan') running.push({ a: a, m: 'Mulai ' + tgl(r.mulai_haul) + ' · selesai ' + dueOf(r), v: 'Hari ' + (X.haulHari - r.hari_tersisa + 1), b: 'berjalan', bcls: 'hf-badge hf-badge-gold', s: r.jatuh_tempo });
      else if (r.status_haul === 'jatuh tempo' || r.status_haul === 'terlambat') done.push({ a: a, m: tgl(r.mulai_haul) + ' – ' + tgl(r.jatuh_tempo), v: r.zakat_idr ? rp(r.zakat_idr) : '—', u: r.zakat_idr ? F.dolar(r.zakat_idr, X.hp.kurs) : '', b: 'belum dibayar', bcls: 'hf-badge hf-badge-loss', s: r.jatuh_tempo });
    });
    X.bayar.forEach(function (b) {
      var mulai = String(b.haul_id || '').slice(-10), selesai = /^\d{4}-\d{2}-\d{2}$/.test(mulai) ? HF().dates.addDays(mulai, X.haulHari) : '';
      done.push({ a: CAP[b.logam] + ' · ' + nm(b.anggota_id), m: (selesai ? tgl(mulai) + ' – ' + tgl(selesai) : 'Haul') + (selesai && b.tanggal_bayar > selesai ? ' · dibayar ' + tgl(b.tanggal_bayar) + ' (terlambat)' : ''), v: rp(b.jumlah_idr), u: F.dolar(b.jumlah_idr, pada(b.tanggal_bayar)), b: 'dibayar', bcls: 'hf-badge hf-badge-brand', s: selesai || b.tanggal_bayar });
    });
    running.sort(function (a, b) { return a.s < b.s ? -1 : 1; }); done.sort(function (a, b) { return a.s > b.s ? -1 : 1; });

    // Pengingat.
    var remOn = ui.rem || remParse((s.pengaturan || {}).pengingat_zakat), remN = remOn.filter(Boolean).length;
    var next = X.rows.filter(function (r) { return r.status_haul === 'berjalan'; }).sort(function (a, b) { return a.hari_tersisa - b.hari_tersisa; })[0];

    // Lembar pembayaran: haul kartu atas, posisi anggota sebagai aset yang dikurangi.
    var src = ui.src || 'luar', payIdr = amt, opts = [], mine2 = [], kurs = X.hp.kurs, usd = function (v) { return F.dolar(v, kurs); };
    if (canPay) {
      Object.keys(X.bal).forEach(function (k) {
        var p = Lg.parseKey(k), a = X.A[p.aset_id]; if (p.anggota_id !== mem.anggota_id || !(X.bal[k] > 1e-12) || !a) return;
        var h = V.hargaIdr(a, X.hp.prices, X.hp.kurs); if (!(h > 0)) return;
        var lg = a.kategori_zakat || C.zakatKategori(a), q = X.bal[k], unit = a.satuan === 'gram' ? 'g' : (a.satuan === 'nominal' ? '' : a.satuan === 'koin' ? a.simbol : a.satuan); // "43,42 USDT", bukan "43,42 koin"
        mine2.push({ a: a, lokasi_id: p.lokasi_id, q: q, h: h, lg: lg, unit: unit, v: q * h });
      });
      var lab = function (a) { return a.sumber_harga === 'manual' ? a.nama : (a.bentuk === 'Fisik' ? a.nama + ' fisik' : a.simbol); };
      mine2.sort(function (x, y) { return ((y.lg === u.logam) - (x.lg === u.logam)) || y.v - x.v; });
    }
    var pick = ui.pick != null && mine2[ui.pick] ? ui.pick : 0, asetDolar = src === 'aset' && mine2[pick] && /^USD/.test(mine2[pick].a.simbol || '');
    // Jumlah boleh diketik dalam dolar; yang dihitung dan disimpan tetap Rupiah dengan kurs hari ini. Aset dolar (USD, USDT) langsung memakai dolar. Tidak diketik = jumlah persis dari hitungan.
    var cur = kurs > 0 ? ui.cur || (asetDolar ? 'USD' : 'IDR') : 'IDR';
    if (ui.amt != null) { payIdr = HF().angka.nilai(ui.amt); if (cur === 'USD' && payIdr > 0) payIdr = Math.round(payIdr * kurs); }
    var tulis = function (v, c) { return !(v > 0) ? '' : c === 'USD' ? F.number(+(v / kurs).toFixed(2), 2) : F.number(Math.round(v)); };
    if (canPay) {
      opts = mine2.map(function (o) {
        var isIdr = o.a.sumber_harga === 'tetap', cut = payIdr > 0 ? payIdr / o.h : 0, fmtQ = function (x) { return isIdr ? rp(x) : qty(x, o.a) + (o.unit ? ' ' + o.unit : ''); };
        var gp = C.gramPerUnit(o.a), same = o.lg === u.logam && gp > 0, before = (u.gram_fisik + u.gram_digital), after = same ? before - cut * gp : before;
        return { n: lab(o.a) + ' · ' + (X.lok[o.lokasi_id] || ''), bal: isIdr ? F.rupiahShort(o.q) : F.number(+o.q.toFixed(4)) + (o.unit ? ' ' + o.unit : ''), cut: fmtQ(cut), same: same, before: before, after: after, low: same && after < X.nisab[u.logam], req: { aset_id: o.a.aset_id, lokasi_id: o.lokasi_id, jumlah: cut, harga_per_unit: o.h, over: cut > o.q + 1e-9 } };
      });
    }
    var O = opts[pick], n0 = u ? X.nisab[u.logam] : 0, sesudah = HF().dates.addDays(hariIni, X.haulHari);
    var who = u ? u.logam + ' ' + zM : '';
    var req = canPay ? { anggota_id: mem.anggota_id, logam: u.logam, haul_id: u.haul_id, jumlah_idr: payIdr, sumber: src } : null;
    if (req && src === 'aset' && O) Object.assign(req, O.req);
    return {
      dari: opt.dari, members: names, zM: zM, kosong: kosong, view: ui.view || 'main', sheet: ui.sheet || null, src: src, pick: pick, rem: remOn,
      cards: cards, canPay: canPay, dueLabel: (phase === 'soon' ? 'Perkiraan zakat mal ' : 'Zakat mal ') + zM, dueBadge: bd ? bd[0] : '', dueBadgeCls: bd ? bd[1] : '',
      dueAmt: canPay ? (amt ? rp(amt) : '—') : (phase === 'soon' && amt ? '± ' + rp(amt) : 'Rp 0'), dueUsd: amt && usd(amt) && (canPay || phase === 'soon') ? (canPay ? '' : '± ') + usd(amt) : '', dueNote: dueNote,
      payTitle: u ? 'Zakat mal ' + u.logam + ' · ' + zM + ' · haul ' + tgl(u.mulai_haul) + ' – ' + tgl(u.jatuh_tempo) : '', remSum: remN ? 'Aktif · ' + remN + ' pengingat' : 'Mati',
      hargaLabel: 'Harga acuan zakat · ' + (X.auto.emas ? 'otomatis, ' + X.auto.emas : 'manual'),
      hargaText: 'Emas ' + (X.hg.emas ? rp(X.hg.emas) + '/g' : 'belum ada harga') + ' · Perak ' + (X.hg.perak ? rp(X.hg.perak) + '/g' : 'belum ada harga'),
      hargaUsd: kurs > 0 ? ['emas', 'perak'].filter(function (l) { return X.hg[l]; }).map(function (l) { return CAP[l] + ' ' + F.usd(X.hg[l] / kurs, 2) + '/g'; }).join(' · ') : '',
      nisabInfo: 'Batas wajib zakat: ' + F.number(X.nisab.emas) + ' g emas dan ' + F.number(X.nisab.perak) + ' g perak, dihitung terpisah. Emas dan perak digital (PAXG, XAUT, ETF) ikut dihitung dalam gram.',
      remCap: 'Muncul di Beranda untuk Pengelola. ' + (next ? 'Jatuh tempo berikutnya ' + tgl(next.jatuh_tempo) + '.' : 'Belum ada haul yang berjalan.'),
      remOpts: REM.map(function (t, i) { return { t: t, on: !!remOn[i] }; }),
      remSample: next ? 'Zakat ' + next.logam + ' ' + nm(next.anggota_id) + ' jatuh tempo 7 hari lagi (' + tgl(next.jatuh_tempo) + ').' + (next.zakat_idr ? ' Perkiraan ' + rp(next.zakat_idr) + '.' : '') : 'Contoh muncul setelah ada haul yang berjalan.',
      srcOpts: [['luar', 'Dari luar Hartafolio', 'Uang tunai atau rekening Anda. Aset di aplikasi tidak berkurang.'], ['aset', 'Dari aset di Hartafolio', 'Mengurangi aset yang Anda pilih dan dicatat sebagai transaksi Zakat.']].map(function (o) { return { k: o[0], t: o[1], d: o[2], on: src === o[0] }; }),
      fromAset: src === 'aset', pickName: O ? O.n : 'Belum ada aset yang bisa dipakai', pickCut: O ? O.cut : '—', pickBal: O ? O.bal : '—',
      cur: cur, curs: kurs > 0 ? ['IDR', 'USD'] : [], payAmt: tulis(amt, cur), payLain: ui.amt != null ? tulis(payIdr, cur === 'USD' ? 'IDR' : 'USD') : null,
      payEq: payIdr > 0 && kurs > 0 ? (cur === 'USD' ? 'Setara ' + rp(payIdr) + ' dengan kurs ' + rp(kurs) + '.' : 'Setara ' + usd(payIdr) + '.') : '', payCap: u ? '2,5% × ' + gram(u.saldo_akhir_haul) + ' = ' + gram(cutG) + (hgU ? ', dinilai ' + rp(hgU) + ' per gram.' : '.') + ' Ubah bila Anda membayar jumlah lain.' : '',
      payDate: 'Hari ini · ' + tgl(hariIni),
      nearWarn: !!(src === 'aset' && O && O.same && O.after >= n0), belowWarn: !!(src === 'aset' && O && O.same && O.after < n0),
      belowTxt: O && u ? 'Sisa ' + u.logam + ' ' + gram(O.after) + ', ' + gram(n0 - O.after) + ' di bawah nishob (' + F.number(n0) + ' g). Setelah dibayar, haul baru belum mulai. Haul dihitung lagi sejak ' + who + ' mencapai ' + F.number(n0) + ' g kembali.' : '',
      nearTxt: O && u ? 'Sisa ' + u.logam + ' ' + gram(O.after) + ', hanya ' + gram(O.after - n0) + ' di atas nishob. Bila turun di bawah nishob, hitungan haul diulang.' : '',
      pickCap: 'Aset ' + zM + '. Jumlah yang berkurang dihitung dari ' + (payIdr > 0 ? rp(payIdr) : 'Rp 0') + ' pada harga hari ini.',
      pickOpts: opts.map(function (o, i) { return { n: o.n, cut: o.cut, cap: 'Saldo ' + o.bal + (o.same ? ' · sisa ' + gram(o.after) + (o.low ? ', di bawah nishob' : '') : ''), low: o.low, on: pick === i }; }),
      afterLines: !u ? [] : src === 'aset' && O ? ['1. ' + O.n + ' berkurang ' + O.cut + (O.same ? ' (' + gram(O.before).replace(' g', '') + ' → ' + gram(O.after) + ').' : '.'), '2. Transaksi "Zakat" tercatat di Riwayat, harga pasar saat bayar, tanpa biaya.', O.low ? '3. Haul ' + who + ' ditutup sebagai dibayar. Haul baru BELUM mulai karena sisa ' + u.logam + ' di bawah nishob. Haul mulai saat ' + who + ' mencapai ' + F.number(n0) + ' g lagi.' : '3. Haul ' + who + ' ditutup sebagai dibayar. Haul baru mulai pada tanggal bayar, selesai ± ' + tgl(sesudah) + '.', '4. Pengingat berhenti.']
        : ['1. Haul ' + who + ' ditutup sebagai dibayar.', '2. Haul baru mulai pada tanggal bayar dan selesai ± ' + tgl(sesudah) + ', termasuk bila pembayaran terlambat.', '3. Pengingat berhenti. Pembayaran tampil di Riwayat haul. Nilai aset Anda tidak berubah.'],
      toast: !!ui.toast, toastTxt: ui.msg || ui.toastTxt || '', undo: !ui.msg && !!ui.lastBayar,
      okTxt: src === 'aset' && O ? 'Zakat dicatat · ' + O.n.split(' · ')[0] + ' berkurang ' + O.cut : 'Pembayaran zakat ' + (payIdr > 0 ? (cur === 'USD' ? usd(payIdr) : rp(payIdr)) : '') + ' dicatat',
      req: req, over: !!(src === 'aset' && O && O.req.over),
      histGroups: [{ t: 'Berjalan', rows: running, emptyText: 'Tidak ada haul yang berjalan.' }, { t: 'Selesai', rows: done, emptyText: 'Belum ada haul yang selesai.' }]
    };
  }

  var api = { fromState: fromState, hargaGram: hargaGram, hariIni: hariIniDari, remParse: remParse, remText: remText, utama: utama, tgl: tgl };
  root.HF = root.HF || {};
  root.HF.zakatView = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
