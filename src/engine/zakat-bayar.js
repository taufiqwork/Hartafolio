/**
 * Pembayaran zakat (board 08-Zakat-2j sampai 2q): satu baris Zakat_Bayar, dan bila dibayar dari aset satu transaksi jenis "Zakat"
 * yang mengurangi aset itu (link_id = bayar_id). Murni: dipakai server (src/gas/Zakat.js), tiruan dev, dan uji.
 * Urungkan = kedua baris berstatus "dihapus" (tidak ada hapus fisik).
 */
(function (root) {
  'use strict';
  function lib(n, p) { return (root.HF && root.HF[n]) || require(p); }

  /**
   * d = { anggota_id, logam, haul_id, jumlah_idr, sumber: 'luar'|'aset', aset_id?, lokasi_id?, jumlah? (satuan aset), harga_per_unit? }
   * o = { hariIni, jam, now, trxId }. Mengembalikan { bayar, trx|null } atau { error: kalimat untuk pengguna }.
   */
  function buat(state, d, o) {
    var S = lib('schema', './schema.js'), Z = lib('zakat', './zakat.js'), L = lib('ledger', './ledger.js');
    d = d || {}; o = o || {};
    var jml = Number(d.jumlah_idr);
    if (!(jml > 0)) return { error: 'Isi jumlah yang dibayar.' };
    if (Z.LOGAM.indexOf(d.logam) < 0) return { error: 'Logam zakat tidak dikenal.' };
    if (d.sumber !== 'luar' && d.sumber !== 'aset') return { error: 'Pilih dibayar dari mana.' };
    var bayarAll = state.zakatBayar || [];
    var rows = Z.hitung({ trx: state.transaksi || [], aset: state.aset || [], anggota: state.anggota || [], bayar: bayarAll, pengaturan: state.pengaturan || {}, hariIni: o.hariIni });
    var r = rows.filter(function (x) { return x.anggota_id === d.anggota_id && x.logam === d.logam; })[0];
    if (!r || r.haul_id !== d.haul_id || !(r.status_haul === 'jatuh tempo' || r.status_haul === 'terlambat')) return { error: 'Haul ini tidak sedang jatuh tempo. Muat ulang lalu coba lagi.' };
    var bayarId = S.nextId('ZB', bayarAll.map(function (b) { return b.bayar_id; }));
    var trx = null;
    if (d.sumber === 'aset') {
      var q = Math.round(Number(d.jumlah) * 1e6) / 1e6; // Rp dibulatkan ke rupiah membuat 2,5 g jadi 2,49999993 g; 6 desimal cukup (0,000001 token PAXG ≈ Rp 70)
      if (!d.aset_id || !d.lokasi_id || !(q > 0)) return { error: 'Pilih aset yang dikurangi.' };
      trx = { trx_id: o.trxId, tanggal: o.hariIni, jam: o.jam || '', jenis: 'Zakat', anggota_id: d.anggota_id, aset_id: d.aset_id, lokasi_id: d.lokasi_id,
        jumlah: q, harga_per_unit: Number(d.harga_per_unit) || '', harga_mata_uang: 'IDR', link_id: bayarId, catatan: 'Zakat ' + d.logam, sumber: 'manual', status: 'aktif', dibuat_pada: o.now };
      var e = L.validate(trx, { trxList: state.transaksi || [], asetIds: (state.aset || []).map(function (a) { return a.aset_id; }),
        anggotaIds: (state.anggota || []).map(function (a) { return a.anggota_id; }), lokasiIds: (state.lokasi || []).map(function (a) { return a.lokasi_id; }) });
      if (e.length) return { error: /^saldo:kurang/.test(e[0]) ? 'Saldo aset itu tidak cukup.' : L.pesan ? L.pesan(e[0]) : e[0] };
    }
    var bayar = { bayar_id: bayarId, haul_id: d.haul_id, anggota_id: d.anggota_id, logam: d.logam, jumlah_idr: Math.round(jml), tanggal_bayar: o.hariIni,
      sumber: d.sumber, aset_id: trx ? d.aset_id : '', trx_id: trx ? trx.trx_id : '', status: 'aktif', dibuat_pada: o.now };
    return { bayar: bayar, trx: trx };
  }

  /** Urungkan: { bayarPatch, trxId|null } atau { error }. Hanya pembayaran yang masih aktif. */
  function batal(state, bayarId) {
    var b = (state.zakatBayar || []).filter(function (x) { return x.bayar_id === bayarId; })[0];
    if (!b || b.status === 'dihapus') return { error: 'Pembayaran itu tidak ditemukan.' };
    return { bayarPatch: { status: 'dihapus' }, trxId: b.trx_id || null };
  }

  var api = { buat: buat, batal: batal };
  root.HF = root.HF || {};
  root.HF.zakatBayar = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
