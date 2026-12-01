/**
 * Hartafolio — simpan dan urungkan import (board 10-Import). Pemeriksaan dijalankan ulang di server dengan HF.impor
 * (aturan sama dengan layar Periksa), lalu semua baris ditulis dalam satu kunci. Urungkan (7 hari) = transaksi batch itu
 * berstatus "dihapus", aset buatan batch yang tidak dipakai lagi "dihapus", nilai bulanannya tidak dipakai (Pengaturan impor_batal).
 */
var IMPOR_HARI = 7;

/** book = { sheets } hasil baca file di perangkat; opt = { lengkapi, lewati, anggota, lokasi, batch } (anggota/lokasi: pilihan Tentukan). */
function apiImpor(book, opt) {
  return Master_dalamKunci_(function () {
    var s = apiState(), now = Master_now_(), batch = String(opt && opt.batch || '').replace(/[^A-Z0-9]/gi, '').toUpperCase().slice(0, 6) || String(Date.now()).slice(-6);
    var hasil = HF.impor.analisis(s, book, opt || {});
    if (hasil.masalah) throw new Error(hasil.masalah === 'kosong' ? 'File ini kosong.' : 'Ini bukan template Hartafolio.');
    var r = HF.impor.baris(s, hasil, { now: now, batch: batch, opsi: opt || {} });
    if (!r.trx.length && !r.nilai.length) throw new Error('Tidak ada baris yang bisa disimpan.');
    Repo_append_('Anggota', r.anggota); // anggota dan lokasi baru dari Tentukan › Tambahkan, ditulis sebelum transaksinya
    Repo_append_('Lokasi', r.lokasi);
    Repo_append_('Aset', r.aset);
    Repo_append_('Harga', r.harga);
    Repo_append_('Transaksi', r.trx);
    Repo_append_('Riwayat_Nilai', r.nilai);
    Cadangan_set_('impor_terakhir', batch + '|' + now + '|' + (r.trx.length + r.nilai.length), 'Import terakhir (batch|waktu|baris), bisa diurungkan ' + IMPOR_HARI + ' hari');
    return { batch: batch, trx: r.trx.length, nilai: r.nilai.length, aset: r.aset.length, anggota: r.anggota.length, lokasi: r.lokasi.length, saldoAwal: r.trx.filter(function (t) { return t.jenis === 'Saldo awal'; }).length, gagal: r.gagal, waktu: now };
  });
}

function apiImporUrungkan(batch) {
  return Master_dalamKunci_(function () {
    var P = Repo_settings_(), last = String(P.impor_terakhir || '').split('|'), now = Master_now_();
    if (last[0] !== batch) throw new Error('Import ini tidak bisa diurungkan lagi.');
    if (Date.now() - new Date(String(last[1]).replace(' ', 'T') + ':00+07:00').getTime() > IMPOR_HARI * 864e5) throw new Error('Lewat ' + IMPOR_HARI + ' hari, import ini tidak bisa diurungkan lagi.');
    var tanda = '-IM' + batch, trx = Repo_read_('Transaksi'), n = 0, dipakai = {};
    trx.forEach(function (t) {
      if (String(t.trx_id).indexOf(tanda) >= 0 && t.status !== 'dihapus') { Repo_update_('Transaksi', t.trx_id, { status: 'dihapus', diubah_pada: now }); n++; }
      else if (t.status !== 'dihapus') dipakai[t.aset_id] = true;
    });
    Repo_read_('Aset').forEach(function (a) { if (String(a.dibuat_pada) === String(last[1]) && !dipakai[a.aset_id] && a.status === 'aktif') Repo_update_('Aset', a.aset_id, { status: 'dihapus' }); });
    // Anggota dan lokasi yang dibuat import ini (waktu buat sama dengan batch) dinonaktifkan bila tidak dipakai transaksi lain.
    var sisa = Repo_read_('Transaksi').filter(function (t) { return t.status !== 'dihapus'; }), ang = {}, lok = {};
    sisa.forEach(function (t) { ang[t.anggota_id] = ang[t.anggota_tujuan_id] = true; lok[t.lokasi_id] = lok[t.lokasi_tujuan_id] = true; });
    Repo_read_('Anggota').forEach(function (a) { if (String(a.dibuat_pada) === String(last[1]) && a.aktif && !a.is_pengelola && !ang[a.anggota_id]) Repo_update_('Anggota', a.anggota_id, { aktif: false }); });
    Repo_read_('Lokasi').forEach(function (l) { if (String(l.dibuat_pada) === String(last[1]) && l.aktif && !lok[l.lokasi_id]) Repo_update_('Lokasi', l.lokasi_id, { aktif: false }); });
    var nilai = Repo_read_('Riwayat_Nilai').filter(function (r) { return r.anggota_id === 'IMPOR-' + batch; }).length;
    Cadangan_set_('impor_batal', HF.impor.batal(P).concat([batch]).join(','), 'Import yang diurungkan (nilai bulanannya tidak dipakai)');
    Cadangan_set_('impor_terakhir', '', 'Import terakhir (batch|waktu|baris), bisa diurungkan ' + IMPOR_HARI + ' hari');
    return { batch: batch, baris: n + nilai };
  });
}
