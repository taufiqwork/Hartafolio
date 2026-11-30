/**
 * Penulisan piutang (board 18-Piutang-2c sampai 2p): catat piutang baru (+ transaksi Pinjamkan), terima cicilan
 * (transaksi Cicilan diterima / Pelunasan diterima), ubah rencana pelunasan. Murni: dipakai server (src/gas/Piutang.js),
 * tiruan dev, dan uji. Mengembalikan baris yang harus ditulis, atau { error } berisi kalimat untuk pengguna.
 */
(function (root) {
  'use strict';
  function lib(n, p) { return (root.HF && root.HF[n]) || require(p); }
  function ids(state) {
    return { trxList: state.transaksi || [], asetIds: (state.aset || []).map(function (a) { return a.aset_id; }),
      anggotaIds: (state.anggota || []).filter(function (a) { return a.aktif !== false; }).map(function (a) { return a.anggota_id; }),
      lokasiIds: (state.lokasi || []).filter(function (a) { return a.aktif !== false; }).map(function (a) { return a.lokasi_id; }) };
  }
  function cari(state, id) { return (state.piutang || []).filter(function (p) { return p.piutang_id === id && p.status !== 'dihapus'; })[0]; }
  var ISO = /^\d{4}-\d{2}-\d{2}$/;

  /** d = { pemberi_anggota_id, peminjam_nama, aset_id, lokasi_id, jumlah_pokok, cara, jumlah_cicilan, mulai_atau_jatuh_tempo, catatan }; o = { hariIni, jam, now, trxId }. */
  function tambah(state, d, o) {
    var S = lib('schema', './schema.js'), L = lib('ledger', './ledger.js'), Pu = lib('piutang', './piutang.js');
    var nama = String(d.peminjam_nama || '').replace(/\s+/g, ' ').trim(), q = Number(d.jumlah_pokok), n = d.cara === 'cicilan' ? Math.round(Number(d.jumlah_cicilan)) : 1;
    if (!nama) return { error: 'Isi nama peminjam.' };
    if (!(q > 0)) return { error: 'Isi jumlah yang dipinjamkan.' };
    if (d.cara !== 'sekali' && d.cara !== 'cicilan') return { error: 'Pilih cara pelunasan.' };
    if (!(n >= 1 && n <= 60)) return { error: 'Jumlah cicilan 1 sampai 60.' };
    if (!ISO.test(String(d.mulai_atau_jatuh_tempo || '')) || d.mulai_atau_jatuh_tempo <= o.hariIni) return { error: 'Pilih tanggal setelah hari ini.' };
    var p = { piutang_id: S.nextId('PT', (state.piutang || []).map(function (x) { return x.piutang_id; })), pemberi_anggota_id: d.pemberi_anggota_id, peminjam_nama: nama,
      aset_id: d.aset_id, lokasi_id: d.lokasi_id, jumlah_pokok: q, cara: d.cara, jumlah_cicilan: d.cara === 'cicilan' ? n : '', mulai_atau_jatuh_tempo: d.mulai_atau_jatuh_tempo,
      catatan: String(d.catatan || '').trim(), status: 'aktif', dibuat_pada: o.now, diubah_pada: '' };
    var t = Pu.trxPinjam(p, { tanggal: o.hariIni, jam: o.jam, extra: { trx_id: o.trxId, dibuat_pada: o.now } });
    var e = L.validate(t, ids(state));
    if (e.length) return { error: /^saldo:kurang/.test(e[0]) ? 'Saldo aset itu tidak cukup.' : (L.pesan ? L.pesan(e[0]) : e[0]) };
    return { piutang: p, trx: t };
  }

  /** Terima cicilan: jumlah dalam satuan aset, lokasi_id tujuan (bawaan lokasi asal). */
  function terima(state, id, jumlah, lokasiId, o) {
    var L = lib('ledger', './ledger.js'), Pu = lib('piutang', './piutang.js'), p = cari(state, id);
    if (!p) return { error: 'Piutang itu tidak ditemukan.' };
    var st = Pu.status(p, state.transaksi || [], o.hariIni), q = Number(jumlah), err = Pu.validasiTerima(st.sisa, q);
    if (err) return { error: err === 'jumlah:melebihi-sisa' ? 'Lebih besar dari sisa piutang.' : 'Isi jumlah yang diterima.' };
    var t = Pu.trxTerima(p, st.sisa, q, { tanggal: o.hariIni, jam: o.jam, extra: { trx_id: o.trxId, dibuat_pada: o.now, lokasi_id: lokasiId || p.lokasi_id } });
    var e = L.validate(t, ids(state));
    if (e.length) return { error: L.pesan ? L.pesan(e[0]) : e[0] };
    var lunas = q >= st.sisa - 1e-9;
    return { trx: t, patch: lunas ? { status: 'lunas', diubah_pada: p.diubah_pada || '' } : null, lunas: lunas, sisa: lunas ? 0 : Math.round((st.sisa - q) * 1e8) / 1e8 };
  }

  /** Ubah rencana sisa: d = { cara, jumlah_cicilan, mulai_atau_jatuh_tempo, catatan }. */
  function rencana(state, id, d, o) {
    var Pu = lib('piutang', './piutang.js'), p = cari(state, id);
    if (!p) return { error: 'Piutang itu tidak ditemukan.' };
    var st = Pu.status(p, state.transaksi || [], o.hariIni), n = d.cara === 'cicilan' ? Math.round(Number(d.jumlah_cicilan)) : 1;
    if (st.lunas) return { error: 'Piutang ini sudah lunas.' };
    if (d.cara !== 'sekali' && d.cara !== 'cicilan') return { error: 'Pilih cara pelunasan.' };
    if (!(n >= 1 && n <= 60)) return { error: 'Jumlah cicilan 1 sampai 60.' };
    if (!ISO.test(String(d.mulai_atau_jatuh_tempo || '')) || d.mulai_atau_jatuh_tempo <= o.hariIni) return { error: 'Pilih tanggal setelah hari ini.' };
    return { patch: { cara: d.cara, jumlah_cicilan: d.cara === 'cicilan' ? n : '', mulai_atau_jatuh_tempo: d.mulai_atau_jatuh_tempo, catatan: String(d.catatan || '').trim(), diubah_pada: o.now } };
  }

  var api = { tambah: tambah, terima: terima, rencana: rencana };
  root.HF = root.HF || {};
  root.HF.piutangCatat = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
