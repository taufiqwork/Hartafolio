/**
 * Hartafolio — piutang (board 18-Piutang). Aturan di HF.piutangCatat dan HF.piutang (engine, diuji di Node).
 * Catat = baris Piutang + transaksi Pinjamkan; terima = transaksi Cicilan/Pelunasan diterima; ubah rencana = ubah baris Piutang.
 * Tidak ada hapus fisik. trx_id dari klien membuat pengiriman ulang tidak dobel.
 */

function Piutang_state_() {
  return { transaksi: Repo_read_('Transaksi'), aset: Repo_read_('Aset'), anggota: Repo_read_('Anggota'), lokasi: Repo_read_('Lokasi'), piutang: Repo_read_('Piutang') };
}
function Piutang_o_(trxId) {
  var now = Master_now_();
  return { hariIni: now.slice(0, 10), jam: now.slice(11), now: now, trxId: trxId || HF.schema.newTrxId(now.slice(0, 10), String(Date.now()).slice(-6)) };
}
function Piutang_ada_(s, trxId) { return trxId && s.transaksi.some(function (t) { return t.trx_id === trxId; }); }

function apiPiutangTambah(d, trxId) {
  return Master_dalamKunci_(function () {
    var s = Piutang_state_();
    if (Piutang_ada_(s, trxId)) { var t0 = s.transaksi.filter(function (t) { return t.trx_id === trxId; })[0]; return { piutang: s.piutang.filter(function (p) { return p.piutang_id === t0.link_id; })[0], duplikat: true }; }
    var r = HF.piutangCatat.tambah(s, d, Piutang_o_(trxId));
    if (r.error) throw new Error(r.error);
    Repo_append_('Piutang', [r.piutang]);
    Repo_append_('Transaksi', [r.trx]);
    return r;
  });
}

function apiPiutangTerima(id, jumlah, lokasiId, trxId) {
  return Master_dalamKunci_(function () {
    var s = Piutang_state_();
    if (Piutang_ada_(s, trxId)) return { duplikat: true };
    var r = HF.piutangCatat.terima(s, id, jumlah, lokasiId, Piutang_o_(trxId));
    if (r.error) throw new Error(r.error);
    Repo_append_('Transaksi', [r.trx]);
    if (r.patch) Repo_update_('Piutang', id, r.patch);
    return r;
  });
}

function apiPiutangRencana(id, d) {
  return Master_dalamKunci_(function () {
    var r = HF.piutangCatat.rencana(Piutang_state_(), id, d, Piutang_o_(''));
    if (r.error) throw new Error(r.error);
    Repo_update_('Piutang', id, r.patch);
    return r;
  });
}
