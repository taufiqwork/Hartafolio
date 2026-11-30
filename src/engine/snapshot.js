/**
 * Nilai bulanan (tab Snapshot): satu catatan tertutup per bulan, ditulis otomatis sesudah tanggal 1 untuk bulan yang baru lewat,
 * tidak pernah dihitung ulang (design-system "Snapshot merged into Laporan"). Saldo = transaksi sampai akhir bulan itu;
 * harga = harga terakhir saat dicatat. Piutang berjalan ikut dengan lokasi_id "PIUTANG" (tetap harta pemberi).
 */
(function (root) {
  'use strict';
  function lib(n, p) { return (root.HF && root.HF[n]) || require(p); }
  function akhirBulan(periode) { var y = +periode.slice(0, 4), m = +periode.slice(5, 7); return periode + '-' + ('0' + new Date(Date.UTC(y, m, 0)).getUTCDate()).slice(-2); }
  function bulanLalu(hariIni) { var y = +hariIni.slice(0, 4), m = +hariIni.slice(5, 7) - 1; if (m === 0) { y--; m = 12; } return y + '-' + ('0' + m).slice(-2); }

  /** Bulan yang belum dicatat (bulan lalu), atau null bila sudah ada / belum ada transaksi sampai akhir bulan itu. */
  function perlu(state, rows, hariIni) {
    var p = bulanLalu(hariIni), akhir = akhirBulan(p);
    if ((rows || []).some(function (r) { return String(r.periode) === p; })) return null;
    var ada = (state.transaksi || []).some(function (t) { return (!t.status || t.status === 'aktif') && String(t.tanggal) <= akhir; });
    return ada ? p : null;
  }

  /** Baris Snapshot untuk periode 'YYYY-MM'. */
  function buat(state, periode, now) {
    var Lg = lib('ledger', './ledger.js'), V = lib('valuation', './valuation.js'), B = lib('beranda', './beranda.js'), Pu = lib('piutang', './piutang.js');
    var akhir = akhirBulan(periode), trx = (state.transaksi || []).filter(function (t) { return (!t.status || t.status === 'aktif') && String(t.tanggal) <= akhir; });
    var A = {}; (state.aset || []).forEach(function (a) { A[a.aset_id] = a; });
    var hp = B.hargaPerkiraan(state, (state.transaksi || []).filter(function (t) { return !t.status || t.status === 'aktif'; })), kurs = hp.kurs || 0, bal = Lg.balances(trx), rows = [];
    var push = function (ag, a, lok, q) {
      var h = V.hargaIdr(a, hp.prices, hp.kurs); if (h === null || !(q > 1e-12)) return;
      rows.push({ periode: periode, dibuat_pada: now, anggota_id: ag, aset_id: a.aset_id, lokasi_id: lok, jumlah: q, harga_idr: h, nilai_idr: Math.round(q * h), nilai_usd: kurs > 0 ? Math.round(q * h / kurs * 100) / 100 : '', kurs_usdidr: kurs || '' });
    };
    Object.keys(bal).forEach(function (k) { var p = Lg.parseKey(k), a = A[p.aset_id]; if (a) push(p.anggota_id, a, p.lokasi_id, bal[k]); });
    (state.piutang || []).filter(function (p) { return p.status !== 'dihapus'; }).forEach(function (p) {
      var st = Pu.status(p, trx, akhir), a = A[p.aset_id];
      var dipinjam = trx.some(function (t) { return t.jenis === 'Pinjamkan' && t.link_id === p.piutang_id; });
      if (a && dipinjam && st.sisa > 0) push(p.pemberi_anggota_id, a, 'PIUTANG', st.sisa);
    });
    return rows;
  }

  var api = { perlu: perlu, buat: buat, akhirBulan: akhirBulan, bulanLalu: bulanLalu };
  root.HF = root.HF || {};
  root.HF.snapshot = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
