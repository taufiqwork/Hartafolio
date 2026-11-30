/**
 * Import dari template Hartafolio (board 10-Import, design-system "Import"). Murni: dipakai layar (Periksa) dan server (Simpan),
 * jadi aturan yang sama dijalankan dua kali. book = { sheets: { nama: [[sel]] } } dari HF.xlsxBaca.
 * Baris Transaksi: siap (ok), perlu dilengkapi (aset belum dikenal), dilewati (galat atau sudah ada). Tidak ada yang ditebak:
 * anggota dan lokasi harus sudah ada; aset dikenali dari Hartafolio, katalog, atau sheet Aset; sisanya dilengkapi pengguna.
 */
(function (root) {
  'use strict';
  var JENIS = ['Saldo awal', 'Beli', 'Jual', 'Masuk', 'Keluar', 'Pindah'];
  function H() { return root.HF; }
  function low(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().toLowerCase(); }
  function lab(a) { return a.sumber_harga === 'manual' ? a.nama : (a.bentuk === 'Fisik' ? a.nama + ' fisik' : a.simbol); }
  function iso(d) { return d.getUTCFullYear() + '-' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + d.getUTCDate()).slice(-2); }
  function tanggal(v) {
    if (typeof v === 'number' && v > 20000 && v < 80000) { var d = new Date(Date.UTC(1899, 11, 30) + Math.floor(v) * 864e5), f = v % 1, mnt = Math.round(f * 1440); return { tgl: iso(d), jam: f ? ('0' + Math.floor(mnt / 60)).slice(-2) + ':' + ('0' + mnt % 60).slice(-2) : '' }; }
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2}))?/.exec(String(v).trim()) || null;
    if (!m) { var m2 = /^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})(?: (\d{1,2}):(\d{2}))?$/.exec(String(v).trim()); if (m2) m = [0, m2[3], m2[2], m2[1], m2[4], m2[5]]; }
    if (!m || +m[2] < 1 || +m[2] > 12 || +m[3] < 1 || +m[3] > 31) return null;
    return { tgl: m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2), jam: m[4] ? ('0' + m[4]).slice(-2) + ':' + m[5] : '' };
  }
  function angka(v) { if (v === '' || v == null) return null; if (typeof v === 'number') return v; var n = H().angka.nilai(String(v).trim()); return isNaN(n) ? NaN : n; }
  /** Baris judul: baris pertama yang memuat semua judul wajib. Mengembalikan { i, col: { judul: indeks } } atau null. */
  function judul(rows, wajib) {
    for (var i = 0; i < Math.min(rows.length, 10); i++) {
      var col = {}; (rows[i] || []).forEach(function (c, k) { col[low(c)] = k; });
      if (wajib.every(function (w) { return col[low(w)] !== undefined; })) return { i: i, col: col };
    }
    return null;
  }
  function sel(row, J, nama) { var k = J.col[low(nama)]; return k === undefined ? '' : row[k]; }
  function kosong(row) { return !(row || []).some(function (c) { return String(c == null ? '' : c).trim() !== ''; }); }

  /**
   * opt = { lengkapi: { namaLower: { jenis, sat, gram, harga } }, lewati: [namaLower], hariIni }.
   * Mengembalikan { masalah: null|'kosong'|'bukan-template', sheetDitemukan, trx: [...], nilai: [...], need: [...], dikenali: [...], n: {...} }.
   */
  function analisis(state, book, opt) {
    opt = opt || {};
    var sh = book.sheets || {}, cari = function (n) { var k = Object.keys(sh).filter(function (x) { return low(x) === low(n); })[0]; return k ? sh[k] : null; };
    var T = cari('Transaksi'), NB = cari('Nilai bulanan'), AS = cari('Aset');
    var JT = T ? judul(T, ['Tanggal', 'Jenis', 'Anggota', 'Aset', 'Jumlah', 'Lokasi']) : null, JN = NB ? judul(NB, ['Bulan', 'Total (IDR)']) : null, JA = AS ? judul(AS, ['Nama', 'Satuan']) : null;
    var hasil = { masalah: null, sheetDitemukan: Object.keys(sh), trx: [], nilai: [], need: [], dikenali: [], asetSheet: [], n: { ok: 0, need: 0, skip: 0, dupe: 0, baris: 0 } };
    if (!JT && !JN) { hasil.masalah = 'bukan-template'; return hasil; }
    var ang = {}, lok = {}, aset = {}, katalog = {};
    (state.anggota || []).filter(function (m) { return m.aktif !== false; }).forEach(function (m) { ang[low(m.nama)] = m; });
    (state.lokasi || []).filter(function (l) { return l.aktif !== false; }).forEach(function (l) { lok[low(l.nama)] = l; });
    (state.aset || []).filter(function (a) { return a.status !== 'dihapus'; }).forEach(function (a) { aset[low(lab(a))] = a; if (!aset[low(a.simbol)]) aset[low(a.simbol)] = a; if (!aset[low(a.nama)]) aset[low(a.nama)] = a; });
    ((H().catalog.katalog && H().catalog.katalog()) || []).forEach(function (c) { var k = low(c.simbol), kk = low(lab(c)); if (!aset[k] && !katalog[k]) katalog[k] = c; if (!aset[kk] && !katalog[kk]) katalog[kk] = c; });
    var dariSheet = {};
    if (JA) AS.slice(JA.i + 1).forEach(function (r, k) {
      if (kosong(r) || /^contoh/i.test(String(r[0]))) return;
      var nama = String(sel(r, JA, 'Nama') || sel(r, JA, 'Kode')).trim(), kode = String(sel(r, JA, 'Kode') || nama).trim(), jenis = String(sel(r, JA, 'Jenis aset') || sel(r, JA, 'Jenis')).trim();
      var d = { nama: nama, kode: kode, jenis: jenis, sat: String(sel(r, JA, 'Satuan')).trim(), gram: angka(sel(r, JA, 'Gram per satuan')), harga: angka(sel(r, JA, 'Harga manual')), baris: JA.i + k + 2 };
      if (nama && H().schema.ENUM.kelas.indexOf(jenis) >= 0 && d.sat) { dariSheet[low(kode)] = d; dariSheet[low(nama)] = d; hasil.asetSheet.push(d); }
    });
    var refAda = {}; (state.transaksi || []).filter(function (t) { return !t.status || t.status === 'aktif'; }).forEach(function (t) { String(t.bukti || '').split(/\s+/).forEach(function (x) { if (x && !/^https?:/.test(x)) refAda[x] = true; }); });
    var lengkapi = opt.lengkapi || {}, lewati = opt.lewati || [], perlu = {}, kenal = {}, refFile = {};
    if (JT) T.slice(JT.i + 1).forEach(function (r, k) {
      if (kosong(r) || /^contoh/i.test(String(r[0]))) return;
      var no = JT.i + k + 2, out = { baris: no, status: 'ok', err: '' }, g = function (n) { return sel(r, JT, n); };
      var tg = tanggal(g('Tanggal')), j = JENIS.filter(function (x) { return low(x) === low(g('Jenis')); })[0], m = ang[low(g('Anggota'))], l = lok[low(g('Lokasi'))];
      var namaAset = String(g('Aset')).trim(), q = angka(g('Jumlah')), hp = angka(g('Harga per satuan')), by = angka(g('Biaya')), kr = angka(g('Kurs')), ref = String(g('No. referensi') || '').trim();
      var gagal = function (t) { out.status = 'skip'; out.err = t; };
      if (!tg) gagal('tanggal tidak dikenali ("' + g('Tanggal') + '"). Tulis seperti 2025-03-28.');
      else if (!j) gagal('jenis "' + g('Jenis') + '" tidak dikenal. Pilih dari dropdown.');
      else if (!m) gagal('anggota "' + g('Anggota') + '" belum ada. Tambahkan di Anggota, atau pilih dari dropdown di template.');
      else if (!l) gagal('lokasi "' + g('Lokasi') + '" belum ada. Tambahkan di Lokasi, atau pilih dari dropdown di template.');
      else if (q === null || isNaN(q)) gagal('jumlah bukan angka ("' + g('Jumlah') + '"). Tulis angkanya saja; satuan ada di sheet Aset.');
      else if (!(q > 0)) gagal('jumlah harus lebih dari 0.');
      else if ((j === 'Beli' || j === 'Jual') && (hp === null || isNaN(hp))) gagal('harga per satuan wajib untuk ' + j + '.');
      else if (ref && (refAda[ref] || refFile[ref])) { out.status = 'dupe'; out.err = j + ' ' + namaAset + ' · ' + (tg ? tg.tgl : '') + ' · ' + ref; }
      if (ref) refFile[ref] = true;
      var a = aset[low(namaAset)], kat = !a && katalog[low(namaAset)], ds = !a && !kat && dariSheet[low(namaAset)], lk = lengkapi[low(namaAset)];
      if (out.status === 'ok') {
        if (!namaAset) gagal('kolom Aset kosong.');
        else if (a) out.aset = { id: a.aset_id };
        else if (kat) { out.aset = { katalog: kat.aset_id, nama: lab(kat) }; kenal[lab(kat)] = true; }
        else if (ds) out.aset = { manual: ds.nama, def: ds };
        else if (lk) out.aset = { manual: namaAset, def: { nama: namaAset, jenis: lk.jenis, sat: lk.sat, gram: lk.gram, harga: lk.harga } };
        else if (lewati.indexOf(low(namaAset)) >= 0) gagal(namaAset + ' · belum dilengkapi, jadi tidak ikut disimpan.');
        else { out.status = 'need'; (perlu[namaAset] = perlu[namaAset] || []).push(no); }
      }
      if (a) kenal[lab(a)] = true;
      out.t = { tanggal: tg && tg.tgl, jam: tg && tg.jam, jenis: j, anggota_id: m && m.anggota_id, lokasi_id: l && l.lokasi_id, jumlah: q, harga_per_unit: hp === null || isNaN(hp) ? '' : hp, harga_mata_uang: ['IDR', 'USD', 'USDT'].indexOf(String(g('Mata uang')).trim().toUpperCase()) >= 0 ? String(g('Mata uang')).trim().toUpperCase() : (hp === null ? '' : 'IDR'),
        biaya: by === null || isNaN(by) ? '' : by, kurs: kr === null || isNaN(kr) ? '' : kr, catatan: String(g('Catatan') || '').trim(), bukti: ref,
        anggota_tujuan_id: (ang[low(g('Ke anggota'))] || {}).anggota_id || '', lokasi_tujuan_id: (lok[low(g('Ke lokasi'))] || {}).lokasi_id || '', bayar: String(g('Dibayar dengan') || '').trim(), lokasiBayar: (lok[low(g('Lokasi bayar'))] || {}).lokasi_id || '' };
      if (out.status === 'ok' && j === 'Pindah' && !out.t.anggota_tujuan_id && !out.t.lokasi_tujuan_id) gagal('Pindah butuh Ke anggota atau Ke lokasi.');
      hasil.trx.push(out);
    });
    var bulanAda = {}; (state.snapshot || []).forEach(function (r) { bulanAda[String(r.periode)] = true; }); (state.riwayatNilai || []).forEach(function (r) { bulanAda[String(r.tanggal).slice(0, 7)] = true; });
    if (JN) NB.slice(JN.i + 1).forEach(function (r, k) {
      if (kosong(r) || /^contoh/i.test(String(r[0]))) return;
      var b = sel(r, JN, 'Bulan'), t = tanggal(typeof b === 'string' && /^\d{4}-\d{1,2}$/.test(b.trim()) ? b.trim() + '-01' : b), v = angka(sel(r, JN, 'Total (IDR)')), o = { baris: JN.i + k + 2, status: 'ok', err: '' };
      if (!t) { o.status = 'skip'; o.err = 'bulan tidak dikenali ("' + b + '"). Tulis seperti 2025-05.'; }
      else if (v === null || isNaN(v) || v < 0) { o.status = 'skip'; o.err = 'total bukan angka ("' + sel(r, JN, 'Total (IDR)') + '").'; }
      else if (bulanAda[t.tgl.slice(0, 7)]) { o.status = 'skip'; o.err = 'bulan ' + t.tgl.slice(0, 7) + ' sudah tercatat, tidak ditimpa.'; }
      o.periode = t ? t.tgl.slice(0, 7) : ''; o.total = v; if (t) bulanAda[t.tgl.slice(0, 7)] = true;
      hasil.nilai.push(o);
    });
    // Saldo: urut tanggal, transaksi yang membuat saldo minus dilewati (sama dengan aturan Catat).
    var L = H().ledger, daftar = (state.transaksi || []).slice(), ctx = { asetIds: null };
    hasil.trx.filter(function (o) { return o.status === 'ok'; }).sort(function (x, y) { return (x.t.tanggal + x.t.jam) < (y.t.tanggal + y.t.jam) ? -1 : 1; }).forEach(function (o, k) {
      var t = Object.assign({ trx_id: 'CEK-' + k, aset_id: o.aset.id || o.aset.katalog || ('BARU:' + low(o.aset.manual)), status: 'aktif' }, o.t);
      var e = L.validate(t, { trxList: daftar });
      if (e.length && /^saldo:kurang/.test(e[0])) { o.status = 'skip'; o.err = 'saldo ' + (o.aset.nama || o.aset.manual || '') + ' tidak cukup pada ' + o.t.tanggal + '. Catat saldo awalnya lebih dulu.'; }
      else daftar.push(t);
    });
    hasil.need = Object.keys(perlu).map(function (n) { return { nama: n, baris: perlu[n] }; });
    hasil.dikenali = Object.keys(kenal);
    var c = function (arr, s) { return arr.filter(function (o) { return o.status === s; }).length; };
    hasil.n = { ok: c(hasil.trx, 'ok') + c(hasil.nilai, 'ok'), trxOk: c(hasil.trx, 'ok'), nilaiOk: c(hasil.nilai, 'ok'), need: c(hasil.trx, 'need'), skip: c(hasil.trx, 'skip') + c(hasil.trx, 'dupe') + c(hasil.nilai, 'skip'), dupe: c(hasil.trx, 'dupe'),
      saldoAwal: hasil.trx.filter(function (o) { return o.status === 'ok' && o.t.jenis === 'Saldo awal'; }).length, baris: hasil.trx.length + hasil.nilai.length + hasil.asetSheet.length, trx: hasil.trx.length, nilai: hasil.nilai.length, aset: hasil.asetSheet.length };
    if (!hasil.n.baris) hasil.masalah = 'kosong';
    return hasil;
  }


  /**
   * Baris yang ditulis saat Simpan (server): aset baru (katalog atau manual), harga manual, transaksi (sumber "import",
   * trx_id memuat "-IM" + batch untuk Urungkan), nilai bulanan (anggota_id "IMPOR-" + batch). Divalidasi ulang dengan id sebenarnya.
   */
  function baris(state, hasil, o) {
    var S = H().schema, L = H().ledger, C = H().catalog, aset = (state.aset || []).slice(), ids = aset.map(function (a) { return a.aset_id; }), baru = [], harga = [], idOf = {};
    var tambahAset = function (x) { aset.push(x); ids.push(x.aset_id); baru.push(x); return x.aset_id; };
    var semua = (C.katalog && C.katalog()) || [];
    hasil.trx.filter(function (r) { return r.status === 'ok'; }).forEach(function (r) {
      if (r.aset.id) return;
      if (r.aset.katalog) { if (ids.indexOf(r.aset.katalog) < 0) { var k = semua.filter(function (c) { return c.aset_id === r.aset.katalog; })[0]; if (k) tambahAset(Object.assign({}, k, { status: 'aktif', dibuat_pada: o.now })); } return; }
      var key = low(r.aset.manual); if (idOf[key]) return;
      var d = r.aset.def, zak = d.jenis === 'Emas' || d.jenis === 'Perak', gram = d.sat === 'gram' ? 1 : (+d.gram || null);
      idOf[key] = tambahAset({ aset_id: S.nextId('AS', ids), simbol: d.kode || d.nama, nama: d.nama, kelas: d.jenis, bentuk: ['Crypto', 'Saham', 'Reksa dana', 'Mata uang'].indexOf(d.jenis) >= 0 ? 'Digital' : 'Fisik', satuan: d.sat, gram_per_unit: zak ? gram : null,
        mata_uang_harga: 'IDR', sumber_harga: 'manual', kode_sumber: '', kunci_manual: true, kategori_zakat: C.zakatKategori({ kelas: d.jenis }), status: 'aktif', dibuat_pada: o.now });
      if (+d.harga > 0) harga.push({ waktu: o.now, aset_id: idOf[key], harga: +d.harga, mata_uang: 'IDR', sumber: 'manual', status: 'manual' });
    });
    var byLab = {}; aset.forEach(function (a) { byLab[low(lab(a))] = a.aset_id; byLab[low(a.simbol)] = byLab[low(a.simbol)] || a.aset_id; });
    var daftar = (state.transaksi || []).slice(), trx = [], gagal = 0, n = 0;
    hasil.trx.filter(function (r) { return r.status === 'ok'; }).sort(function (x, y) { return (x.t.tanggal + x.t.jam) < (y.t.tanggal + y.t.jam) ? -1 : 1; }).forEach(function (r) {
      var id = r.aset.id || r.aset.katalog || idOf[low(r.aset.manual)], t = r.t;
      var row = { trx_id: 'TX-' + t.tanggal.replace(/-/g, '') + '-IM' + o.batch + ('000' + (++n)).slice(-4), tanggal: t.tanggal, jam: t.jam, jenis: t.jenis, anggota_id: t.anggota_id, aset_id: id, lokasi_id: t.lokasi_id,
        lokasi_tujuan_id: t.jenis === 'Pindah' ? t.lokasi_tujuan_id || t.lokasi_id : '', anggota_tujuan_id: t.jenis === 'Pindah' ? t.anggota_tujuan_id || t.anggota_id : '', jumlah: t.jumlah, harga_per_unit: t.harga_per_unit, harga_mata_uang: t.harga_mata_uang,
        kurs: t.kurs, kurs_sumber: t.kurs ? 'import' : '', biaya: t.biaya, alat_bayar_aset_id: t.bayar ? byLab[low(t.bayar)] || '' : '', alat_bayar_lokasi_id: t.bayar ? t.lokasiBayar || '' : '', bukti: t.bukti, catatan: t.catatan, sumber: 'import', status: 'aktif', dibuat_pada: o.now };
      var e = L.validate(row, { trxList: daftar, asetIds: ids });
      if (e.length) { gagal++; return; }
      daftar.push(row); trx.push(row);
    });
    var nilai = hasil.nilai.filter(function (r) { return r.status === 'ok'; }).map(function (r) { return { tanggal: r.periode + '-01', anggota_id: 'IMPOR-' + o.batch, total_idr: Math.round(r.total), total_usd: '' }; });
    return { aset: baru, harga: harga, trx: trx, nilai: nilai, gagal: gagal };
  }

  /** Batch yang dibatalkan (Pengaturan "impor_batal", dipisah koma): nilai bulanannya tidak dipakai lagi. */
  function batal(P) { return String((P || {}).impor_batal || '').split(',').filter(Boolean); }
  function saring(state) {
    var b = batal(state.pengaturan); if (!b.length) return state;
    return Object.assign({}, state, { riwayatNilai: (state.riwayatNilai || []).filter(function (r) { return b.indexOf(String(r.anggota_id).replace('IMPOR-', '')) < 0; }) });
  }


  /** Layar galat tingkat file (board 10-Import-4g, 4h, 4i). info = { file, ext, meta, n: { trx, nilai, aset }, sheet: [nama] }. */
  function gagal(kode, info) {
    var R1 = 'display: grid; grid-template-columns: minmax(0, 1fr) auto; font-size: 14px; line-height: 20px;', R2 = 'display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 12px; align-items: center; font-size: 14px; line-height: 20px;';
    if (kode === 'kosong') return { title: 'File ini kosong', desc: 'Hartafolio mengenali template-nya, tapi tidak menemukan satu pun baris transaksi, nilai bulanan, maupun aset.', ext: info.ext || 'XLSX', file: info.file, meta: 'Template dikenali · 0 baris',
      card: { aria: 'Yang diperiksa', heading: 'Yang diperiksa', sub: 'Baris contoh di template (diawali "Contoh") tidak dihitung.', rs: R1, rows: [['Transaksi', '0 baris', 'hf-badge'], ['Nilai bulanan', '0 baris', 'hf-badge'], ['Aset', '0 baris', 'hf-badge']] },
      card2: { aria: 'Kemungkinan penyebab', heading: 'Kemungkinan penyebab', text: 'Data masih tersimpan di file lain, atau baris diisi di bawah baris contoh yang tidak terbaca, atau file disimpan sebelum diisi.' },
      buttons: [['Pilih file lain', 'hf-btn hf-btn-primary hf-btn-block', 'pilih', false], ['Unduh template kosong', 'hf-btn hf-btn-ghost hf-btn-block', 'tpl', true]] };
    if (kode === 'bukan-template') return { title: 'Ini bukan template Hartafolio', desc: 'Hartafolio hanya membaca file dengan susunan sheet dan kolom yang baku, supaya tidak ada angka yang ditebak.', ext: info.ext || 'XLSX', file: info.file, meta: 'Sheet ditemukan: ' + (info.sheet || []).join(', '),
      card: { aria: 'Yang dicari', heading: 'Yang dicari', sub: 'Nama sheet dan kolom wajib harus sama persis.', rs: R2, rows: [['Sheet Transaksi', 'Tidak ada', 'hf-badge hf-badge-loss'], ['Sheet Nilai bulanan', 'Tidak ada', 'hf-badge hf-badge-loss'], ['Sheet Aset (opsional)', 'Tidak ada', 'hf-badge']] },
      card2: { aria: 'Cara memindahkan catatan Anda', heading: 'Cara memindahkan catatan Anda', text: 'Unduh template, salin data dari file ini ke kolom yang sesuai, lalu pilih file template-nya. Panduan kolom ada di menu Alat, bagian Import.' },
      buttons: [['Unduh template', 'hf-btn hf-btn-primary hf-btn-block', 'tpl', true], ['Pilih file lain', 'hf-btn hf-btn-ghost hf-btn-block', 'pilih', false]] };
    return { title: 'File tidak bisa dibaca', desc: 'Hartafolio menerima .xlsx dan .csv sampai 5 MB. File yang Anda pilih tidak memenuhi salah satunya.', ext: info.ext || 'FILE', file: info.file, meta: info.meta,
      card: { aria: 'Penyebab yang umum', heading: 'Penyebab yang umum', sub: 'Hartafolio menyebut penyebab yang cocok dengan file Anda.', causes: [['Format bukan .xlsx atau .csv', 'PDF, foto, atau .xls lama. Simpan ulang sebagai .xlsx.'], ['Dilindungi sandi', 'Hapus sandi di Excel, lalu pilih lagi.'], ['Rusak atau lebih dari 5 MB', 'Buka di Excel, simpan ulang, atau bagi per tahun.']] },
      buttons: [['Pilih file lain', 'hf-btn hf-btn-primary hf-btn-block', 'pilih', false]] };
  }

  var api = { gagal: gagal, analisis: analisis, baris: baris, batal: batal, saring: saring, tanggal: tanggal, JENIS: JENIS };
  root.HF = root.HF || {};
  root.HF.impor = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
