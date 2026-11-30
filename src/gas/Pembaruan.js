/**
 * Hartafolio — pembaruan salinan keluarga (keputusan Ticon 1 Des 2026). Seluruh kode ada di pustaka pusat "HartafolioInti";
 * salinan keluarga hanya meneruskan panggilan (dist-salinan/Salinan.js). Memperbarui = di editor Apps Script, Library › versi baru,
 * lalu Deploy ulang (layar Alat › Pembaruan aplikasi menunjukkan langkahnya). Pembaruan sekali ketuk tidak mungkin: Apps Script API
 * mati di proyek Google Cloud bawaan tiap skrip dan tidak bisa dinyalakan pemiliknya (diuji 1 Des 2026).
 * HF_VERSI dibuat tools/build.mjs (Versi.js) dari rilis/pustaka.json; infoUrl = web app kecil "Hartafolio Rilis" (publik, hanya JSON versi).
 */
function apiPembaruanCek() {
  var v = typeof HF_VERSI !== 'undefined' ? HF_VERSI : { versi: 0, tanggal: '' }, id = ScriptApp.getScriptId();
  var r = { sekarang: { versi: v.versi, tanggal: v.tanggal }, editor: 'https://script.google.com/home/projects/' + id + '/edit', terbaru: null };
  if (!v.infoUrl) return r;
  var res = UrlFetchApp.fetch(v.infoUrl, { muteHttpExceptions: true, followRedirects: true });
  if (res.getResponseCode() !== 200) throw new Error('Belum bisa memeriksa versi baru (' + res.getResponseCode() + ').');
  var j = JSON.parse(res.getContentText());
  r.terbaru = { versi: +j.versi || 0, tanggal: String(j.tanggal || ''), catatan: (j.catatan || []).map(String).slice(0, 8) };
  return r;
}
