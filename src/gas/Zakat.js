/**
 * Hartafolio — pembayaran zakat (board 08-Zakat-2j sampai 2q). Aturan di HF.zakatBayar (engine, diuji di Node).
 * Bayar = satu baris Zakat_Bayar (+ satu transaksi "Zakat" bila dari aset). Urungkan = keduanya berstatus "dihapus".
 */

function Zakat_state_() {
  return { transaksi: Repo_read_('Transaksi'), aset: Repo_read_('Aset'), anggota: Repo_read_('Anggota'), lokasi: Repo_read_('Lokasi'),
    pengaturan: Repo_settings_(), zakatBayar: Repo_read_('Zakat_Bayar') };
}

/** d: lihat HF.zakatBayar.buat. trxId dari klien (idempoten bila dikirim ulang). Mengembalikan { bayar, trx }. */
function apiZakatBayar(d, trxId) {
  return Master_dalamKunci_(function () {
    var s = Zakat_state_(), now = Master_now_();
    if (trxId && s.transaksi.some(function (t) { return t.trx_id === trxId; })) {
      var ada = s.zakatBayar.filter(function (b) { return b.trx_id === trxId; })[0];
      if (ada) return { bayar: ada, trx: null, duplikat: true };
    }
    var r = HF.zakatBayar.buat(s, d, { hariIni: now.slice(0, 10), jam: now.slice(11), now: now, trxId: trxId || HF.schema.newTrxId(now.slice(0, 10), String(Date.now()).slice(-6)) });
    if (r.error) throw new Error(r.error);
    if (r.trx) Repo_append_('Transaksi', [r.trx]);
    Repo_append_('Zakat_Bayar', [r.bayar]);
    return r;
  });
}

/** Urungkan pembayaran: Zakat_Bayar dan transaksinya berstatus "dihapus". */
function apiZakatBatal(bayarId) {
  return Master_dalamKunci_(function () {
    var s = Zakat_state_(), r = HF.zakatBayar.batal(s, bayarId), now = Master_now_();
    if (r.error) throw new Error(r.error);
    Repo_update_('Zakat_Bayar', bayarId, r.bayarPatch);
    if (r.trxId) Repo_update_('Transaksi', r.trxId, { status: 'dihapus', diubah_pada: now });
    return { id: bayarId };
  });
}
