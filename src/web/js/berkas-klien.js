/* File export dan template dibuat di perangkat dari data yang sudah dimuat (HF.berkas + HF.xlsxTulis), tanpa Spreadsheet sementara
   di server. Hanya PDF ringkasan yang masih lewat server (apiPdf: HTML ke PDF), dan HTML-nya juga disusun di sini.
   Hasil berbentuk { file, mime, blob, ukuran } untuk HF.unduh.simpan. */
(function (root) {
  'use strict';
  var MN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  function H() { return root.HF; }
  /** Tanggal hari ini dari jam server di keadaan (sama dengan layar lain); tanpa itu, tanggal perangkat. */
  function hari(s) {
    var iso = String((s && s.serverWaktu) || '').slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) { var n = new Date(); iso = n.getFullYear() + '-' + ('0' + (n.getMonth() + 1)).slice(-2) + '-' + ('0' + n.getDate()).slice(-2); }
    var d = +iso.slice(8, 10), m = MN[+iso.slice(5, 7) - 1], y = iso.slice(0, 4);
    return { iso: iso, file: d + '-' + m + '-' + y, teks: d + ' ' + m + ' ' + y };
  }
  /** Lembar Export menampilkan "Membuat file" paling sedikit 0,45 detik: file Excel jadi dalam beberapa milidetik, dan keadaan yang hanya berkedip terasa seperti galat. */
  function minimal(p) { return Promise.all([p, new Promise(function (r) { setTimeout(r, 450); })]).then(function (x) { return x[0]; }); }
  function hasil(file, blob) { return { file: file, mime: blob.type, blob: blob, ukuran: Math.max(1, Math.round(blob.size / 1024)) + ' KB' }; }

  /** E = keadaan lembar Export { jenis: ringkasan|lengkap, fmt: pdf|xlsx|csv, periode, anggota }. */
  function ekspor(s, E) { return minimal(Promise.resolve().then(function () { return buat(s, E); })); } // galat di tengah jalan = lembar "Export gagal", bukan layar macet
  function buat(s, E) {
    var B = H().berkas, X = H().xlsxTulis, t = hari(s);
    if (E.jenis === 'lengkap') {
      var sheets = B.dataLengkap(s), nama = 'Hartafolio-Data-lengkap-' + t.file;
      if (E.fmt === 'csv') return X.zipBlob(sheets.map(function (sh) { return { name: sh.name + '.csv', data: B.csv(sh) }; })).then(function (b) { return hasil(nama + '.zip', b); });
      return X.xlsx(sheets).then(function (b) { return hasil(nama + '.xlsx', b); });
    }
    var r = B.ringkasan(s, E, t.iso), nm = 'Hartafolio-Ringkasan-' + r.kode;
    if (E.fmt === 'pdf') return H().api.call('apiPdf', B.pdfHtml(r, E), nm); // { file, mime, data (base64) }
    return X.xlsx(r.sheets).then(function (b) { return hasil(nm + '.xlsx', b); });
  }

  /** Template import berisi anggota, lokasi, dan aset milik keluarga ini sebagai pilihan dropdown. */
  function template(s) {
    var t = hari(s), peng = (s.anggota || []).filter(function (m) { return m.is_pengelola; })[0] || {}, nama = 'Hartafolio-Template-' + String(peng.nama || 'Saya').replace(/[^\w.-]+/g, '-');
    return H().xlsxTulis.xlsx(H().berkas.template(s, peng.nama || 'Saya', t.teks)).then(function (b) { return hasil(nama + '.xlsx', b); });
  }

  root.HF = root.HF || {};
  root.HF.berkasKlien = { ekspor: ekspor, template: template, hari: hari };
})(typeof globalThis !== 'undefined' ? globalThis : this);
