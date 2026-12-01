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

/* Buka file dan Bagikan di HP: halaman berjalan di iframe, jadi tautan blob membuka unduhan lagi dan navigator.share ditolak.
   File dititipkan ke folder "Hartafolio Ekspor" di Drive pengguna (Drive v3 dengan izin sempit drive.file, sama seperti foto bukti) dan
   tautannya dibuka di Drive, yang menyediakan Buka dengan dan Bagikan. Berkas tidak dibagikan ke siapa pun otomatis. */
var BERKAS_MAX_B64 = 12 * 1024 * 1024;
var BERKAS_MIME = ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'text/csv', 'application/pdf'];

function Berkas_folderId_() {
  var id = Repo_settings_().folder_ekspor_id;
  if (id) { try { var f = Drive.Files.get(id, { fields: 'id,trashed' }); if (f && f.id && !f.trashed) return f.id; } catch (e) { /* hilang: cari lagi */ } }
  var cari = Drive.Files.list({ q: "name = 'Hartafolio Ekspor' and mimeType = 'application/vnd.google-apps.folder' and trashed = false", fields: 'files(id)', pageSize: 1 });
  var baru = cari.files && cari.files.length ? cari.files[0].id : Drive.Files.create({ name: 'Hartafolio Ekspor', mimeType: 'application/vnd.google-apps.folder' }, null, { fields: 'id' }).id;
  if (id) Repo_update_('Pengaturan', 'folder_ekspor_id', { nilai: baru });
  else Repo_append_('Pengaturan', [{ kunci: 'folder_ekspor_id', nilai: baru, keterangan: 'Folder Drive untuk file export (Buka file dan Bagikan)' }]);
  return baru;
}

/** data = base64 file dari perangkat. Mengembalikan { url } halaman Drive file itu. */
function apiBerkasSimpan(data, nama, mime) {
  if (BERKAS_MIME.indexOf(mime) < 0) throw new Error('Jenis file tidak didukung.');
  if (!data || String(data).length > BERKAS_MAX_B64) throw new Error('File terlalu besar.');
  nama = String(nama || 'Hartafolio').replace(/[^\w.\- ]+/g, '').slice(0, 90) || 'Hartafolio';
  var blob = Utilities.newBlob(Utilities.base64Decode(data), mime, nama);
  var file = Drive.Files.create({ name: nama, parents: [Berkas_folderId_()], mimeType: mime }, blob, { fields: 'id,webViewLink' });
  return { url: file.webViewLink };
}
