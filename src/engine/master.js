/**
 * Anggota dan Lokasi (Alat › Anggota, Alat › Lokasi; board 12-Anggota*, 13-Lokasi*): daftar dengan ringkasan, dan teks lembar Hapus.
 * Satu bentuk untuk data contoh (src/demo/master-demo.js) dan data nyata (fromState).
 * Baris: { id, a (nama), sub, n (jumlah posisi aset), riwayat (pernah dipakai transaksi), rec (catatan asli untuk form) }.
 */
(function (root) {
  'use strict';
  var COPY = {
    anggota: { title: 'Anggota', intro: 'Keluarga yang asetnya dicatat. Tiap anggota punya portofolio sendiri.', cta: 'Tambah anggota', hapus: 'Hapus anggota', ubah: 'Anggota diperbarui' },
    lokasi: { title: 'Lokasi', intro: 'Tempat aset disimpan: brankas, exchange, atau broker.', cta: 'Tambah lokasi', hapus: 'Hapus lokasi', ubah: 'Lokasi diperbarui' }
  };

  /** Teks lembar Hapus: ditolak bila masih punya aset (teks board), ditolak bila hanya punya riwayat (tidak digambar board), selain itu konfirmasi. */
  function hapusSheet(kind, r) {
    var ang = kind === 'anggota';
    if (r.n > 0) return { ditolak: true, title: (ang ? 'Anggota' : 'Lokasi') + ' belum bisa dihapus',
      desc: r.a + (ang ? ' masih punya ' : ' masih menyimpan ') + r.n + ' aset. Pindahkan ' + (ang ? 'semua asetnya ke anggota lain' : 'asetnya ke lokasi lain') + ' lewat Catat, jenis Pindah, lalu hapus.', primary: 'Mengerti' };
    if (r.riwayat) return { ditolak: true, title: (ang ? 'Anggota' : 'Lokasi') + ' belum bisa dihapus',
      desc: r.a + ' sudah ada di riwayat transaksi. Yang sudah dipakai tidak bisa dihapus supaya riwayat tetap utuh.', primary: 'Mengerti' };
    return { ditolak: false, title: 'Hapus ' + r.a + '?', desc: (ang ? 'Anggota ini belum punya aset atau riwayat.' : 'Lokasi ini belum dipakai.') + ' Tindakan ini tidak bisa dibatalkan.', primary: COPY[kind].hapus, batal: 'Batal', toast: r.a + ' dihapus' };
  }

  function fromState(s, kind) {
    var F = root.HF.format, V = root.HF.valuation, B = root.HF.beranda, Lg = root.HF.ledger; // dibaca saat dipakai: urutan muat Apps Script menurut abjad
    var all = s.transaksi || [], trx = all.filter(function (t) { return !t.status || t.status === 'aktif'; });
    var hp = B.hargaPerkiraan(s, trx), bal = Lg.balances(trx), A = {}, per = {}, dipakai = {};
    (s.aset || []).forEach(function (a) { A[a.aset_id] = a; });
    Object.keys(bal).forEach(function (k) {
      if (!(bal[k] > 0)) return;
      var p = Lg.parseKey(k), id = kind === 'anggota' ? p.anggota_id : p.lokasi_id, a = A[p.aset_id], h = a ? V.hargaIdr(a, hp.prices, hp.kurs) : null;
      var c = per[id] = per[id] || { n: 0, nilai: 0 }; c.n++; if (h > 0) c.nilai += h * bal[k];
    });
    all.forEach(function (t) {
      if (kind === 'anggota') { dipakai[t.anggota_id] = true; if (t.anggota_tujuan_id) dipakai[t.anggota_tujuan_id] = true; }
      else { dipakai[t.lokasi_id] = true; if (t.lokasi_tujuan_id) dipakai[t.lokasi_tujuan_id] = true; }
    });
    var rows = (kind === 'anggota' ? s.anggota : s.lokasi || []).filter(function (x) { return x.aktif !== false; }).map(function (x) {
      var id = kind === 'anggota' ? x.anggota_id : x.lokasi_id, c = per[id] || { n: 0, nilai: 0 };
      var sub = kind === 'anggota' ? x.hubungan + ' · ' + (c.n ? c.n + ' aset · ' + F.rupiahShort(c.nilai) : 'Belum ada aset') : x.jenis + ' · ' + (c.n ? c.n + ' aset' : 'belum dipakai');
      return { id: id, a: x.nama, sub: sub, n: c.n, riwayat: !!dipakai[id], rec: x };
    });
    return { kind: kind, rows: rows };
  }

  var api = { fromState: fromState, hapusSheet: hapusSheet, COPY: COPY };
  root.HF = root.HF || {};
  root.HF.master = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
