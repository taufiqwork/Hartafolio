/**
 * Import dari template Hartafolio (board 10-Import, design-system "Import"). Murni: dipakai layar (Periksa) dan server (Simpan),
 * jadi aturan yang sama dijalankan dua kali. book = { sheets: { nama: [[sel]] } } dari HF.xlsxBaca.
 * Baris Transaksi: siap (ok), perlu dilengkapi (aset, anggota, atau lokasi belum dikenal), dilewati (galat atau sudah ada). Tidak ada yang ditebak:
 * anggota dan lokasi yang belum ada ditentukan pengguna (tambahkan, gabungkan, lewati); aset dikenali dari Hartafolio, katalog, atau sheet Aset; sisanya dilengkapi.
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
      if (kosong(r) || /^(contoh|petunjuk)/i.test(String(r[0]))) return;
      var nama = String(sel(r, JA, 'Nama') || sel(r, JA, 'Kode')).trim(), kode = String(sel(r, JA, 'Kode') || nama).trim(), jenis = String(sel(r, JA, 'Jenis aset') || sel(r, JA, 'Jenis')).trim();
      var d = { nama: nama, kode: kode, jenis: jenis, sat: String(sel(r, JA, 'Satuan')).trim(), gram: angka(sel(r, JA, 'Gram per satuan')), harga: angka(sel(r, JA, 'Harga manual')), baris: JA.i + k + 2 };
      if (nama && H().schema.ENUM.kelas.indexOf(jenis) >= 0 && d.sat) { dariSheet[low(kode)] = d; dariSheet[low(nama)] = d; hasil.asetSheet.push(d); }
    });
    var refAda = {}; (state.transaksi || []).filter(function (t) { return !t.status || t.status === 'aktif'; }).forEach(function (t) { String(t.bukti || '').split(/\s+/).forEach(function (x) { if (x && !/^https?:/.test(x)) refAda[x] = true; }); });
    var lengkapi = opt.lengkapi || {}, lewati = opt.lewati || [], perlu = {}, kenal = {}, refFile = {};
    /* Baris tanpa No. referensi yang sama persis dengan transaksi yang sudah ada (tanggal, jenis, anggota, aset, lokasi, jumlah) dianggap sudah diimpor:
       tanpa ini, mengimpor file yang sama dua kali menggandakan semuanya. Dihitung per kemunculan: 2 baris sama di file dan 1 di Sheet = 1 dilewati, 1 baru. Jam tidak dibandingkan. */
    function kunciT(t) {
      var pi = t.jenis === 'Pindah', n = +(+t.jumlah).toFixed(8);
      return [t.tanggal, t.jenis, t.anggota_id, t.aset_id, t.lokasi_id, n, pi ? (t.anggota_tujuan_id || t.anggota_id) : '', pi ? (t.lokasi_tujuan_id || t.lokasi_id) : ''].join('|');
    }
    var sudahAda = {}; (state.transaksi || []).filter(function (t) { return !t.status || t.status === 'aktif'; }).forEach(function (t) { var k = kunciT(t); sudahAda[k] = (sudahAda[k] || 0) + 1; });
    /* Anggota dan lokasi yang belum ada (board 10-Import-4k, 4r, 4s, 4t, 4u): pengguna memilih tambahkan, gabungkan, atau lewati.
       opt.anggota / opt.lokasi = { namaLower: { gabung: id } | { tambah: { nama, hubungan|jenis } } | { lewati: true } }. Id sementara "BARU-A:" / "BARU-L:". */
    var opsi = { A: opt.anggota || {}, L: opt.lokasi || {} }, perluN = { A: {}, L: {} }, selesai = { A: {}, L: {} };
    var daftarAda = { A: (state.anggota || []).filter(function (m) { return m.aktif !== false; }), L: (state.lokasi || []).filter(function (l) { return l.aktif !== false; }) };
    function tentu(jenis, nama) {
      var k = low(nama), ada = jenis === 'A' ? ang : lok, idk = jenis === 'A' ? 'anggota_id' : 'lokasi_id';
      if (!k) return { kosong: true };
      if (ada[k]) return { x: ada[k] };
      var o = opsi[jenis][k];
      if (o && o.gabung) { var g = daftarAda[jenis].filter(function (z) { return z[idk] === o.gabung; })[0]; if (g) return { x: g, cara: 'gabung' }; }
      if (o && o.tambah) { var b = { nama: String(o.tambah.nama || nama).trim() }; b[idk] = (jenis === 'A' ? 'BARU-A:' : 'BARU-L:') + k; return { x: b, cara: 'tambah' }; }
      if (o && o.lewati) return { lewati: true };
      return { need: true };
    }
    function catat(jenis, nama, r, no) {
      var n = String(nama).trim();
      if (r.need) (perluN[jenis][n] = perluN[jenis][n] || []).push(no);
      if (r.cara) { var s = selesai[jenis][low(n)] = selesai[jenis][low(n)] || { nama: n, cara: r.cara, ke: r.x.nama, baris: [] }; s.baris.push(no); }
    }
    if (JT) T.slice(JT.i + 1).forEach(function (r, k) {
      if (kosong(r) || /^(contoh|petunjuk)/i.test(String(r[0]))) return;
      var no = JT.i + k + 2, out = { baris: no, status: 'ok', err: '' }, g = function (n) { return sel(r, JT, n); };
      var tg = tanggal(g('Tanggal')), j = JENIS.filter(function (x) { return low(x) === low(g('Jenis')); })[0];
      var namaAset = String(g('Aset')).trim(), q = angka(g('Jumlah')), hp = angka(g('Harga per satuan')), by = angka(g('Biaya')), kr = angka(g('Kurs')), ref = String(g('No. referensi') || '').trim();
      /* gagal(teks, kolom, alasan, cara): teks = kalimat satu baris (kartu Dilewati); kolom, alasan, cara = rincian per baris dan CSV (board 4m). */
      var gagal = function (t, kol, alasan, cara) { out.status = 'skip'; out.err = t; out.kol = kol || ''; out.alasan = alasan || t; out.cara = cara || ''; };
      if (!tg) gagal('tanggal tidak dikenali ("' + g('Tanggal') + '"). Tulis seperti 2025-03-28.', 'Tanggal', 'Tidak terbaca: "' + g('Tanggal') + '".', 'Tulis dengan format 2025-03-28 atau pilih dari kalender.');
      else if (!j) gagal('jenis "' + g('Jenis') + '" tidak dikenal. Pilih dari dropdown.', 'Jenis', 'Jenis "' + g('Jenis') + '" tidak dikenal.', 'Pilih dari dropdown di template.');
      else if (q === null || isNaN(q)) gagal('jumlah bukan angka ("' + g('Jumlah') + '"). Tulis angkanya saja; satuan ada di sheet Aset.', 'Jumlah', 'Bukan angka: "' + g('Jumlah') + '".', 'Tulis angkanya saja. Satuan ada di sheet Aset.');
      else if (!(q > 0)) gagal('jumlah harus lebih dari 0.', 'Jumlah', 'Harus lebih dari 0.', 'Isi jumlah yang benar.');
      else if ((j === 'Beli' || j === 'Jual') && (hp === null || isNaN(hp))) gagal('harga per satuan wajib untuk ' + j + '.', 'Harga', 'Kosong, padahal jenisnya ' + j + '.', 'Isi harga per satuan, atau ubah jenis menjadi Saldo awal.');
      else if (ref && (refAda[ref] || refFile[ref])) { out.status = 'dupe'; out.err = j + ' ' + namaAset + ' · ' + (tg ? tg.tgl : '') + ' · ' + ref; out.kol = 'No. referensi'; out.alasan = 'Sudah ada di Sheet Anda (' + ref + ').'; out.cara = 'Dilewati supaya tidak tercatat dua kali. Hapus nomornya bila memang transaksi baru.'; }
      if (ref) refFile[ref] = true;
      var ka = String(g('Ke anggota') || '').trim(), kl = String(g('Ke lokasi') || '').trim();
      var rm = tentu('A', g('Anggota')), rl = tentu('L', g('Lokasi')), rka = ka ? tentu('A', ka) : null, rkl = kl ? tentu('L', kl) : null, butuh = false;
      if (out.status === 'ok') {
        if (rm.kosong) gagal('kolom Anggota kosong.', 'Anggota', 'Kolom kosong.', 'Pilih nama dari dropdown di template.');
        else if (rl.kosong) gagal('kolom Lokasi kosong.', 'Lokasi', 'Kolom kosong.', 'Pilih nama dari dropdown di template.');
        else if ([rm, rl, rka, rkl].some(function (x) { return x && x.lewati; })) gagal('anggota atau lokasi di baris ini Anda lewati.', 'Anggota / Lokasi', 'Anda memilih melewati baris ini.', 'Pilih lagi lewat Tentukan, atau perbaiki namanya di template.');
        else {
          [[rm, g('Anggota')], [rka, ka]].forEach(function (p) { if (p[0]) { catat('A', p[1], p[0], no); if (p[0].need) butuh = true; } });
          [[rl, g('Lokasi')], [rkl, kl]].forEach(function (p) { if (p[0]) { catat('L', p[1], p[0], no); if (p[0].need) butuh = true; } });
        }
      }
      var m = rm.x, l = rl.x;
      var a = aset[low(namaAset)], kat = !a && katalog[low(namaAset)], ds = !a && !kat && dariSheet[low(namaAset)], lk = lengkapi[low(namaAset)];
      if (out.status === 'ok') {
        if (!namaAset) gagal('kolom Aset kosong.', 'Aset', 'Kolom kosong.', 'Isi nama aset dari dropdown di template.');
        else if (a) out.aset = { id: a.aset_id };
        else if (kat) { out.aset = { katalog: kat.aset_id, nama: lab(kat) }; kenal[lab(kat)] = true; }
        else if (ds) out.aset = { manual: ds.nama, def: ds };
        else if (lk) out.aset = { manual: namaAset, def: { nama: namaAset, jenis: lk.jenis, sat: lk.sat, gram: lk.gram, harga: lk.harga } };
        else if (lewati.indexOf(low(namaAset)) >= 0) gagal(namaAset + ' · belum dilengkapi, jadi tidak ikut disimpan.', 'Aset', namaAset + ' belum dilengkapi.', 'Lengkapi lewat kartu Perlu dilengkapi, lalu periksa lagi.');
        else { butuh = true; (perlu[namaAset] = perlu[namaAset] || []).push(no); }
        if (out.status === 'ok' && butuh) out.status = 'need';
      }
      if (a) kenal[lab(a)] = true;
      out.t = { tanggal: tg && tg.tgl, jam: tg && tg.jam, jenis: j, anggota_id: m && m.anggota_id, lokasi_id: l && l.lokasi_id, jumlah: q, harga_per_unit: hp === null || isNaN(hp) ? '' : hp, harga_mata_uang: ['IDR', 'USD', 'USDT'].indexOf(String(g('Mata uang')).trim().toUpperCase()) >= 0 ? String(g('Mata uang')).trim().toUpperCase() : (hp === null ? '' : 'IDR'),
        biaya: by === null || isNaN(by) ? '' : by, kurs: kr === null || isNaN(kr) ? '' : kr, catatan: String(g('Catatan') || '').trim(), bukti: ref,
        anggota_tujuan_id: (rka && rka.x && rka.x.anggota_id) || '', lokasi_tujuan_id: (rkl && rkl.x && rkl.x.lokasi_id) || '', bayar: String(g('Dibayar dengan') || '').trim(), lokasiBayar: (lok[low(g('Lokasi bayar'))] || {}).lokasi_id || '' };
      if (out.status === 'ok' && !ref && out.aset && (out.aset.id || out.aset.katalog) && !/^BARU-/.test(String(out.t.anggota_id) + String(out.t.lokasi_id) + String(out.t.anggota_tujuan_id) + String(out.t.lokasi_tujuan_id))) {
        var kt = kunciT({ tanggal: out.t.tanggal, jenis: j, anggota_id: out.t.anggota_id, aset_id: out.aset.id || out.aset.katalog, lokasi_id: out.t.lokasi_id, jumlah: q, anggota_tujuan_id: out.t.anggota_tujuan_id, lokasi_tujuan_id: out.t.lokasi_tujuan_id });
        if (sudahAda[kt] > 0) { sudahAda[kt]--; out.status = 'dupe'; out.err = j + ' ' + namaAset + ' · ' + out.t.tanggal + ' · ' + q; out.kol = 'Baris sama'; out.alasan = 'Transaksi yang sama persis sudah ada (tanggal, jenis, anggota, aset, lokasi, jumlah).'; out.cara = 'Dilewati supaya tidak tercatat dua kali. Bila memang transaksi lain, isi No. referensi yang berbeda.'; }
      }
      if (out.status === 'ok' && j === 'Pindah' && !out.t.anggota_tujuan_id && !out.t.lokasi_tujuan_id) gagal('Pindah butuh Ke anggota atau Ke lokasi.', 'Ke anggota / Ke lokasi', 'Kosong, padahal jenisnya Pindah.', 'Isi salah satunya.');
      hasil.trx.push(out);
    });
    var bulanAda = {}; (state.snapshot || []).forEach(function (r) { bulanAda[String(r.periode)] = true; }); (state.riwayatNilai || []).forEach(function (r) { bulanAda[String(r.tanggal).slice(0, 7)] = true; });
    if (JN) NB.slice(JN.i + 1).forEach(function (r, k) {
      if (kosong(r) || /^(contoh|petunjuk)/i.test(String(r[0]))) return;
      var b = sel(r, JN, 'Bulan'), t = tanggal(typeof b === 'string' && /^\d{4}-\d{1,2}$/.test(b.trim()) ? b.trim() + '-01' : b), v = angka(sel(r, JN, 'Total (IDR)')), o = { baris: JN.i + k + 2, status: 'ok', err: '' };
      if (!t) { o.status = 'skip'; o.err = 'bulan tidak dikenali ("' + b + '"). Tulis seperti 2025-05.'; o.kol = 'Bulan'; o.alasan = 'Tidak terbaca: "' + b + '".'; o.cara = 'Tulis seperti 2025-05.'; }
      else if (v === null || isNaN(v) || v < 0) { o.status = 'skip'; o.err = 'total bukan angka ("' + sel(r, JN, 'Total (IDR)') + '").'; o.kol = 'Total'; o.alasan = 'Bukan angka: "' + sel(r, JN, 'Total (IDR)') + '".'; o.cara = 'Tulis angkanya saja, tanpa Rp.'; }
      else if (bulanAda[t.tgl.slice(0, 7)]) { o.status = 'skip'; o.err = 'bulan ' + t.tgl.slice(0, 7) + ' sudah tercatat, tidak ditimpa.'; o.kol = 'Bulan'; o.alasan = 'Bulan ' + t.tgl.slice(0, 7) + ' sudah tercatat.'; o.cara = 'Tidak ditimpa. Hapus barisnya dari file bila tidak perlu.'; }
      o.periode = t ? t.tgl.slice(0, 7) : ''; o.total = v; if (t) bulanAda[t.tgl.slice(0, 7)] = true;
      hasil.nilai.push(o);
    });
    // Saldo: urut tanggal, transaksi yang membuat saldo minus dilewati (sama dengan aturan Catat).
    var L = H().ledger, daftar = (state.transaksi || []).slice(), ctx = { asetIds: null };
    hasil.trx.filter(function (o) { return o.status === 'ok'; }).sort(function (x, y) { return (x.t.tanggal + x.t.jam) < (y.t.tanggal + y.t.jam) ? -1 : 1; }).forEach(function (o, k) {
      var t = Object.assign({ trx_id: 'CEK-' + k, aset_id: o.aset.id || o.aset.katalog || ('BARU:' + low(o.aset.manual)), status: 'aktif' }, o.t);
      var e = L.validate(t, { trxList: daftar });
      if (e.length && /^saldo:kurang/.test(e[0])) { o.status = 'skip'; o.err = 'saldo ' + (o.aset.nama || o.aset.manual || '') + ' tidak cukup pada ' + o.t.tanggal + '. Catat saldo awalnya lebih dulu.'; o.kol = 'Jumlah'; o.alasan = 'Saldo ' + (o.aset.nama || o.aset.manual || '') + ' tidak cukup pada ' + o.t.tanggal + '.'; o.cara = 'Catat saldo awalnya lebih dulu.'; }
      else daftar.push(t);
    });
    hasil.need = Object.keys(perlu).map(function (n) { return { nama: n, baris: perlu[n] }; });
    var tambahan = function (P) { return Object.keys(P).map(function (n) { return { nama: n, baris: P[n] }; }); };
    hasil.needAnggota = tambahan(perluN.A); hasil.needLokasi = tambahan(perluN.L);
    hasil.selesaiAnggota = Object.keys(selesai.A).map(function (k) { return selesai.A[k]; }); hasil.selesaiLokasi = Object.keys(selesai.L).map(function (k) { return selesai.L[k]; });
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
    /* Anggota dan lokasi yang dipilih "Tambahkan" di layar Periksa: dibuat bersama baris lain, id sementara BARU-A:/BARU-L: diganti. */
    var opsiA = (o.opsi && o.opsi.anggota) || {}, opsiL = (o.opsi && o.opsi.lokasi) || {}, angBaru = [], lokBaru = [], ganti = {};
    var idsA = (state.anggota || []).map(function (m) { return m.anggota_id; }), idsL = (state.lokasi || []).map(function (l) { return l.lokasi_id; });
    Object.keys(opsiA).forEach(function (k) { var d = opsiA[k].tambah; if (!d) return; var id = S.nextId('PM', idsA); idsA.push(id); ganti['BARU-A:' + k] = id;
      angBaru.push({ anggota_id: id, nama: String(d.nama || k).trim(), hubungan: d.hubungan || 'Lainnya', is_pengelola: false, warna: '', aktif: true, dibuat_pada: o.now }); });
    Object.keys(opsiL).forEach(function (k) { var d = opsiL[k].tambah; if (!d) return; var id = S.nextId('LK', idsL); idsL.push(id); ganti['BARU-L:' + k] = id;
      lokBaru.push({ lokasi_id: id, nama: String(d.nama || k).trim(), jenis: d.jenis || 'Lainnya', aktif: true, dibuat_pada: o.now }); });
    var gid = function (x) { return ganti[x] || x; };
    var byLab = {}; aset.forEach(function (a) { byLab[low(lab(a))] = a.aset_id; byLab[low(a.simbol)] = byLab[low(a.simbol)] || a.aset_id; });
    var daftar = (state.transaksi || []).slice(), trx = [], gagal = 0, n = 0;
    hasil.trx.filter(function (r) { return r.status === 'ok'; }).sort(function (x, y) { return (x.t.tanggal + x.t.jam) < (y.t.tanggal + y.t.jam) ? -1 : 1; }).forEach(function (r) {
      var id = r.aset.id || r.aset.katalog || idOf[low(r.aset.manual)], t = r.t;
      t = Object.assign({}, t, { anggota_id: gid(t.anggota_id), lokasi_id: gid(t.lokasi_id), anggota_tujuan_id: gid(t.anggota_tujuan_id), lokasi_tujuan_id: gid(t.lokasi_tujuan_id) });
      var row = { trx_id: 'TX-' + t.tanggal.replace(/-/g, '') + '-IM' + o.batch + ('000' + (++n)).slice(-4), tanggal: t.tanggal, jam: t.jam, jenis: t.jenis, anggota_id: t.anggota_id, aset_id: id, lokasi_id: t.lokasi_id,
        lokasi_tujuan_id: t.jenis === 'Pindah' ? t.lokasi_tujuan_id || t.lokasi_id : '', anggota_tujuan_id: t.jenis === 'Pindah' ? t.anggota_tujuan_id || t.anggota_id : '', jumlah: t.jumlah, harga_per_unit: t.harga_per_unit, harga_mata_uang: t.harga_mata_uang,
        kurs: t.kurs, kurs_sumber: t.kurs ? 'import' : '', biaya: t.biaya, alat_bayar_aset_id: t.bayar ? byLab[low(t.bayar)] || '' : '', alat_bayar_lokasi_id: t.bayar ? t.lokasiBayar || '' : '', bukti: t.bukti, catatan: t.catatan, sumber: 'import', status: 'aktif', dibuat_pada: o.now };
      var e = L.validate(row, { trxList: daftar, asetIds: ids, anggotaIds: idsA, lokasiIds: idsL });
      if (e.length) { gagal++; return; }
      daftar.push(row); trx.push(row);
    });
    var nilai = hasil.nilai.filter(function (r) { return r.status === 'ok'; }).map(function (r) { return { tanggal: r.periode + '-01', anggota_id: 'IMPOR-' + o.batch, total_idr: Math.round(r.total), total_usd: '' }; });
    return { aset: baru, harga: harga, trx: trx, nilai: nilai, gagal: gagal, anggota: angBaru, lokasi: lokBaru };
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

  /* ===== Layar Periksa: kartu "Perlu dilengkapi" dan lembar anggota/lokasi yang belum ada (board 10-Import-2f, 4j, 4k, 4r, 4s, 4t) ===== */
  var KATA = { A: { satu: 'anggota', Satu: 'Anggota', rel: 'hubungannya', form: 'Tambah anggota', sama: 'orang yang sama', atas: 'atas nama', ubahDi: 'anggotanya' },
    L: { satu: 'lokasi', Satu: 'Lokasi', rel: 'jenisnya', form: 'Tambah lokasi', sama: 'tempat yang sama', atas: 'di', ubahDi: 'lokasinya' } };
  function unik(arr) { var s = {}; arr.forEach(function (x) { x.baris.forEach(function (b) { s[b] = 1; }); }); return Object.keys(s).length; }
  function kutip(arr) { var q = arr.map(function (x) { return '"' + x.nama + '"'; }); return q.length < 3 ? q.join(' dan ') : q.slice(0, 2).join(', ') + ', dan ' + (q.length - 2) + ' lainnya'; }
  /**
   * Isi kartu Perlu dilengkapi dan Sudah dilengkapi. h = hasil analisis; lengkapi = pilihan aset yang sudah diisi (ui.lengkapi).
   * Hanya aset: judul "N aset" dan keterangan board 2f. Bila ada anggota/lokasi: "N hal" (board 4j), yang sudah ditentukan di atas kartu (4s).
   */
  function perlu(h, lengkapi) {
    var nA = h.needAnggota || [], nL = h.needLokasi || [], sA = h.selesaiAnggota || [], sL = h.selesaiLokasi || [];
    var campur = !!(nA.length || nL.length || sA.length || sL.length);
    var items = h.need.map(function (x, i) { return { n: x.nama, d: (campur ? 'Aset baru · ' : 'Dipakai di ') + x.baris.length + ' baris', act: 'lengkapi', v: String(i), btn: 'Lengkapi' }; });
    if (nA.length) items.push({ n: kutip(nA), d: 'Anggota belum ada · ' + unik(nA) + ' baris', act: 'tentukan', v: 'A', btn: 'Tentukan' });
    if (nL.length) items.push({ n: kutip(nL), d: 'Lokasi belum ada · ' + unik(nL) + ' baris', act: 'tentukan', v: 'L', btn: 'Tentukan' });
    var sudah = sA.map(function (s) { return [s, 'A']; }).concat(sL.map(function (s) { return [s, 'L']; })).map(function (p) {
      var s = p[0], K = KATA[p[1]], g = s.cara === 'gabung';
      return { n: '"' + s.nama + '" ' + (g ? 'dicatat ' + K.atas + ' ' + s.ke : 'ditambahkan sebagai ' + K.satu + ' baru'), d: (g ? 'Digabung' : K.Satu + ' baru') + ' · ' + s.baris.length + ' baris · bisa diubah sebelum disimpan', act: 'ubah-nama', v: p[1] + ':' + s.nama };
    });
    var asetDone = Object.keys(lengkapi || {}).map(function (k) {
      var d = lengkapi[k], c = h.trx.filter(function (o) { return o.status === 'ok' && low(o.aset && o.aset.manual) === k; }).length;
      return { n: d.nama, d: d.jenis + ' · ' + d.sat + ' · harga diisi sendiri · ' + c + ' baris siap' };
    });
    var n = items.length, hanyaAset = !campur;
    return {
      items: items, n: n, sudah: n ? sudah : [], done: asetDone.concat(n ? [] : sudah),
      head: 'Perlu dilengkapi · ' + n + (hanyaAset ? ' aset' : ' hal'),
      sub: hanyaAset ? 'Nama ini tidak ada di katalog maupun sheet Aset. Tanpa jenis dan satuan, baris-barisnya belum bisa disimpan.' : 'Selesaikan semuanya sebelum bisa menyimpan, atau lewati barisnya.',
      tombol: hanyaAset ? 'Lengkapi ' + n + ' aset dulu' : 'Selesaikan ' + n + ' hal dulu', lewatiSemua: n >= 2
    };
  }
  /** Nama anggota/lokasi yang belum ditentukan berikutnya, atau yang dipilih lewat Ubah ("A:Fulan"). */
  function namaBerikut(h, j) { var x = (j === 'A' ? h.needAnggota : h.needLokasi) || []; return x[0] ? x[0].nama : ''; }
  function barisNama(h, j, nama) {
    var all = ((j === 'A' ? h.needAnggota : h.needLokasi) || []).concat((j === 'A' ? h.selesaiAnggota : h.selesaiLokasi) || []);
    var x = all.filter(function (z) { return low(z.nama) === low(nama); })[0]; return x ? x.baris.length : 0;
  }
  /**
   * Lembar untuk satu nama. nm = { j: 'A'|'L', nama, step: 'tentukan'|'gabung'|'tambah', pilih, ke }.
   * Hasil { radio } (4k, 4r) atau { fm } (4t: form Tambah anggota/lokasi yang sama dengan menu Alat).
   */
  function lembarNama(h, state, nm) {
    var K = KATA[nm.j], k = barisNama(h, nm.j, nm.nama), idk = nm.j === 'A' ? 'anggota_id' : 'lokasi_id';
    var ada = ((nm.j === 'A' ? state.anggota : state.lokasi) || []).filter(function (x) { return x.aktif !== false; });
    if (nm.step === 'tambah') {
      var v = Object.assign({ nama: nm.nama }, nm.j === 'A' ? { rel: '' } : { jenis: '' }, nm.v || {});
      return { fm: { k: K.satu, mode: 'tambah', v: v, pk: nm.pk || null, desc: 'Nama ini muncul di ' + k + ' baris sheet Transaksi. ' + K.Satu + ' baru dibuat saat Anda menyimpan hasil periksa.', sec: 'Kembali', secPlain: true } };
    }
    if (nm.step === 'gabung') {
      var aktif = (state.transaksi || []).filter(function (t) { return !t.status || t.status === 'aktif'; });
      var opts = ada.map(function (x) {
        var as = {}; aktif.forEach(function (t) { if (t[idk] === x[idk]) as[t.aset_id] = 1; });
        return { v: x[idk], l: x.nama, sub: (nm.j === 'A' ? (x.is_pengelola ? 'Diri sendiri' : x.hubungan) : x.jenis) + ' · ' + Object.keys(as).length + ' aset', on: nm.ke === x[idk] };
      });
      var ke = opts.filter(function (o) { return o.on; })[0];
      return { radio: {
        title: 'Gabungkan "' + nm.nama + '" ke ' + K.satu, aria: K.Satu,
        desc: k + ' baris di sheet Transaksi memakai nama "' + nm.nama + '". Pilih ' + K.satu + ' yang sebenarnya ' + K.sama + '.', opts: opts,
        what: ke ? [k + ' baris ' + (nm.j === 'A' ? 'atas nama' : 'dengan lokasi') + ' "' + nm.nama + '" dicatat ' + K.atas + ' ' + ke.l + '. Nama "' + nm.nama + '" tidak dibuat sebagai ' + K.satu + ', dan data ' + ke.l + ' yang sudah ada tidak diubah.',
          'Setelah disimpan, transaksi tidak bisa dipisah otomatis. Bila keliru, ubah ' + K.ubahDi + ' satu per satu di Riwayat.'] : null,
        primary: ke ? 'Gabungkan ke ' + ke.l : 'Pilih ' + K.satu, ok: !!ke, sec: 'Kembali', act: 'nm-ke'
      } };
    }
    var nama4 = ada.map(function (x) { return x.nama; }), daftar = nama4.length > 4 ? nama4.slice(0, 4).join(', ') + ', dan ' + (nama4.length - 4) + ' lainnya' : nama4.join(', ');
    var pilih = nm.pilih || 'tambah';
    return { radio: {
      title: K.Satu + ' "' + nm.nama + '" belum ada', aria: 'Tindakan',
      desc: 'Muncul di ' + k + ' baris sheet Transaksi. Pilih satu cara; berlaku untuk semua baris dengan nama ini.',
      opts: [{ v: 'tambah', l: 'Tambahkan sebagai ' + K.satu + ' baru', sub: 'Isi nama dan ' + K.rel + ' dengan form ' + K.form + ' yang sama seperti di menu Alat' }]
        .concat(ada.length ? [{ v: 'gabung', l: 'Gabungkan ke ' + K.satu + ' yang ada', sub: 'Pilih salah satu: ' + daftar }] : [])
        .concat([{ v: 'lewati', l: 'Lewati ' + k + ' baris ini', sub: 'Baris tidak disimpan dan masuk daftar Dilewati' }])
        .map(function (o) { return Object.assign(o, { on: o.v === pilih }); }),
      what: null, primary: 'Lanjut', ok: true, sec: 'Batal', act: 'nm-pilih'
    } };
  }

  /* ===== Dilewati: kartu ringkas, rincian per baris, CSV (board 10-Import-4l, 4m, 4n, 4q) ===== */
  function barisLewat(h) {
    var rows = [];
    h.trx.forEach(function (o) { if (o.status === 'skip' || o.status === 'dupe') rows.push({ no: o.baris, err: o.err, sheet: 'Transaksi', jenis: o.status === 'dupe' ? 'ganda' : 'trx', kol: o.kol || '', alasan: o.alasan || o.err, cara: o.cara || '', ket: o.status === 'dupe' ? o.err : '' }); });
    h.nilai.forEach(function (o) { if (o.status === 'skip') rows.push({ no: o.baris, err: o.err, sheet: 'Nilai bulanan', jenis: 'nilai', kol: o.kol || '', alasan: o.alasan || o.err, cara: o.cara || '', ket: '' }); });
    var urut = { trx: 0, nilai: 1, ganda: 2 };
    return rows.sort(function (a, b) { return urut[a.jenis] - urut[b.jenis] || a.no - b.no; });
  }
  function contoh(rows) { var s = []; rows.forEach(function (r) { var m = /"([^"]*)"/.exec(r.alasan); if (m && s.indexOf(m[1]) < 0) s.push(m[1]); }); return s.slice(0, 2); }
  /** Kalimat untuk "semua baris punya masalah yang sama". */
  function samaTeks(rows) {
    var r = rows[0], c = contoh(rows), q = c.length ? ' (' + c.map(function (x) { return '"' + x + '"'; }).join(', ') + ')' : '';
    if (r.kol === 'Jumlah' && /^Bukan angka/.test(r.alasan)) return 'Sheet Transaksi · kolom Jumlah memakai satuan' + q + '. Tulis angkanya saja.';
    return 'Sheet ' + r.sheet + ' · kolom ' + r.kol + ': ' + r.alasan + ' ' + r.cara;
  }
  /**
   * Tampilan kartu Dilewati di layar Periksa. mode: 'baris' (sampai 3 baris, ditulis satu per satu), 'ganda' (semuanya sudah ada di Sheet),
   * 'sama' (satu alasan untuk semuanya), 'ringkas' (ringkasan per sheet + Lihat rincian).
   */
  function lewatView(h) {
    var rows = barisLewat(h), nT = rows.filter(function (r) { return r.jenis === 'trx'; }).length, nN = rows.filter(function (r) { return r.jenis === 'nilai'; }).length, nG = rows.filter(function (r) { return r.jenis === 'ganda'; }).length;
    var n = rows.length, V = { n: n, nT: nT, nN: nN, nG: nG, rows: rows };
    if (!n) return Object.assign(V, { mode: 'kosong' });
    var kunci = {}; rows.forEach(function (r) { kunci[r.jenis + '|' + r.kol + '|' + r.alasan.replace(/"[^"]*"/g, '"…"')] = 1; });
    V.mode = n <= 3 ? 'baris' : (nG === n ? 'ganda' : (Object.keys(kunci).length === 1 ? 'sama' : 'ringkas'));
    V.baris = rows.map(function (r) { return { r: 'Baris ' + r.no, t: 'Sheet ' + r.sheet + ' · ' + (r.jenis === 'ganda' ? 'sudah ada di Sheet (No. referensi sama): ' + r.ket : r.err) }; });
    V.sama = V.mode === 'sama' ? samaTeks(rows) : '';
    V.kelompok = [['Transaksi', nT], ['Nilai bulanan', nN], ['Sudah ada di Sheet (No. referensi sama)', nG]].filter(function (x) { return x[1] > 0; });
    V.contohGanda = rows.filter(function (r) { return r.jenis === 'ganda'; }).slice(0, 2).map(function (r) { return { r: 'Baris ' + r.no, t: r.ket }; });
    return V;
  }
  /** "N baris: T transaksi (termasuk S saldo awal) dan V nilai bulanan." (kartu Yang akan disimpan). */
  function simpanTeks(n) {
    var t = n.trxOk + ' transaksi' + (n.saldoAwal ? ' (termasuk ' + n.saldoAwal + ' saldo awal)' : ''), v = n.nilaiOk ? n.nilaiOk + ' nilai bulanan' : '';
    return n.ok + ' baris: ' + (n.trxOk ? t : '') + (n.trxOk && v ? ' dan ' : '') + v + '. Sisanya tidak tersentuh.';
  }
  /** Halaman rincian (board 4m): chip penyaring dan kartu per baris. saring = 'semua' | 'trx' | 'nilai' | 'ganda'. */
  function rinciView(h, saring) {
    var L = lewatView(h), sar = saring || 'semua', chips = [['semua', 'Semua', L.n], ['trx', 'Transaksi', L.nT], ['nilai', 'Nilai bulanan', L.nN], ['ganda', 'Ganda', L.nG]].filter(function (c) { return c[0] === 'semua' || c[2] > 0; });
    return { title: L.n + ' baris dilewati', sub: 'Nomor baris sama dengan nomor di Excel, jadi mudah dicari.', saring: sar,
      chips: chips.map(function (c) { return { k: c[0], l: c[1] + ' ' + c[2], on: c[0] === sar }; }),
      kartu: L.rows.filter(function (r) { return sar === 'semua' || r.jenis === sar; }).map(function (r) { return { judul: 'Baris ' + r.no + ' · ' + r.kol, sheet: r.sheet, alasan: r.alasan, cara: r.cara }; }) };
  }
  function csvSel(x) { x = String(x == null ? '' : x); return /[",\n;]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; }
  function csv(kepala, baris) { return [kepala].concat(baris).map(function (r) { return r.map(csvSel).join(','); }).join('\r\n') + '\r\n'; }
  /** CSV baris yang dilewati: nomor baris, sheet, kolom, alasan, cara memperbaiki. */
  function csvLewat(h) { return csv(['Baris', 'Sheet', 'Kolom', 'Alasan', 'Cara memperbaiki'], barisLewat(h).map(function (r) { return [r.no, r.sheet, r.kol, r.alasan, r.cara]; })); }
  /** CSV hasil periksa semua baris (layar Belum tersimpan, board 4o). */
  function csvPeriksa(h) {
    var st = { ok: 'Siap disimpan', need: 'Perlu dilengkapi', skip: 'Dilewati', dupe: 'Sudah ada di Sheet' };
    return csv(['Baris', 'Sheet', 'Status', 'Keterangan'], h.trx.map(function (o) { return [o.baris, 'Transaksi', st[o.status], o.status === 'skip' || o.status === 'dupe' ? o.alasan + ' ' + o.cara : '']; })
      .concat(h.nilai.map(function (o) { return [o.baris, 'Nilai bulanan', st[o.status], o.status === 'skip' ? o.alasan + ' ' + o.cara : '']; })));
  }

  var api = { lewatView: lewatView, rinciView: rinciView, simpanTeks: simpanTeks, csvLewat: csvLewat, csvPeriksa: csvPeriksa, gagal: gagal, analisis: analisis, baris: baris, batal: batal, saring: saring, tanggal: tanggal, JENIS: JENIS, perlu: perlu, lembarNama: lembarNama, namaBerikut: namaBerikut, barisNama: barisNama };
  root.HF = root.HF || {};
  root.HF.impor = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
