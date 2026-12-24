/**
 * DATA CONTOH (demo) untuk Laporan, disalin dari logika board 07-Laporan* dan 07-Laporan-3*. Dipakai dengan `?demo=<keadaan>#/laporan`
 * (`&dari=beranda` untuk board 2g) dan `?demo=default|import#/bulan`. Bisa dihapus bersama src/demo/.
 * Bentuk keluaran sama dengan HF.laporan.fromState / HF.laporan.bulan (lihat src/web/screens/laporan.js).
 */
(function (root) {
  'use strict';
  function vals(mulai, st, dari) {
    st = st || {};
    var per = st.per || (mulai === 'triwulan' ? 'triwulan' : 'bulan');
    var MEM = ['Azlan', 'Al Ghafiqi', 'M. Yahya', 'Yumna'];
    var aM = st.aM === undefined ? (mulai === 'satu-anggota' ? 'Azlan' : null) : st.aM;
    var memOpen = st.memOpen === undefined ? mulai === 'menu-anggota' : !!st.memOpen;
    var usd = st.usd === undefined ? mulai === 'usd' : !!st.usd;
    var exportOpen = st.sheet === undefined ? (mulai === 'export' || mulai === 'export-lengkap') : st.sheet === 'export';
    var em = st.em || (mulai === 'export-lengkap' ? 'cad' : 'lap');
    var kosong = mulai === 'kosong';
    var VAL = { 'Azlan': { 'Emas': 69.4, 'Crypto': 42.5, 'Perak': 15.6, 'Saham': 9.9, 'Mata uang': 4.3 }, 'Al Ghafiqi': { 'Emas': 10.2, 'Crypto': 2.5, 'Saham': 2.0, 'Mata uang': 2.3 }, 'M. Yahya': { 'Emas': 9.9, 'Crypto': 1.8, 'Perak': 0.1, 'Saham': 2.0 }, 'Yumna': { 'Emas': 1.1, 'Crypto': 0.2, 'Mata uang': 0.4 } };
    var CH = { 'Emas': ['+6,1%', 'up'], 'Crypto': ['+4,2%', 'up'], 'Perak': ['+8,0%', 'up'], 'Saham': ['−1,3%', 'down'], 'Mata uang': ['0%', 'flat'] };
    var cats = ['Emas', 'Crypto', 'Perak', 'Saham', 'Mata uang'];
    var val = function (c) { return aM ? (VAL[aM][c] || 0) : MEM.reduce(function (a, m) { return a + (VAL[m][c] || 0); }, 0); };
    var PER_JT = 1e6 / 16420;
    var dot = function (n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
    var money = function (jt) { return usd ? '$ ' + dot(jt * PER_JT) : 'Rp ' + jt.toFixed(1).replace('.', ',') + ' jt'; };
    var delta = function (jt) { return (jt >= 0 ? '+' : '−') + (usd ? '$ ' + dot(Math.abs(jt) * PER_JT) : 'Rp ' + Math.abs(jt).toFixed(1).replace('.', ',') + ' jt'); };
    var fmt = function (jt) { var v = usd ? jt * PER_JT : jt; var a = usd ? Math.abs(v).toFixed(0) : Math.abs(v).toFixed(1).replace('.', ','); return (v > 0 ? '+' : v < 0 ? '−' : '') + (usd ? dot(Math.abs(v)) : a); };
    // Satu deret nilai per akhir bulan (juta Rp) dipakai diagram dan Riwayat bulanan; Mei dari file import: total saja, tanpa rincian anggota.
    var BLN = ['Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov'];
    var NILAI = aM ? { 'Azlan': [null, 130.9, 133.6, 133.1, 135.6, 138.5, 141.7], 'Al Ghafiqi': [null, 15.3, 15.5, 15.5, 15.8, 16.2, 17.0], 'M. Yahya': [null, 13.0, 13.3, 13.3, 13.5, 13.7, 13.8], 'Yumna': [null, 1.6, 1.6, 1.6, 1.7, 1.7, 1.7] }[aM] : [162.1, 160.8, 164.0, 163.5, 166.6, 170.1, 174.2];
    var selisih = function (a, b) { return Math.round((b - a) * 10) / 10; };
    var perBulan = BLN.map(function (l, i) { return i && NILAI[i - 1] !== null ? [l, selisih(NILAI[i - 1], NILAI[i]), NILAI[i - 1]] : null; }).filter(Boolean);
    var data = per === 'bulan' ? perBulan : [['Q3', selisih(NILAI[1], NILAI[4]), NILAI[1]], ['Q4', selisih(NILAI[4], NILAI[6]), NILAI[4]]];
    var max = Math.max.apply(null, data.map(function (d) { return Math.abs(d[1]); })), anyNeg = data.some(function (d) { return d[1] < 0; });
    var bsel = st.bsel === undefined || st.bsel >= data.length ? data.length - 1 : st.bsel;
    var bars = data.map(function (d, bi) { var v = d[1]; return { i: bi, on: bi === bsel, aria: d[0] + ' ' + fmt(v), l: d[0], t: fmt(v), pos: v >= 0, neg: v < 0, up: (v > 0 ? Math.round(v / max * 64) : 0) + 'px', down: (v < 0 ? Math.round(-v / max * 64 * 0.4) + 4 : 0) + 'px' }; });
    var cls = { up: 'hf-delta hf-delta-up', down: 'hf-delta hf-delta-down', flat: 'hf-delta hf-delta-flat' };
    var rows = cats.filter(function (c) { return val(c) > 0; }).sort(function (a, b) { return val(b) - val(a); }).map(function (c, i) { return { k: c, v: money(val(c)), ch: CH[c][0], cls: cls[CH[c][1]], c: 'var(--chart-' + (i + 1) + ')' }; });
    var pilih = data[bsel], pctV = pilih[1] / pilih[2] * 100, rawSum = data.reduce(function (a, d) { return a + d[1]; }, 0);
    var periodTxt = per === 'bulan' ? 'November 2026 (sampai 9 Nov)' : 'Q4 2026 (sampai 9 Nov)';
    var NAMA = { Jun: 'Juni', Jul: 'Juli', Agu: 'Agustus', Sep: 'September', Okt: 'Oktober', Nov: 'November' };
    var last = bsel === data.length - 1;
    var MONTHS = [5, 4, 3, 2, 1, 0].map(function (i) {
      var imp = i === 0, r = imp || NILAI[i - 1] === null ? null : Math.round(selisih(NILAI[i - 1], NILAI[i]) / NILAI[i - 1] * 1000) / 10;
      return { m: BLN[i] + ' 2026', rec: imp ? 'Dari file import' + (aM ? ', tanpa rincian anggota' : '') : 'Tercatat 1 ' + BLN[i + 1], v: NILAI[i] === null ? '—' : money(NILAI[i]), c: imp ? 'import' : r === null ? '—' : r === 0 ? '0%' : (r > 0 ? '+' : '−') + Math.abs(r).toFixed(1).replace('.', ',') + '%', cls: 'hf-delta ' + (!r ? 'hf-delta-flat' : r > 0 ? 'hf-delta-up' : 'hf-delta-down'), href: '#/bulan/' + (imp ? 'import' : 'default') };
    });
    return {
      dari: dari || 'alat', hasData: !kosong, kosong: kosong, per: per, aM: aM, memOpen: memOpen, usd: usd, bsel: bsel, sheet: exportOpen ? 'export' : null,
      periods: [['bulan', 'Bulanan'], ['triwulan', 'Triwulan']].map(function (x) { return { k: x[0], l: x[1], pressed: per === x[0] }; }),
      memLabel: aM || 'Semua anggota', memOpts: [null].concat(MEM).map(function (m) { return { l: m || 'Semua anggota', m: m || '', sel: aM === m }; }),
      headLabel: (last ? periodTxt : (NAMA[data[bsel][0]] || data[bsel][0]) + ' 2026') + (aM ? ' · ' + aM : ''),
      headValue: !pilih[1] ? (usd ? '$ 0' : 'Rp 0') : delta(pilih[1]),
      headPctCls: 'hf-delta ' + (!pilih[1] ? 'hf-delta-flat' : pilih[1] > 0 ? 'hf-delta-up' : 'hf-delta-down'),
      headPct: !pilih[1] ? '0%' : (pctV > 0 ? '↑ +' : '↓ −') + Math.abs(pctV).toFixed(1).replace('.', ',') + '%',
      jmlLabel: per === 'bulan' ? data.length + ' bulan terakhir' : 'Q3 dan Q4', jmlNilai: delta(rawSum),
      chartLabel: per === 'bulan' ? 'Perubahan nilai per bulan, ' + data.length + ' bulan terakhir, sampai Nov 2026' : 'Perubahan nilai per triwulan, Q3 dan Q4',
      chartCaption: '*Angka di atas diagram batang: perubahan nilai (' + (usd ? 'USD' : 'juta Rp') + '), bukan persen.',
      negH: anyNeg ? '40px' : '0px', bars: bars, rows: rows,
      now: { m: 'Nov 2026', rec: 'berjalan · dicatat 1 Des', v: money(NILAI[6]) }, months: MONTHS,
      exX: { ctx: 'Periode dan anggota mengikuti tampilan Laporan. Bisa diganti di sini.', ctxLengkap: 'Data lengkap tidak ikut filter Laporan.', jenis: em === 'cad' ? 'lengkap' : 'ringkasan', periode: per === 'bulan' ? 'November 2026' : 'Triwulan 4 2026', anggota: aM || 'Semua anggota' }
    };
  }

  /** Rincian satu bulan (board 07-Laporan-3, 3a). */
  function bulan(mulai, st) {
    st = st || {};
    var pick = st.pick || (mulai === 'import' ? 'Mei 2026' : 'Okt 2026'), rinci = st.rinci === undefined ? true : !!st.rinci;
    var CLOSED = [['Okt 2026', 170.1, 2.1, 'Tercatat 1 Nov', 'Sep'], ['Sep 2026', 166.6, 1.9, 'Tercatat 1 Okt', 'Agu'], ['Agu 2026', 163.5, -0.3, 'Tercatat 1 Sep', 'Jul'], ['Jul 2026', 164.0, 2.0, 'Tercatat 1 Agu', 'Jun'], ['Jun 2026', 160.8, -0.8, 'Tercatat 1 Jul', 'Mei'], ['Mei 2026', 162.1, null, 'Import', null]];
    var usd = st.usd === undefined ? mulai === 'usd' : !!st.usd, fRp = function (v) { return 'Rp ' + v.toFixed(1).replace('.', ',') + ' jt'; }, fUs = function (v) { return root.HF.format.usd(v * 1e6 / 16420, 0); }, fmt = usd ? fUs : fRp;
    var pc = function (c) { return (c > 0 ? '+' : '−') + Math.abs(c).toFixed(1).replace('.', ',') + '%'; };
    var c = CLOSED.filter(function (x) { return x[0] === pick; })[0], k = c[1] / 170.1;
    var split = function (rows) { var vals = rows.map(function (r) { return Math.round(r[1] * k * 10) / 10; }), tot = Math.round(c[1] * 10) / 10; vals[vals.length - 1] = Math.round((tot - vals.slice(0, -1).reduce(function (a, b) { return a + b; }, 0)) * 10) / 10; return rows.map(function (r, i) { return { n: r[0], v: fmt(vals[i]), p: Math.round(vals[i] / tot * 100) + '%' }; }); };
    return { kosong: false, title: { 'Okt 2026': 'Oktober 2026', 'Mei 2026': 'Mei 2026' }[c[0]] || c[0], m: c[0], rec: c[3], v: fmt(c[1]), lain: (usd ? fRp : fUs)(c[1]) + (c[2] === null ? ' · kurs hari ini' : ''), delta: c[2] === null ? '' : (c[2] >= 0 ? '↑ ' : '↓ ') + pc(c[2]) + ' dari ' + c[4], imp: c[2] === null,
      owners: split([['Azlan', 138.5], ['Al Ghafiqi', 16.2], ['M. Yahya', 13.7], ['Yumna', 1.7]]), assets: split([['Emas', 82.5], ['Crypto', 47.8], ['Perak', 15.7], ['Saham', 12.1], ['Mata uang', 12.0]]), rinci: rinci };
  }
  root.HF = root.HF || {};
  root.HF.laporanDemo = { vals: vals, bulan: bulan };
})(typeof globalThis !== 'undefined' ? globalThis : this);
