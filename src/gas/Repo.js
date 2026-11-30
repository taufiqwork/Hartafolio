/**
 * Hartafolio — akses data Google Sheet (Apps Script).
 * Logika aturan ada di engine (src/engine); file ini hanya membaca dan menulis baris.
 * Aturan data: header diperiksa sebelum menulis, ID tidak pernah berubah, tidak ada hapus fisik,
 * transaksi dikirim ulang dengan trx_id yang sama tidak menggandakan baris.
 */

var REPO_LOCK_MS = 20000;

function Repo_ss_() { return SpreadsheetApp.getActiveSpreadsheet(); }

var REPO_SHEETS_ = {}; // tab yang sudah dicari dalam satu eksekusi (Apps Script mengosongkan variabel global tiap panggilan)
function Repo_sheet_(tab) {
  var sh = REPO_SHEETS_[tab] || (REPO_SHEETS_[tab] = Repo_ss_().getSheetByName(tab));
  if (!sh) throw new Error('Tab "' + tab + '" tidak ada. Jalankan Hartafolio › Siapkan sheet.');
  return sh;
}

/** Pastikan urutan kolom sama dengan skema. Kolom tambahan di kanan boleh (versi skema lebih baru). */
function Repo_checkHeader_(tab, sh) {
  var n = Math.max(sh.getLastColumn(), HF.schema.colNames(tab).length);
  var header = sh.getRange(1, 1, 1, n).getValues()[0];
  var r = HF.schema.checkHeader(tab, header);
  if (!r.ok && r.mismatches.every(function (m) { return m.got === ''; })) {
    // Hanya kolom baru di kanan yang kosong (mis. kolom hilang atau Sheet belum dimigrasi): lengkapi sendiri, jangan menghentikan aplikasi.
    Repo_ensureGrid_(sh, sh.getMaxRows(), HF.schema.colNames(tab).length);
    r.mismatches.forEach(function (m) { sh.getRange(1, m.col, 1, 1).setValue(m.want); });
    Setup_dropProtection_(sh); Setup_protectHeader_(sh, tab);
    return;
  }
  if (!r.ok) throw new Error('Header tab "' + tab + '" berubah (kolom ' + r.mismatches[0].col + ': seharusnya "' + r.mismatches[0].want + '"). Kembalikan header atau jalankan Siapkan sheet.');
}

/** Sheet baru hanya 1000 baris x 26 kolom; menulis di luar grid melempar galat. Tambah baris/kolom bila kurang. */
function Repo_ensureGrid_(sh, rows, cols) {
  var r = sh.getMaxRows(), c = sh.getMaxColumns();
  if (r < rows) sh.insertRowsAfter(r, rows - r);
  if (c < cols) sh.insertColumnsAfter(c, cols - c);
}

/** Semua baris tab sebagai objek (baris tanpa ID dilewati). */
function Repo_read_(tab) {
  // Satu panggilan ke Sheet (header + isi sekaligus), bukan empat: apiState membaca 10 tab, tiap panggilan ±0,1-0,3 detik.
  var sh = Repo_sheet_(tab), cols = HF.schema.colNames(tab).length, all = sh.getDataRange().getValues();
  var header = (all[0] || []).slice(0, Math.max(cols, (all[0] || []).length));
  while (header.length < cols) header.push('');
  if (!HF.schema.checkHeader(tab, header).ok) { Repo_checkHeader_(tab, sh); all = sh.getDataRange().getValues(); } // perbaiki atau lempar galat seperti sebelumnya
  var out = [];
  for (var i = 1; i < all.length; i++) {
    var row = all[i];
    if (row[0] === '' || row[0] === null) continue;
    if (row.length > cols) row = row.slice(0, cols);
    while (row.length < cols) row.push('');
    out.push(HF.schema.rowToObj(tab, row));
  }
  return out;
}

/** Tambah baris di akhir. Tidak menimpa apa pun. */
function Repo_append_(tab, objs) {
  if (!objs.length) return;
  var sh = Repo_sheet_(tab);
  Repo_checkHeader_(tab, sh);
  var rows = objs.map(function (o) { return HF.schema.objToRow(tab, o); });
  var start = Math.max(sh.getLastRow(), 1) + 1;
  Repo_ensureGrid_(sh, start + rows.length - 1, rows[0].length);
  sh.getRange(start, 1, rows.length, rows[0].length).setValues(rows);
}

/** Ubah kolom tertentu pada baris dengan ID itu. ID tidak bisa diubah. Mengembalikan false bila tidak ditemukan. */
function Repo_update_(tab, id, patch) {
  var def = HF.schema.TABS[tab], sh = Repo_sheet_(tab);
  Repo_checkHeader_(tab, sh);
  var last = sh.getLastRow();
  if (last < 2) return false;
  var ids = sh.getRange(2, 1, last - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) !== String(id)) continue;
    Object.keys(patch).forEach(function (k) {
      var ci = HF.schema.colNames(tab).indexOf(k);
      if (ci <= 0) return; // kolom ID (indeks 0) tidak pernah diubah
      var col = def.cols[ci], v = patch[k];
      sh.getRange(i + 2, ci + 1).setValue(col.t === 'bool' ? (v ? 'ya' : 'tidak') : (v === null || v === undefined ? '' : v));
    });
    return true;
  }
  return false;
}

/** Pengaturan sebagai { kunci: nilai-teks }. */
function Repo_settings_() {
  var o = {};
  Repo_read_('Pengaturan').forEach(function (r) { o[r.kunci] = r.nilai; });
  return o;
}

/** Baris sheet ke-dari sampai ke-sampai (nomor baris Sheet, mulai 2) sebagai objek; baris tanpa ID dilewati. */
function Repo_readRange_(tab, dari, sampai) {
  var sh = Repo_sheet_(tab);
  Repo_checkHeader_(tab, sh);
  var last = sh.getLastRow(), cols = HF.schema.colNames(tab).length;
  dari = Math.max(2, dari); sampai = Math.min(last, sampai);
  if (sampai < dari) return [];
  var vals = sh.getRange(dari, 1, sampai - dari + 1, cols).getValues(), out = [];
  for (var i = 0; i < vals.length; i++) {
    if (vals[i][0] === '' || vals[i][0] === null) continue;
    out.push(HF.schema.rowToObj(tab, vals[i]));
  }
  return out;
}

var HARGA_BACA = 2000; // baris terbaru tab Harga yang dibaca tiap buka; sisanya hanya dibaca bila ada aset aktif yang belum punya harga di jendela ini

/**
 * Harga terakhir berstatus ok/manual per aset, ditambah seri USDIDR untuk rata-rata kurs.
 * Membaca HARGA_BACA baris terbaru; bila ada aset aktif tanpa harga di situ (mis. harga manual lama), sisa tab dibaca sekali untuk melengkapi.
 */
function Repo_prices_(pre) { // pre = { awal, rows, aset } dari Repo_batch_ (sudah dibaca sekaligus); tanpa pre: baca sendiri
  var last = pre ? 0 : Repo_sheet_('Harga').getLastRow(), awal = pre ? pre.awal : Math.max(2, last - HARGA_BACA + 1);
  var last_ = {}, kursSeries = [];
  function lipat(rows) {
    rows.forEach(function (r) {
      if (r.status === 'gagal') return;
      var cur = last_[r.aset_id];
      if (!cur || r.waktu >= cur.waktu) last_[r.aset_id] = { harga: r.harga, mata_uang: r.mata_uang, sumber: r.sumber, waktu: r.waktu, status: r.status };
      if (r.aset_id === HF.catalog.KURS_ID) kursSeries.push({ waktu: r.waktu, harga: r.harga });
    });
  }
  lipat(pre ? pre.rows : Repo_readRange_('Harga', awal, last));
  if (awal > 2) {
    // Rupiah (tetap) dan Dolar AS (kurs USD, memakai baris USDIDR) tidak pernah punya baris sendiri: jangan memicu baca seluruh tab karena mereka.
    var kurang = (pre ? pre.aset : Repo_read_('Aset')).some(function (a) { return a.status === 'aktif' && a.sumber_harga !== 'tetap' && !(a.sumber_harga === 'kurs' && (a.kode_sumber || 'USD') === 'USD') && !last_[a.aset_id]; });
    if (kurang) lipat(Repo_readRange_('Harga', 2, awal - 1));
  }
  kursSeries = kursSeries.sort(function (a, b) { return a.waktu < b.waktu ? -1 : 1; }).slice(-300);
  return { terakhir: last_, kursSeries: kursSeries };
}

/** Seluruh keadaan yang dibutuhkan klien untuk menghitung layar. Pengelola hanya satu: akses web app MYSELF. */
var REPO_STATE_TABS = ["Pengaturan", "Anggota", "Lokasi", "Aset", "Transaksi", "Piutang", "Zakat_Bayar", "Snapshot", "Riwayat_Nilai"];
function Repo_col_(n) { var s = ""; while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }
/**
 * Baca banyak tab dalam SATU permintaan (layanan lanjutan Sheets, batchGet). Diukur di Google 30 Nov 2026: tiap baca tab lewat
 * SpreadsheetApp ±450 ms berapa pun isinya, jadi 10 tab = 5,3 detik. Kolom teks berformat "@" dan angka berformat angka, sehingga
 * UNFORMATTED_VALUE sama dengan getValues(). Tab yang header-nya tidak cocok = null (pemanggil memakai Repo_read_, yang memperbaiki atau melempar galat).
 * Mengembalikan null bila layanan Sheets tidak ada atau gagal.
 */
function Repo_batch_(tabs, harga) {
  if (typeof Sheets === "undefined" || !Sheets.Spreadsheets) return null;
  try {
    var q = function (tab) { return "'" + tab + "'"; }, ranges = tabs.map(q);
    if (harga) ranges.push(q("Harga") + "!1:1", q("Harga") + "!A" + harga.awal + ":" + Repo_col_(HF.schema.colNames("Harga").length) + Math.max(harga.awal, harga.last));
    var vr = Sheets.Spreadsheets.Values.batchGet(Repo_ss_().getId(), { ranges: ranges, valueRenderOption: "UNFORMATTED_VALUE" }).valueRanges || [];
    var rowsOf = function (tab, values, header) {
      var cols = HF.schema.colNames(tab).length, h = (header || []).slice(); while (h.length < cols) h.push("");
      if (!HF.schema.checkHeader(tab, h).ok) return null;
      var out = [];
      values.forEach(function (row) {
        if (row[0] === "" || row[0] === null || row[0] === undefined) return;
        row = row.slice(0, cols); while (row.length < cols) row.push("");
        out.push(HF.schema.rowToObj(tab, row));
      });
      return out;
    };
    var res = {};
    tabs.forEach(function (tab, i) { var v = (vr[i] && vr[i].values) || []; res[tab] = rowsOf(tab, v.slice(1), v[0]); });
    if (harga) { var hv = (vr[tabs.length] && vr[tabs.length].values) || [], dv = (vr[tabs.length + 1] && vr[tabs.length + 1].values) || []; res.Harga = harga.last < 2 ? rowsOf("Harga", [], hv[0]) : rowsOf("Harga", dv, hv[0]); }
    return res;
  } catch (e) { console.warn("Repo_batch_ gagal, baca per tab: " + (e && e.message)); return null; }
}

/** Seluruh keadaan yang dibutuhkan klien untuk menghitung layar. Pengelola hanya satu: akses web app MYSELF. */
function apiState() {
  var hl = Repo_sheet_("Harga").getLastRow(), awal = Math.max(2, hl - HARGA_BACA + 1);
  var B = Repo_batch_(REPO_STATE_TABS, { awal: awal, last: hl }) || {};
  var rd = function (tab) { return B[tab] || Repo_read_(tab); }; // tab yang gagal di batch: jalur lama
  var P = {}; rd("Pengaturan").forEach(function (r) { P[r.kunci] = r.nilai; });
  var aset = rd("Aset");
  return {
    versi: HF.schema.VERSI,
    pengaturan: P,
    anggota: rd("Anggota"),
    lokasi: rd("Lokasi"),
    aset: aset,
    transaksi: rd("Transaksi"),
    piutang: rd("Piutang"),
    zakatBayar: rd("Zakat_Bayar"),
    snapshot: rd("Snapshot"),
    riwayatNilai: HF.impor.saring({ pengaturan: P, riwayatNilai: rd("Riwayat_Nilai") }).riwayatNilai, // import yang diurungkan tidak dipakai
    harga: B.Harga ? Repo_prices_({ awal: awal, rows: B.Harga, aset: aset }) : Repo_prices_(),
    serverWaktu: Utilities.formatDate(new Date(), "Asia/Jakarta", "yyyy-MM-dd HH:mm")
  };
}

/**
 * Terima transaksi dari klien atau antrean offline. Idempoten menurut trx_id.
 * Mengembalikan { diterima:[id], duplikat:[id], ditolak:[{trx_id, error}] }.
 */
function apiTransaksiTambah(list) {
  var lock = LockService.getDocumentLock();
  lock.waitLock(REPO_LOCK_MS);
  try {
    var now = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd HH:mm');
    var existing = Repo_read_('Transaksi');
    var split = HF.queue.dedupe(existing.map(function (t) { return t.trx_id; }), list || []);
    var ctx = {
      trxList: existing,
      asetIds: Repo_read_('Aset').map(function (a) { return a.aset_id; }),
      anggotaIds: Repo_read_('Anggota').map(function (a) { return a.anggota_id; }),
      lokasiIds: Repo_read_('Lokasi').map(function (a) { return a.lokasi_id; })
    };
    var ok = [], rejected = [];
    HF.ledger.sortTrx(split.baru).forEach(function (t) {
      t.status = 'aktif';
      t.dibuat_pada = t.dibuat_pada || now;
      var errs = HF.ledger.validate(t, ctx);
      if (errs.length) { rejected.push({ trx_id: t.trx_id, error: errs[0] }); return; }
      ok.push(t); ctx.trxList = ctx.trxList.concat([t]);
    });
    Repo_append_('Transaksi', ok);
    return { diterima: ok.map(function (t) { return t.trx_id; }), duplikat: split.duplikat, ditolak: rejected };
  } finally { lock.releaseLock(); }
}

/**
 * Koreksi satu transaksi: 'ubah' (isi = kolom baru), 'hapus' (status dihapus, bisa dipulihkan), 'pulihkan'.
 * Aturan di HF.ledger.terapkan (dipakai juga tiruan dev): jenis dan id tidak berubah, dan perubahan ditolak bila ada transaksi
 * sesudahnya yang jadi kekurangan saldo. Galat dilempar sebagai Error berisi kalimat untuk pengguna.
 */
function Repo_koreksi_(trxId, aksi, isi) {
  var lock = LockService.getDocumentLock();
  lock.waitLock(REPO_LOCK_MS);
  try {
    var now = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd HH:mm');
    var all = Repo_read_('Transaksi');
    var r = HF.ledger.terapkan(all, trxId, aksi, isi, {
      asetIds: Repo_read_('Aset').map(function (a) { return a.aset_id; }),
      anggotaIds: Repo_read_('Anggota').map(function (a) { return a.anggota_id; }),
      lokasiIds: Repo_read_('Lokasi').map(function (a) { return a.lokasi_id; })
    }, now);
    if (r.error) throw new Error(HF.ledger.pesan(r.error));
    Repo_update_('Transaksi', trxId, r.patch);
    return { id: trxId, diubah_pada: now };
  } finally { lock.releaseLock(); }
}
function apiTransaksiUbah(trxId, isi) { return Repo_koreksi_(trxId, 'ubah', isi); }
function apiTransaksiHapus(trxId) { return Repo_koreksi_(trxId, 'hapus', null); }
function apiTransaksiPulihkan(trxId) { return Repo_koreksi_(trxId, 'pulihkan', null); }
