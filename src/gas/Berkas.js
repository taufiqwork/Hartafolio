/**
 * Hartafolio — membuat file export dan template (isi dari HF.berkas). Excel dibuat lewat Spreadsheet sementara lalu diekspor
 * ke .xlsx (alamat export Google Sheets, tanpa Drive API); spreadsheet sementara langsung dibuang ke Sampah. PDF dari HTML.
 * File dikirim ke layar sebagai base64 dan diunduh browser; tidak ada file yang tertinggal di Drive.
 */
function Berkas_xlsx_(nama, sheets) {
  var ss = SpreadsheetApp.create(nama), first = ss.getSheets()[0], byName = {};
  sheets.forEach(function (sh, i) {
    var w = i === 0 ? first.setName(sh.name) : ss.insertSheet(sh.name);
    byName[sh.name] = w;
    var rows = (sh.title ? [[sh.title]] : []).concat(sh.head ? [sh.head] : []).concat(sh.rows || []);
    var width = Math.max(1, rows.reduce(function (m, r) { return Math.max(m, r.length); }, 0));
    rows = rows.map(function (r) { var x = r.slice(); while (x.length < width) x.push(''); return x; });
    var top = sh.title ? 2 : 1;
    if (sh.head && rows.length > top - 1) w.getRange(top, 1, Math.max(1, rows.length - top + 1), 1).setNumberFormat('@'); // Tanggal / Bulan tetap teks, sama seperti template
    if (rows.length) w.getRange(1, 1, rows.length, width).setValues(rows);
    if (sh.head) { w.getRange(top, 1, 1, sh.head.length).setFontWeight('bold'); w.setFrozenRows(top); }
    if (sh.wajib) w.getRange(top, 1, 1, sh.wajib).setBackground('#1f6b4f').setFontColor('#ffffff');
  });
  sheets.forEach(function (sh) { // dropdown dari daftar tersembunyi; nama lain tetap boleh diketik (Periksa menawarkan menggabungkan)
    if (!sh.dropdown) return;
    var w = byName[sh.name], daftar = byName.Daftar;
    Object.keys(sh.dropdown).forEach(function (col) {
      var src = sh.dropdown[col], rng = null;
      if (src === 'Anggota' && byName.Anggota) rng = byName.Anggota.getRange('A2:A200');
      else if (src === 'Lokasi' && byName.Lokasi) rng = byName.Lokasi.getRange('A2:A200');
      else if (daftar) rng = daftar.getRange(2, ['Jenis', 'Mata uang', 'Jenis aset', 'Satuan', 'Aset'].indexOf(src) + 1, 300, 1);
      if (rng) w.getRange(2, +col, 999, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInRange(rng, true).setAllowInvalid(true).build());
    });
  });
  sheets.forEach(function (sh) { if (sh.hidden) byName[sh.name].hideSheet(); });
  SpreadsheetApp.flush();
  var blob = UrlFetchApp.fetch('https://docs.google.com/spreadsheets/d/' + ss.getId() + '/export?format=xlsx', { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() } }).getBlob().setName(nama + '.xlsx');
  try { Drive.Files.update({ trashed: true }, ss.getId(), null, { fields: 'id' }); } catch (e) { /* tertinggal di Drive; tidak mengganggu */ } // bukan DriveApp: izin tetap drive.file
  return blob;
}
function Berkas_kirim_(blob, nama) {
  var b = blob.getBytes();
  return { file: nama, mime: blob.getContentType(), data: Utilities.base64Encode(b), ukuran: Math.max(1, Math.round(b.length / 1024)) + ' KB' };
}
function Berkas_tgl_() { var n = Master_now_(), MN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']; return { iso: n.slice(0, 10), file: (+n.slice(8, 10)) + '-' + MN[+n.slice(5, 7) - 1] + '-' + n.slice(0, 4), teks: (+n.slice(8, 10)) + ' ' + MN[+n.slice(5, 7) - 1] + ' ' + n.slice(0, 4) }; }

/** E = keadaan lembar Export { jenis: ringkasan|lengkap, fmt: pdf|xlsx|csv, periode, anggota }. */
function apiEkspor(E) {
  var s = apiState(), t = Berkas_tgl_(), B = HF.berkas;
  if (E.jenis === 'lengkap') {
    var sheets = B.dataLengkap(s), nama = 'Hartafolio-Data-lengkap-' + t.file;
    if (E.fmt === 'csv') return Berkas_kirim_(Utilities.zip(sheets.map(function (sh) { return Utilities.newBlob(B.csv(sh), 'text/csv', sh.name + '.csv'); }), nama + '.zip'), nama + '.zip');
    return Berkas_kirim_(Berkas_xlsx_(nama, sheets), nama + '.xlsx');
  }
  var r = B.ringkasan(s, E, t.iso), nm = 'Hartafolio-Ringkasan-' + r.kode;
  if (E.fmt === 'pdf') return Berkas_kirim_(Utilities.newBlob(B.pdfHtml(r, E), 'text/html', nm + '.html').getAs('application/pdf').setName(nm + '.pdf'), nm + '.pdf');
  return Berkas_kirim_(Berkas_xlsx_(nm, r.sheets), nm + '.xlsx');
}

/** Template import berisi anggota, lokasi, dan aset milik keluarga ini sebagai pilihan dropdown. */
function apiTemplate() {
  var s = apiState(), t = Berkas_tgl_(), peng = (s.anggota || []).filter(function (m) { return m.is_pengelola; })[0] || {}, nama = 'Hartafolio-Template-' + String(peng.nama || 'Saya').replace(/[^\w.-]+/g, '-');
  return Berkas_kirim_(Berkas_xlsx_(nama, HF.berkas.template(s, peng.nama || 'Saya', t.teks)), nama + '.xlsx');
}
