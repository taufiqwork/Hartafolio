/**
 * Harga terkini (layar 11): daftar harga pasar aset otomatis, perubahan 24 jam, garis tren 7 hari, status "Live".
 * Aturan (Ticon, 30 Nov 2026): jam tampil sampai menit ("14.32"); "Live" bila pembaruan terakhir kurang dari 4 jam (jadwal tiap 3 jam),
 * selain itu keadaan gagal dengan "Coba lagi"; perubahan 24 jam butuh harga dari kemarin (aset baru tampil "-"); garis tren dari harga tersimpan 7 hari.
 * Aset manual, terkunci manual, tersembunyi, dihapus, dan Rupiah tidak tampil. Bentuk baris sama dengan data contoh board 11-Harga (src/demo/harga-demo.js).
 */
(function (root) {
  'use strict';
  var CHIPS = ['Semua', 'Crypto', 'Emas & perak', 'Saham', 'Kurs'];
  var LIVE_JAM = 4, HARI7 = 7 * 864e5, SAMPEL = 8;

  function ms(w) { var m = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})/.exec(String(w || '')); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) : null; }
  function jam(w) { var m = /(\d{2}):(\d{2})/.exec(String(w || '')); return m ? m[1] + '.' + m[2] : ''; }
  function kelompok(a) {
    if (a.kelas === 'Crypto') return 'Crypto';
    if (a.kelas === 'Emas' || a.kelas === 'Perak') return 'Emas & perak';
    if (a.kelas === 'Saham') return 'Saham';
    if (a.kelas === 'Mata uang') return 'Kurs';
    return null;
  }
  function tampil(a) { return a.status === 'aktif' && !a.kunci_manual && ['coingecko', 'logam', 'saham', 'kurs'].indexOf(a.sumber_harga) >= 0 && !!kelompok(a); }

  /** Harga pada atau sebelum waktu t dari seri [[waktu, harga], ...] urut naik; null bila belum ada. */
  function pada(seri, t) {
    var v = null;
    for (var i = 0; i < seri.length; i++) { var w = ms(seri[i][0]); if (w !== null && w <= t) v = seri[i][1]; else if (w !== null && w > t) break; }
    return v;
  }
  /** Perubahan persen 24 jam dan 8 titik garis tren (nilai 1 sampai 9, kecil = tinggi di layar) dari seri harga asli. */
  function tren(seri, now) {
    var akhir = seri.length ? seri[seri.length - 1][1] : null, pts = [6, 6, 6, 6, 6, 6, 6, 6], ch = null;
    if (akhir === null || now === null) return { ch: null, pts: pts };
    var lama = pada(seri, now - 864e5);
    if (lama !== null && lama > 0) ch = (akhir - lama) / lama * 100;
    var mulai = now - HARI7, nilai = [], lo = Infinity, hi = -Infinity, i, t, x;
    for (i = 0; i < SAMPEL; i++) {
      t = mulai + (now - mulai) * i / (SAMPEL - 1); x = pada(seri, t);
      if (x === null) { var d = seri.filter(function (s) { return ms(s[0]) >= mulai; })[0]; x = d ? d[1] : akhir; }
      nilai.push(x); lo = Math.min(lo, x); hi = Math.max(hi, x);
    }
    if (hi > lo) pts = nilai.map(function (y) { return Math.round(9 - 8 * (y - lo) / (hi - lo)); });
    return { ch: ch, pts: pts };
  }
  function chText(ch) {
    if (ch === null) return { t: '-', k: 0 };
    var r = Math.round(ch * 10) / 10;
    if (r === 0) return { t: '0,0%', k: 0 };
    return { t: (r > 0 ? '+' : root.HF.format.MINUS) + Math.abs(r).toFixed(1).replace('.', ',') + '%', k: r > 0 ? 1 : -1 };
  }
  /** Huruf di lingkaran kartu Beranda (board Main): ₿ untuk BTC, Au/Ag untuk emas/perak, $ untuk USD, selain itu huruf pertama kode. */
  function ikon(a) {
    var k = (a.simbol || a.nama || '?').toUpperCase(), M = { BTC: '₿', ETH: 'Ξ', USD: '$', EUR: '€', JPY: '¥', GBP: '£' };
    if (a.kelas === 'Emas') return 'Au';
    if (a.kelas === 'Perak') return 'Ag';
    return M[k] || k.charAt(0);
  }
  /**
   * Kartu "Harga terkini" di Beranda (board Main): sampai 4 aset yang dimiliki, bergantian per kelompok (crypto, emas & perak, saham, kurs)
   * supaya tidak seragam. Baris: [nama, ket, ikon, nada, harga, perubahan, arah, 7 titik]. Tanpa aset dimiliki = {} (kartu disembunyikan).
   */
  /** Harga dalam dolar di bawah Rupiah ("$ 90.274", "$ 144,95", "$ 0,2509"), untuk semua aset kecuali Dolar AS sendiri; tanpa kurs: kosong. */
  function dolar(a, h, kurs) {
    if (!(kurs > 0) || (a.sumber_harga === 'kurs' && (a.kode_sumber || a.simbol) === 'USD')) return '';
    var v = h / kurs; return root.HF.format.usd(v, v >= 100 ? 0 : v >= 1 ? 2 : 4);
  }

  function kartu(state, seri) {
    var d = fromState(state, seri), F = root.HF.format, B = root.HF.beranda, per = {}, pilih = [], i;
    d.rows.forEach(function (r) { if (r.own) (per[r.grp] = per[r.grp] || []).push(r); });
    for (i = 0; pilih.length < 4; i++) {
      var ada = false;
      CHIPS.slice(1).forEach(function (g) { var r = (per[g] || [])[i]; if (r) { ada = true; if (pilih.length < 4) pilih.push(r); } });
      if (!ada) break;
    }
    if (!pilih.length) return {};
    var harga = pilih.map(function (r) {
      var arah = r.k > 0 ? 'up' : (r.k < 0 ? 'down' : 'flat'), pts = r.pts.slice(1).map(function (v) { return 10 - v; });
      return [r.n, r.s, r.ik, r.tn, r.h >= 1e9 ? F.rupiahShort(r.h) : r.p, (r.k > 0 ? '↑ ' : (r.k < 0 ? '↓ ' : '')) + r.ch, arah, pts, r.u];
    });
    return { harga: harga, live: d.jam, hargaStale: !d.live };
  }

  /** Nama dan keterangan baris, mengikuti board: crypto dan logam "Nama / SIMBOL", logam fisik "Emas / per gram", saham dan kurs "KODE / Nama". */
  function label(a) {
    if (a.kelas === 'Saham' || a.kelas === 'Mata uang') return [a.simbol, a.nama && a.nama !== a.simbol ? a.nama : (a.kelas === 'Saham' ? 'per ' + a.satuan : '')];
    if (a.bentuk === 'Fisik') return [a.nama || a.simbol, 'per ' + a.satuan];
    var oz = (a.kelas === 'Emas' || a.kelas === 'Perak') && a.sumber_harga !== 'saham' && a.gram_per_unit > 31 && a.gram_per_unit < 32;
    return [a.nama || a.simbol, a.simbol + (oz ? ' · per oz' : '')];
  }

  /**
   * state: apiState(); seri: { aset_id: [[waktu, harga], ...] } dari apiHargaSeri. Mengembalikan { rows, status, stale, ... }.
   * Baris: { id, n, s, p, ch, k (-1, 0, 1), pts [8 angka], own, grp }.
   */
  function fromState(state, seri) {
    var F = root.HF.format, V = root.HF.valuation, B = root.HF.beranda, Lg = root.HF.ledger; // dibaca saat dipakai: urutan muat Apps Script menurut abjad
    seri = seri || {};
    var trx = (state.transaksi || []).filter(function (t) { return !t.status || t.status === 'aktif'; });
    var hp = B.hargaPerkiraan(Object.assign({}, state, { transaksi: [] }), []), bal = Lg.balances(trx), dimiliki = {};
    Object.keys(bal).forEach(function (k) { if (bal[k] > 0) dimiliki[Lg.parseKey(k).aset_id] = true; });
    var now = ms(state.serverWaktu), kursSeri = ((state.harga || {}).kursSeries || []).map(function (x) { return [x.waktu, x.harga]; });
    var rows = [], ok = '';
    (state.aset || []).forEach(function (a) {
      if (!tampil(a)) return;
      var h = V.hargaIdr(a, hp.prices, hp.kurs), p = (state.harga && state.harga.terakhir || {})[a.aset_id];
      if (!(h > 0)) return;
      if (p && p.sumber !== 'manual' && p.waktu > ok) ok = p.waktu;
      var s = a.sumber_harga === 'kurs' && (a.kode_sumber || 'USD') === 'USD' ? kursSeri : (seri[a.aset_id] || []), t = tren(s, now), c = chText(t.ch);
      var lb = label(a); rows.push({ h: h, ik: ikon(a), tn: a.kelas === 'Emas' || a.kelas === 'Perak' ? 'gold' : 'brand', id: a.aset_id, n: lb[0], s: lb[1], p: F.rupiah(h), u: dolar(a, h, hp.kurs), ch: c.t, k: c.k, pts: t.pts, own: !!dimiliki[a.aset_id], grp: kelompok(a) });
    });
    var urut = CHIPS.slice(1); rows = rows.map(function (r, i) { return [r, i]; }).sort(function (a, b) { return urut.indexOf(a[0].grp) - urut.indexOf(b[0].grp) || a[1] - b[1]; }).map(function (x) { return x[0]; }); // kelompok berurutan seperti chip, di dalamnya urutan katalog
    var log = String((state.pengaturan || {}).harga_terakhir || ''), m = /^(\d{4}-\d{2}-\d{2} \d{2}:\d{2})/.exec(log), run = m ? m[1] : '', gagalTotal = /GAGAL/.test(log);
    var live = !!run && !gagalTotal && now !== null && now - ms(run) < LIVE_JAM * 36e5;
    return { rows: rows, live: live, jam: jam(live ? run : (ok || run)), sejak: jam(ok || run), chips: CHIPS, kosong: rows.length === 0 };
  }

  /** Model tampilan dari data + ui { grp, own }. Sama untuk data contoh dan nyata. */
  function view(d, ui) {
    ui = ui || {};
    var grp = ui.grp || 'Semua', own = !!ui.own;
    var rows = d.rows.filter(function (r) { return (grp === 'Semua' || r.grp === grp) && (!own || r.own); });
    return {
      chips: d.chips.map(function (l) { return { l: l, pressed: grp === l }; }), rows: rows, noRows: rows.length === 0, own: own, stale: !d.live,
      status: d.live ? 'Live · diperbarui ' + d.jam : 'Terakhir diperbarui ' + d.jam, refresh: d.live ? 'Segarkan' : 'Coba lagi',
      banner: d.live ? '' : 'Gagal memperbarui sejak ' + d.sejak + '. Nilai aset memakai harga terakhir.'
    };
  }

  var api = { kartu: kartu, dolar: dolar, fromState: fromState, view: view, tren: tren, chText: chText, kelompok: kelompok, CHIPS: CHIPS, jam: jam };
  root.HF = root.HF || {};
  root.HF.hargaTerkini = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
