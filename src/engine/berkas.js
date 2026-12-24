/**
 * Isi file export dan template (board 07-Export-Excel, 07-Export-Data-Lengkap, 07-Export-PDF, 10-Import-Template).
 * Murni: menghasilkan daftar sheet { name, rows: [[...]], hidden, head } dan HTML PDF. Penulisan file di src/gas/Berkas.js.
 * Format Data lengkap = format template (tanpa Petunjuk/Daftar) + Anggota, Lokasi, Pengaturan tersembunyi, jadi bisa di-import lagi.
 */
(function (root) {
  'use strict';
  var TRX = ['Tanggal', 'Jenis', 'Anggota', 'Aset', 'Jumlah', 'Lokasi', 'Harga per satuan', 'Mata uang', 'Biaya', 'Kurs', 'Dibayar dengan', 'Lokasi bayar', 'Ke anggota', 'Ke lokasi', 'Catatan', 'No. referensi'];
  /* Baris petunjuk di bawah judul kolom template (miring abu-abu). Kolom pertama diawali "Petunjuk": pembaca Import melewati baris itu. */
  var PET_TRX = ['Petunjuk: pilih dari kalender atau ketik 2025-03-28. Jam boleh: 2025-03-28 14.30', 'Pilih dari daftar', 'Pilih atau ketik nama', 'Pilih atau ketik nama aset', 'Angka saja, dalam satuan aset (satuan ada di sheet Aset)', 'Pilih tempat penyimpanan',
    'Opsional untuk Masuk, Keluar, Pindah. Harga per 1 satuan, dalam Mata uang di kolom H', 'Opsional: IDR (bila kosong), USD, atau USDT', 'Opsional. Biaya transaksi, dalam satuan aset yang sama dengan Jumlah (bukan rupiah)', 'Wajib bila Mata uang bukan IDR: berapa rupiah untuk 1 USD atau 1 USDT',
    'Opsional. Aset yang dipakai membayar Beli, mis. USDT', 'Opsional. Tempat aset pembayar tadi disimpan', 'Hanya untuk jenis Pindah: anggota tujuan', 'Hanya untuk jenis Pindah: lokasi tujuan', 'Opsional. Catatan bebas',
    'Opsional. Nomor transaksi atau nota. Mencegah dobel bila file ini diimpor lagi'];
  var PET_ASET = ['Petunjuk: singkatan aset, mis. EMAS-P', 'Nama aset persis seperti di sheet Transaksi', 'Pilih dari daftar', 'Pilih dari daftar', 'Hanya untuk Emas atau Perak yang satuannya bukan gram: berat gram per 1 satuan', 'Boleh dikosongkan: Import tidak memakai kolom ini. Harga manual selalu dalam rupiah', 'Boleh dikosongkan: Import tidak memakai kolom ini', 'Opsional. Rupiah per 1 satuan'];
  var PET_NILAI = ['Petunjuk: pilih satu tanggal di bulan itu (hanya bulannya yang dibaca)', 'Total harta bulan itu dalam rupiah, angka saja'];
  var ASET = ['Kode', 'Nama', 'Jenis aset', 'Satuan', 'Gram per satuan', 'Mata uang harga', 'Sumber harga', 'Harga manual'];
  var MN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  var MFULL = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  function H() { return root.HF; }
  function lab(a) { return !a ? '' : a.sumber_harga === 'manual' ? a.nama : (a.bentuk === 'Fisik' ? a.nama + ' fisik' : a.simbol); }
  function peta(list, id) { var o = {}; (list || []).forEach(function (x) { o[x[id]] = x; }); return o; }
  function aktif(t) { return !t.status || t.status === 'aktif'; }
  function nomor(t) { return String(t.bukti || '').split(/\s+/).filter(function (x) { return x && !/^https?:/.test(x); }).join(' '); }

  function trxRows(s, filter) {
    var A = peta(s.aset, 'aset_id'), G = peta(s.anggota, 'anggota_id'), L = peta(s.lokasi, 'lokasi_id');
    return H().ledger.sortTrx((s.transaksi || []).filter(aktif).filter(filter || function () { return true; })).map(function (t) {
      return [t.tanggal + (t.jam ? ' ' + t.jam : ''), t.jenis, (G[t.anggota_id] || {}).nama || '', lab(A[t.aset_id]), +t.jumlah || 0, (L[t.lokasi_id] || {}).nama || '',
        t.harga_per_unit === '' || t.harga_per_unit == null ? '' : +t.harga_per_unit, t.harga_mata_uang || '', t.biaya === '' || t.biaya == null ? '' : +t.biaya, t.kurs === '' || t.kurs == null ? '' : +t.kurs,
        t.alat_bayar_aset_id ? lab(A[t.alat_bayar_aset_id]) : '', t.alat_bayar_lokasi_id ? (L[t.alat_bayar_lokasi_id] || {}).nama || '' : '',
        t.anggota_tujuan_id ? (G[t.anggota_tujuan_id] || {}).nama || '' : '', t.lokasi_tujuan_id ? (L[t.lokasi_tujuan_id] || {}).nama || '' : '', t.catatan || '', nomor(t)];
    });
  }
  function asetRows(s, semua) {
    var man = (s.harga && s.harga.terakhir) || {};
    return (s.aset || []).filter(function (a) { return a.status !== 'dihapus' && (semua || a.sumber_harga === 'manual'); }).map(function (a) {
      var p = man[a.aset_id], m = a.sumber_harga === 'manual' || a.kunci_manual;
      var r = [lab(a), a.nama, a.kelas, a.satuan, a.gram_per_unit ? +a.gram_per_unit : '', a.mata_uang_harga || 'IDR', m ? 'Manual' : 'Otomatis', m && p ? +p.harga : ''];
      if (semua) r.push(a.status === 'tersembunyi' ? 'ya' : '');
      return r;
    });
  }
  function nilaiRows(s) {
    var by = {};
    (s.riwayatNilai || []).forEach(function (r) { var p = String(r.tanggal).slice(0, 7); by[p] = by[p] || { v: 0, u: 0, src: 'Import' }; by[p].v += +r.total_idr || 0; by[p].u += +r.total_usd || 0; });
    (s.snapshot || []).forEach(function (r) { var p = String(r.periode); if (!by[p] || by[p].src === 'Import') by[p] = by[p] && by[p].src === 'Otomatis' ? by[p] : { v: 0, u: 0, src: 'Otomatis' }; by[p].v += +r.nilai_idr || 0; by[p].u += +r.nilai_usd || 0; });
    return Object.keys(by).sort().map(function (p) { return [p, Math.round(by[p].v), by[p].src, by[p].u > 0 ? Math.round(by[p].u) : '']; }); // USD: nilai yang ikut dicatat bulan itu; bulan import tanpa USD kosong. Import tidak membacanya.
  }
  function pengaturanRows(s) {
    var P = s.pengaturan || {}, Pg = H().pengaturan;
    return [['Nishob emas (gram)', Pg.nilai(P, 'emas')], ['Nishob perak (gram)', Pg.nilai(P, 'perak')], ['Mata uang tampilan', 'IDR'], ['Tanggal nilai bulanan', 'tanggal 1'], ['Versi format', 1]];
  }

  /** Data lengkap: semua data sejak awal, format template. */
  function dataLengkap(s) {
    return [{ name: 'Transaksi', head: TRX, rows: trxRows(s) }, { name: 'Aset', head: ASET.concat(['Tersembunyi']), rows: asetRows(s, true) }, { name: 'Nilai bulanan', head: ['Bulan', 'Total (IDR)', 'Sumber', 'Total (USD)'], rows: nilaiRows(s) },
      { name: 'Anggota', hidden: true, head: ['Nama', 'Hubungan', 'Urutan'], rows: (s.anggota || []).filter(function (m) { return m.aktif !== false; }).map(function (m, i) { return [m.nama, m.hubungan || '', i + 1]; }) },
      { name: 'Lokasi', hidden: true, head: ['Nama', 'Jenis lokasi'], rows: (s.lokasi || []).filter(function (l) { return l.aktif !== false; }).map(function (l) { return [l.nama, l.jenis || '']; }) },
      { name: 'Pengaturan', hidden: true, head: ['Pengaturan', 'Nilai'], rows: pengaturanRows(s) }];
  }

  /** Template import: Petunjuk, Transaksi, Aset, Nilai bulanan, lalu daftar tersembunyi untuk dropdown. */
  function template(s, pengelola, tanggal) {
    var sch = H().schema.ENUM, d = dataLengkap(s);
    var daftar = [['Jenis', 'Mata uang', 'Jenis aset', 'Satuan', 'Aset']], jenis = ['Saldo awal', 'Beli', 'Jual', 'Masuk', 'Keluar', 'Pindah'], mu = ['IDR', 'USD', 'USDT'], aset = (s.aset || []).filter(function (a) { return a.status === 'aktif'; }).map(lab);
    for (var i = 0; i < Math.max(jenis.length, sch.kelas.length, sch.satuan.length, aset.length); i++) daftar.push([jenis[i] || '', mu[i] || '', sch.kelas[i] || '', sch.satuan[i] || '', aset[i] || '']);
    return [{ name: 'Petunjuk', rows: [['Template Hartafolio · ' + pengelola], ['Dibuat ' + tanggal + ' dari akun Anda. Import hanya membaca file dengan format ini; judul kolom jangan diubah.'], [''], ['Sheet di file ini'],
      ['Transaksi', 'Wajib. Satu baris = satu kejadian. Judul hijau tua wajib diisi.'], ['Aset', 'Opsional. Isi hanya untuk aset yang belum ada di Hartafolio dan tidak ada di katalog harga.'],
      ['Nilai bulanan', 'Opsional. Total bulan sebelum memakai Hartafolio. Bulan yang sudah tercatat tidak ditimpa.'], ['Disembunyikan', 'Anggota, Lokasi, Pengaturan, Daftar. Untuk dropdown dan pencocokan. Susunan file ini sama dengan export Data lengkap.'],
      [''], ['Cara mengisi'], ['1.', 'Pilih dari dropdown bila ada: Jenis, Mata uang, Jenis aset, Satuan, serta Anggota, Lokasi, Aset milik Anda.'], ['2.', 'Nama baru boleh diketik. Hartafolio menunjukkannya saat Periksa dan menawarkan menggabungkan bila mirip.'], ['3.', 'Tanggal: pilih dari kalender (di Google Sheets ketuk selnya dua kali) atau ketik seperti 2025-03-28. Jam boleh ditambahkan: 2025-03-28 14.30.'], ['4.', 'Jumlah, Harga per satuan, Biaya, Kurs: tulis angkanya saja, tanpa satuan, Rp, atau pemisah ribuan. Pemisah desimal mengikuti Lokal (bahasa) Sheets Anda: titik bila Lokal Amerika, koma bila Indonesia. Agar sama dengan Hartafolio, di Google Sheets pilih File > Setelan > Lokal > Indonesia. Angka yang terbaca tetap benar apa pun Lokalnya.'], ['5.', 'Baris abu-abu miring di bawah judul kolom adalah petunjuk tiap kolom. Jangan diisi; Import melewatinya. Kolom yang bertanda Opsional boleh dikosongkan.']] },
      { name: 'Transaksi', head: TRX, rows: [], wajib: 6, dropdown: { 2: 'Jenis', 3: 'Anggota', 4: 'Aset', 6: 'Lokasi', 8: 'Mata uang' }, fmt: { 0: 'tanggal', 4: 'jumlah', 6: 'jumlah', 8: 'uang', 9: 'uang' }, petunjuk: PET_TRX },
      { name: 'Aset', head: ASET, rows: [], dropdown: { 3: 'Jenis aset', 4: 'Satuan', 6: 'Mata uang' }, fmt: { 4: 'jumlah', 7: 'uang' }, petunjuk: PET_ASET }, { name: 'Nilai bulanan', head: ['Bulan', 'Total (IDR)'], rows: [], fmt: { 0: 'bulan', 1: 'rupiah' }, petunjuk: PET_NILAI },
      d[3], d[4], d[5], { name: 'Daftar', hidden: true, rows: daftar }];
  }

  /** Ringkasan untuk periode E.periode ('November 2026') dan anggota E.anggota. Mengembalikan { sheets, judul, kode }. */
  function ringkasan(s, E, hariIni) {
    var F = H().format, T = H().laporan.titik(s, hariIni), bln = MFULL.indexOf(String(E.periode).split(' ')[0]) + 1, th = String(E.periode).split(' ')[1];
    var p = th + '-' + ('0' + bln).slice(-2), i = -1; T.forEach(function (t, k) { if (t.p === p) i = k; });
    var t = T[i] || T[T.length - 1], pv = T[(i < 0 ? T.length - 1 : i) - 1];
    var G = peta(s.anggota, 'anggota_id'), aid = E.anggota && E.anggota !== 'Semua anggota' ? ((s.anggota || []).filter(function (m) { return m.nama === E.anggota; })[0] || {}).anggota_id : null;
    var tot = function (x) { return !x ? 0 : aid ? (x.ang[aid] || 0) : x.total; }, kel = function (x) { return !x ? {} : aid ? (x.kelasAng[aid] || {}) : x.kelas; };
    var akhir = tot(t), akhirUsd = !t ? 0 : aid ? (t.angUsd[aid] || 0) : t.usd, awal = tot(pv), ch = akhir - awal, pct = awal > 0 ? ch / awal : 0, K = kel(t), Kp = kel(pv);
    var urut = Object.keys(K).filter(function (k) { return K[k] > 0; }).sort(function (a, b) { return K[b] - K[a]; });
    var ringRows = [['Periode', E.periode + (t && t.now ? ' (sampai ' + (+hariIni.slice(8, 10)) + ' ' + MN[+hariIni.slice(5, 7) - 1] + ')' : '')], ['Anggota', E.anggota || 'Semua anggota'], ['Total akhir (Rp)', Math.round(akhir)]].concat(akhirUsd > 0 ? [['Total akhir (USD)', Math.round(akhirUsd)]] : [], [['Perubahan (Rp)', Math.round(ch)], ['Perubahan (%)', Math.round(pct * 1000) / 1000], [''],
      ['Jenis aset', 'Nilai akhir (Rp)', 'Porsi', 'Perubahan']], urut.map(function (k) { return [k, Math.round(K[k]), akhir ? K[k] / akhir : 0, Kp[k] ? (K[k] - Kp[k]) / Kp[k] : '']; }), [['Total', Math.round(akhir), 1, awal ? ch / awal : '']]);
    var angRows = Object.keys(t ? t.ang : {}).filter(function (k) { return !aid || k === aid; }).sort(function (a, b) { return t.ang[b] - t.ang[a]; }).map(function (k) { var a0 = pv ? pv.ang[k] || 0 : 0; return [(G[k] || {}).nama || k, Math.round(t.ang[k]), akhir ? t.ang[k] / akhir : 0, a0 ? (t.ang[k] - a0) / a0 : '']; });
    var snap = t && t.now ? H().snapshot.buat(s, p, '') : (s.snapshot || []).filter(function (r) { return String(r.periode) === p; });
    var A = peta(s.aset, 'aset_id'), L = peta(s.lokasi, 'lokasi_id');
    var asetRows2 = snap.filter(function (r) { return !aid || r.anggota_id === aid; }).map(function (r) { var a = A[r.aset_id] || {}; return [(G[r.anggota_id] || {}).nama || '', a.kelas || '', lab(a), r.lokasi_id === 'PIUTANG' ? 'Dipinjamkan' : (L[r.lokasi_id] || {}).nama || '', +r.jumlah, a.satuan === 'gram' ? 'gram' : lab(a), Math.round(+r.harga_idr), Math.round(+r.nilai_idr)]; })
      .sort(function (x, y) { return y[7] - x[7]; });
    var tx = trxRows(s, function (x) { return String(x.tanggal).slice(0, 7) === p && (!aid || x.anggota_id === aid); }).reverse().map(function (r) { return [r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[8]]; });
    var kode = MN[bln - 1] + '-' + th;
    return { kode: kode, sheets: [{ name: 'Ringkasan', title: 'Hartafolio · Ringkasan bulanan', rows: ringRows }, { name: 'Per anggota', head: ['Anggota', 'Nilai akhir (Rp)', 'Porsi', 'Perubahan'], rows: angRows.concat([['Total', Math.round(akhir), 1, awal ? ch / awal : '']]) },
      { name: 'Per aset', head: ['Anggota', 'Jenis', 'Aset', 'Lokasi', 'Jumlah', 'Satuan', 'Harga (Rp)', 'Nilai (Rp)'], rows: asetRows2 }, { name: 'Transaksi', head: ['Tanggal', 'Jenis', 'Anggota', 'Aset', 'Jumlah', 'Lokasi', 'Harga (Rp)', 'Biaya (Rp)'], rows: tx }],
      akhir: akhir, akhirUsd: akhirUsd, ch: ch, pct: pct, urut: urut.map(function (k) { return [k, K[k], akhir ? K[k] / akhir : 0]; }), ang: angRows, tx: tx.slice(0, 8), judulPeriode: ringRows[0][1] };
  }

  /** HTML untuk PDF ringkasan (A4, Apps Script mengubahnya jadi PDF). */
  function pdfHtml(r, E) {
    var F = H().format, esc = function (x) { return String(x == null ? '' : x).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); };
    var pc = function (x) { return x === '' ? '—' : (x >= 0 ? '' : '−') + Math.abs(Math.round(x * 1000) / 10).toFixed(1).replace('.', ',') + '%'; };
    var tbl = function (head, rows) { return '<table><tr>' + head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr>' + rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>'; };
    return '<html><head><meta charset="utf-8"><style>body{font-family:Arial,sans-serif;font-size:11px;color:#1b2420;margin:32px}h1{font-size:18px;margin:0 0 4px}h2{font-size:11px;font-weight:600;margin:18px 0 6px;color:#5b6660;text-transform:uppercase;letter-spacing:.04em}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:5px 6px;border-bottom:1px solid #e3e6e3}th{color:#5b6660;font-weight:600}.big{font-size:22px;font-weight:700}</style></head><body>' +
      '<h1>Hartafolio · Ringkasan</h1><div>' + esc(r.judulPeriode) + ' · ' + esc(E.anggota || 'Semua anggota') + '</div>' +
      '<h2>Total akhir</h2><div class="big">' + esc(F.rupiah(r.akhir)) + '</div>' + (r.akhirUsd > 0 ? '<div>' + esc(F.usd(r.akhirUsd, 0)) + '</div>' : '') + '<div>Perubahan ' + esc((r.ch >= 0 ? '+' : '−') + F.rupiah(Math.abs(r.ch)).replace('Rp ', 'Rp ')) + ' (' + pc(r.pct) + ')</div>' +
      '<h2>Per jenis aset</h2>' + tbl(['Jenis aset', 'Nilai akhir', 'Porsi'], r.urut.map(function (x) { return [x[0], F.rupiah(x[1]), pc(x[2])]; })) +
      '<h2>Per anggota</h2>' + tbl(['Anggota', 'Nilai akhir', 'Porsi', 'Perubahan'], r.ang.map(function (x) { return [x[0], F.rupiah(x[1]), pc(x[2]), pc(x[3])]; })) +
      '<h2>Transaksi terbaru</h2>' + tbl(['Tanggal', 'Jenis', 'Anggota', 'Aset', 'Jumlah', 'Lokasi'], r.tx.map(function (x) { return [x[0], x[1], x[2], x[3], F.number(x[4]), x[5]]; })) +
      '<h2>Catatan perhitungan</h2><div>Nilai dalam Rupiah dengan harga saat dicatat. Perubahan = selisih nilai terhadap akhir bulan sebelumnya, termasuk uang yang masuk atau keluar.</div></body></html>';
  }

  /** Baris CSV (pemisah koma, teks berkoma diberi kutip). */
  function csv(sheet) {
    var q = function (c) { var t = String(c == null ? '' : c); return /[",\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
    return [sheet.head || []].concat(sheet.rows).filter(function (r) { return r.length; }).map(function (r) { return r.map(q).join(','); }).join('\n');
  }

  var api = { dataLengkap: dataLengkap, template: template, ringkasan: ringkasan, pdfHtml: pdfHtml, csv: csv, TRX: TRX, ASET: ASET, lab: lab };
  root.HF = root.HF || {};
  root.HF.berkas = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
