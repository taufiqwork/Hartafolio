/**
 * Hartafolio — nilai bulanan (tab Snapshot). Dicatat sekali untuk bulan yang baru lewat, saat pembaruan harga berjalan
 * (tiap 3 jam lewat hargaOtomatis, dan saat aplikasi dibuka lewat apiHargaSegarkan). Aturan di HF.snapshot (engine).
 * Tidak pernah ditulis ulang: bulan yang sudah ada dilewati.
 */
function Snapshot_catat_() {
  var now = Master_now_();
  var s = { transaksi: Repo_read_('Transaksi'), aset: Repo_read_('Aset'), piutang: Repo_read_('Piutang'), harga: Repo_prices_() };
  if (!HF.snapshot.perlu(s, Repo_read_('Snapshot'), now.slice(0, 10))) return null;
  return Master_dalamKunci_(function () {
    var p = HF.snapshot.perlu(s, Repo_read_('Snapshot'), now.slice(0, 10)); // dibaca ulang di dalam kunci: dua pemicu bersamaan tidak menulis dobel
    if (!p) return null;
    var rows = HF.snapshot.buat(s, p, now);
    Repo_append_('Snapshot', rows);
    return { periode: p, baris: rows.length };
  });
}
