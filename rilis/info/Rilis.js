/**
 * Hartafolio Rilis: web app publik kecil milik Ticon. Hanya menjawab versi pustaka HartafolioInti terbaru (angka, tanggal, catatan).
 * Tidak membaca Sheet atau data siapa pun, dan tidak meminta izin apa pun. RILIS ditulis tools/rilis.mjs (RilisData.js).
 */
function doGet() {
  return ContentService.createTextOutput(JSON.stringify(RILIS)).setMimeType(ContentService.MimeType.JSON);
}
