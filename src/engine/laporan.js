/**
 * Laporan dari data nyata: nilai tampilan untuk src/web/screens/laporan.js, bentuk sama dengan HF.laporanDemo (board 07-Laporan).
 * Sumber: tab Snapshot (bulan tertutup, HF.snapshot), Riwayat_Nilai (bulan lama dari import, total saja), dan nilai hari ini.
 * "Perubahan" = selisih nilai antara dua titik; uang yang masuk atau keluar ikut terhitung (board tidak memisahkannya).
 */
(function (root) {
  'use strict';
  var MN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  var MFULL = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  function H() { return root.HF; }
  function pLabel(p) { return MN[+p.slice(5, 7) - 1] + ' ' + p.slice(0, 4); }
  function pFull(p) { return MFULL[+p.slice(5, 7) - 1] + ' ' + p.slice(0, 4); }
  function pNext(p) { var y = +p.slice(0, 4), m = +p.slice(5, 7) + 1; if (m > 12) { y++; m = 1; } return y + '-' + ('0' + m).slice(-2); }
  function hariIniDari(s) { var d = String(s.serverWaktu || '').slice(0, 10); if (/^\d{4}-\d{2}-\d{2}$/.test(d)) return d; var n = new Date(); return n.getFullYear() + '-' + ('0' + (n.getMonth() + 1)).slice(-2) + '-' + ('0' + n.getDate()).slice(-2); }

  /** Titik nilai per bulan: { p, total, usd, ang{id}, angUsd{id}, kelas{k}, kelasAng{id:{k}}, imp, dibuat }. Terakhir = bulan berjalan (hari ini). */
  function titik(s, hariIni) {
    var S = H().snapshot, A = {}; (s.aset || []).forEach(function (a) { A[a.aset_id] = a; });
    var by = {}, add = function (p, r, imp) {
      var t = by[p] || (by[p] = { p: p, total: 0, usd: 0, ang: {}, angUsd: {}, kelas: {}, kelasAng: {}, imp: imp, dibuat: r.dibuat_pada || '' });
      var v = +r.nilai_idr || +r.total_idr || 0, k = (A[r.aset_id] || {}).kelas || 'Lainnya';
      t.total += v; t.usd += +r.nilai_usd || +r.total_usd || 0;
      if (!imp) { t.ang[r.anggota_id] = (t.ang[r.anggota_id] || 0) + v; t.angUsd[r.anggota_id] = (t.angUsd[r.anggota_id] || 0) + (+r.nilai_usd || 0); t.kelas[k] = (t.kelas[k] || 0) + v; var ka = t.kelasAng[r.anggota_id] || (t.kelasAng[r.anggota_id] = {}); ka[k] = (ka[k] || 0) + v; }
    };
    (s.snapshot || []).forEach(function (r) { add(String(r.periode), r, false); });
    (s.riwayatNilai || []).forEach(function (r) { var p = String(r.tanggal).slice(0, 7); if (!by[p] || by[p].imp) add(p, r, true); });
    var cur = hariIni.slice(0, 7), now = S.buat(s, cur, ''), kurs = now.length ? +now[0].kurs_usdidr || 0 : 0;
    delete by[cur];
    now.forEach(function (r) { add(cur, r, false); });
    if (!by[cur]) by[cur] = { p: cur, total: 0, usd: 0, ang: {}, angUsd: {}, kelas: {}, kelasAng: {}, imp: false };
    by[cur].kurs = kurs; by[cur].now = true;
    return Object.keys(by).sort().map(function (p) { return by[p]; });
  }

  function fromState(s, ui, opt) {
    ui = ui || {}; opt = opt || {};
    var F = H().format, hariIni = opt.hariIni || hariIniDari(s), T = titik(s, hariIni), cur = T[T.length - 1], closed = T.slice(0, -1);
    var members = (s.anggota || []).filter(function (m) { return m.aktif !== false && m.aktif !== 'tidak'; }), byName = {}; members.forEach(function (m) { byName[m.nama] = m.anggota_id; });
    var aM = ui.aM && byName[ui.aM] ? ui.aM : null, aid = aM ? byName[aM] : null, usd = !!ui.usd, per = ui.per || 'bulan', kurs = cur.kurs || 0;
    var hasData = closed.length > 0;
    // Nilai satu bulan (Rp) menurut pilihan anggota; null = tanpa rincian (bulan import, satu anggota). Dipakai diagram dan Riwayat bulanan, jadi keduanya selalu cocok.
    // USD: bulan tertutup memakai nilai USD saat dicatat; bulan tanpa nilai USD (dari file import) dihitung dengan kurs hari ini.
    var valOf = function (t) { if (aid && t.imp) return null; var rp = aid ? t.ang[aid] || 0 : t.total, us = aid ? t.angUsd[aid] : t.usd; return usd && !t.now && us > 0 ? us * (kurs || 1) : rp; };
    var toU = function (rp) { return usd ? (kurs > 0 ? rp / kurs : 0) : rp; };
    var dot = function (n) { return F.number(Math.round(Math.abs(n))); };
    var money = function (rp) { var v = toU(rp); return usd ? '$ ' + dot(v) : F.rupiahShort(v); };
    var delta = function (rp) { return !rp ? (usd ? '$ 0' : 'Rp 0') : (rp > 0 ? '+' : '−') + money(Math.abs(rp)); };
    var persen = function (r) { return r === 0 ? '0%' : (r > 0 ? '+' : '−') + Math.abs(r).toFixed(1).replace('.', ',') + '%'; }, satuDes = function (x) { return Math.round(x * 10) / 10; }, kelasUbah = function (r) { return 'hf-delta ' + (!r ? 'hf-delta-flat' : r > 0 ? 'hf-delta-up' : 'hf-delta-down'); };
    var barT = function (rp) { var v = toU(rp); var a = usd ? dot(v) : (Math.abs(v) / 1e6).toFixed(1).replace('.', ','); return (v > 0 ? '+' : v < 0 ? '−' : '') + a; };
    var pts = T.filter(function (t) { return valOf(t) !== null; });
    var data = [];
    if (per === 'bulan') { for (var i = 1; i < pts.length; i++) data.push({ l: MN[+pts[i].p.slice(5, 7) - 1], p: pts[i].p, v: valOf(pts[i]) - valOf(pts[i - 1]), start: valOf(pts[i - 1]) }); data = data.slice(-6); }
    else {
      var qOf = function (p) { return p.slice(0, 4) + '-Q' + Math.ceil(+p.slice(5, 7) / 3); }, qEnd = {};
      pts.forEach(function (t) { qEnd[qOf(t.p)] = t; });
      var qs = Object.keys(qEnd).sort();
      for (var j = 1; j < qs.length; j++) data.push({ l: qs[j].slice(5), p: qs[j], v: valOf(qEnd[qs[j]]) - valOf(qEnd[qs[j - 1]]), start: valOf(qEnd[qs[j - 1]]) });
      data = data.slice(-2);
    }
    if (!data.length) data.push({ l: per === 'bulan' ? MN[+cur.p.slice(5, 7) - 1] : 'Q' + Math.ceil(+cur.p.slice(5, 7) / 3), p: cur.p, v: 0, start: valOf(cur) });
    var max = Math.max.apply(null, data.map(function (d) { return Math.abs(d.v); })) || 1, anyNeg = data.some(function (d) { return d.v < 0; });
    var bsel = ui.bsel == null || ui.bsel >= data.length ? data.length - 1 : ui.bsel, sel = data[bsel], last = bsel === data.length - 1;
    var sampai = ' (sampai ' + (+hariIni.slice(8, 10)) + ' ' + MN[+hariIni.slice(5, 7) - 1] + ')';
    var headLabel = (per === 'bulan' ? (last ? pFull(cur.p) + sampai : pFull(sel.p)) : (sel.l + ' ' + sel.p.slice(0, 4) + (last ? sampai : ''))) + (aM ? ' · ' + aM : '');
    var pct = sel.start > 0 ? satuDes(sel.v / sel.start * 100) : 0, jumlah = data.reduce(function (a, d) { return a + d.v; }, 0);
    var prev = closed.filter(function (t) { return !t.imp; }).slice(-1)[0], kelasNow = aid ? (cur.kelasAng[aid] || {}) : cur.kelas, kelasPrev = prev ? (aid ? (prev.kelasAng[aid] || {}) : prev.kelas) : null;
    var urut = Object.keys(kelasNow).filter(function (k) { return kelasNow[k] > 0; }).sort(function (a, b) { return kelasNow[b] - kelasNow[a]; });
    var rows = urut.map(function (k, i) {
      var b = kelasPrev ? kelasPrev[k] || 0 : null, ch = b ? (kelasNow[k] - b) / b * 100 : null, r = ch === null ? null : satuDes(ch);
      return { k: k, v: money(kelasNow[k]), ch: r === null ? '—' : persen(r), cls: kelasUbah(r), c: 'var(--chart-' + Math.min(i + 1, 8) + ')' };
    });
    var months = closed.slice().reverse().map(function (t, i, arr) {
      var v = valOf(t), lalu = arr[i + 1] ? valOf(arr[i + 1]) : null, c = !t.imp && v !== null && lalu > 0 ? satuDes((v - lalu) / lalu * 100) : null, dib = String(t.dibuat || '');
      return { m: pLabel(t.p), rec: t.imp ? 'Dari file import' + (aM ? ', tanpa rincian anggota' : '') : (/^\d{4}-\d{2}-\d{2}/.test(dib) ? 'Tercatat ' + (+dib.slice(8, 10)) + ' ' + MN[+dib.slice(5, 7) - 1] : 'Tercatat'), v: v === null ? '—' : money(v),
        c: t.imp ? 'import' : c === null ? '—' : persen(c), cls: kelasUbah(c), href: '#/bulan/' + t.p };
    });
    var nx = pNext(cur.p), nxTxt = '1 ' + MN[+nx.slice(5, 7) - 1];
    var trx = (s.transaksi || []).filter(function (t) { return !t.status || t.status === 'aktif'; });
    var opsiP = [pFull(cur.p)].concat(closed.slice(-1).map(function (t) { return pFull(t.p); }));
    return {
      dari: opt.dari || 'alat', hasData: hasData, kosong: !hasData, per: per, aM: aM, memOpen: !!ui.memOpen, usd: usd, bsel: bsel, sheet: ui.sheet || null,
      emptyD: 'Terisi setelah nilai bulan pertama dicatat, otomatis ' + nxTxt + '. Punya nilai lama? Import lewat Alat.',
      periods: [['bulan', 'Bulanan'], ['triwulan', 'Triwulan']].map(function (x) { return { k: x[0], l: x[1], pressed: per === x[0] }; }),
      memLabel: aM || 'Semua anggota', memOpts: [null].concat(members.map(function (m) { return m.nama; })).map(function (m) { return { l: m || 'Semua anggota', m: m || '', sel: aM === m }; }),
      headLabel: headLabel, headValue: delta(sel.v), headPctCls: kelasUbah(pct), headPct: (pct > 0 ? '↑ ' : pct < 0 ? '↓ ' : '') + persen(pct),
      jmlLabel: per === 'bulan' ? data.length + ' bulan terakhir' : data.map(function (d) { return d.l; }).join(' dan '), jmlNilai: delta(jumlah),
      chartLabel: per === 'bulan' ? 'Perubahan nilai per bulan, ' + data.length + ' bulan terakhir' : 'Perubahan nilai per triwulan',
      chartCaption: '*Angka di atas diagram batang: perubahan nilai (' + (usd ? 'USD' : 'juta Rp') + '), bukan persen.', negH: anyNeg ? '40px' : '0px',
      bars: data.map(function (d, bi) { return { i: bi, on: bi === bsel, aria: d.l + ' ' + barT(d.v), l: d.l, t: barT(d.v), pos: d.v >= 0, neg: d.v < 0, up: (d.v > 0 ? Math.round(d.v / max * 64) : 0) + 'px', down: (d.v < 0 ? Math.round(-d.v / max * 64 * 0.4) + 4 : 0) + 'px' }; }),
      rows: rows, now: { m: pLabel(cur.p), rec: 'berjalan · dicatat ' + nxTxt, v: money(valOf(cur)) }, months: months,
      exX: { ctx: 'Periode dan anggota mengikuti tampilan Laporan. Bisa diganti di sini.', ctxLengkap: 'Data lengkap tidak ikut filter Laporan.', jenis: 'ringkasan', periode: opsiP[0], anggota: aM || 'Semua anggota',
        periodeOpts: opsiP, anggotaOpts: ['Semua anggota'].concat(members.map(function (m) { return m.nama; })), periodeSub: {}, periodeKode: opsiP.reduce(function (o, l) { var i = MFULL.indexOf(l.split(' ')[0]); o[l] = MN[i] + '-' + l.split(' ')[1]; return o; }, {}),
        tglFile: (+hariIni.slice(8, 10)) + '-' + MN[+hariIni.slice(5, 7) - 1] + '-' + hariIni.slice(0, 4), nAnggota: members.length, nAset: (s.aset || []).filter(function (a) { return a.status !== 'dihapus'; }).length, nTrx: trx.length,
        nLokasi: (s.lokasi || []).filter(function (l) { return l.aktif !== false; }).length, nBulan: closed.length, nTrxPeriode: trx.filter(function (t) { return String(t.tanggal).slice(0, 7) === cur.p; }).length, ukuranPdf: '', ukuranXlsx: '' }
    };
  }

  /** Rincian satu bulan tertutup (board 07-Laporan-3 / 3a). */
  function bulan(s, periode, ui, opt) {
    ui = ui || {}; opt = opt || {};
    var F = H().format, hariIni = opt.hariIni || hariIniDari(s), semua = titik(s, hariIni), T = semua.filter(function (t) { return !t.now; }), i = -1;
    T.forEach(function (t, k) { if (t.p === periode) i = k; });
    if (i < 0) return { kosong: true, title: periode ? pFull(periode) : 'Rincian bulan', emptyD: 'Nilai bulan ini belum dicatat. Nilai tiap bulan tercatat otomatis tanggal 1 bulan berikutnya.' };
    var t = T[i], pv = T[i - 1], c = !t.imp && pv && pv.total > 0 ? (t.total - pv.total) / pv.total * 100 : null, dib = String(t.dibuat || '');
    var nama = {}; (s.anggota || []).forEach(function (m) { nama[m.anggota_id] = m.nama; });
    // Dolar memakai kurs bulan itu sendiri (nilai USD yang ikut dicatat); bulan import tanpa nilai USD memakai kurs hari ini dan menyebutkannya.
    var kursNya = t.usd > 0 ? t.total / t.usd : semua[semua.length - 1].kurs || 0, usd = !!ui.usd && kursNya > 0;
    var money = function (v) { return usd ? F.usd(v / kursNya, 0) : F.rupiahShort(v); }, lain = usd ? F.rupiahShort(t.total) : kursNya > 0 ? F.usd(t.total / kursNya, 0) : '';
    var pctOf = function (v) { return t.total > 0 ? Math.round(v / t.total * 100) + '%' : '0%'; };
    var owners = Object.keys(t.ang).filter(function (k) { return t.ang[k] > 0; }).sort(function (a, b) { return t.ang[b] - t.ang[a]; }).map(function (k) { return { n: nama[k] || k, v: money(t.ang[k]), p: pctOf(t.ang[k]) }; });
    var assets = Object.keys(t.kelas).filter(function (k) { return t.kelas[k] > 0; }).sort(function (a, b) { return t.kelas[b] - t.kelas[a]; }).map(function (k) { return { n: k, v: money(t.kelas[k]), p: pctOf(t.kelas[k]) }; });
    return { kosong: false, title: pFull(t.p), m: pLabel(t.p), rec: t.imp ? 'Import' : (/^\d{4}-\d{2}-\d{2}/.test(dib) ? 'Tercatat ' + (+dib.slice(8, 10)) + ' ' + MN[+dib.slice(5, 7) - 1] : 'Tercatat'), v: money(t.total), lain: lain && !(t.usd > 0) ? lain + ' · kurs hari ini' : lain,
      delta: c === null ? '' : (c >= 0 ? '↑ +' : '↓ −') + Math.abs(c).toFixed(1).replace('.', ',') + '% dari ' + MN[+pv.p.slice(5, 7) - 1], imp: t.imp, owners: owners, assets: assets, rinci: ui.rinci === undefined ? true : !!ui.rinci };
  }

  var api = { fromState: fromState, bulan: bulan, titik: titik };
  root.HF = root.HF || {};
  root.HF.laporan = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
