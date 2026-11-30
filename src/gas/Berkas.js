/**
 * Hartafolio — PDF ringkasan. Excel, CSV dan template dibuat di perangkat (src/web/js/berkas-klien.js + xlsx-tulis.js):
 * dulu lewat Spreadsheet sementara di sini, 9 sampai 23 detik per file (log Executions, 30 Nov 2026).
 * PDF tetap di server karena browser tidak bisa membuat PDF sendiri tanpa pustaka besar. HTML-nya disusun klien (HF.berkas.pdfHtml),
 * jadi server tidak perlu membaca Sheet. File dikirim sebagai base64; tidak ada file yang tertinggal di Drive.
 */
function Berkas_kirim_(blob, nama) {
  var b = blob.getBytes();
  return { file: nama, mime: blob.getContentType(), data: Utilities.base64Encode(b), ukuran: Math.max(1, Math.round(b.length / 1024)) + ' KB' };
}

/** html = HF.berkas.pdfHtml(...) dari klien; nama tanpa ekstensi. */
function apiPdf(html, nama) {
  nama = String(nama || 'Hartafolio-Ringkasan').replace(/[^\w.-]+/g, '-').slice(0, 80);
  if (!/^<html/i.test(String(html || ''))) throw new Error('Isi PDF tidak dikenali.');
  return Berkas_kirim_(Utilities.newBlob(String(html), 'text/html', nama + '.html').getAs('application/pdf').setName(nama + '.pdf'), nama + '.pdf');
}
