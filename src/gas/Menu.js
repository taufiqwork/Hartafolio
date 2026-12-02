/**
 * Hartafolio — menu "Hartafolio" di Google Sheet. Daftar butir ada di satu tempat: dipakai onOpen di library, dan tools/build.mjs menyalinnya
 * ke Salinan.js supaya menu dibuat LANGSUNG di salinan keluarga (tanpa memuat library lebih dulu). Dulu onOpen diteruskan ke library, sehingga
 * menu muncul paling akhir dan lama. Butir = [teks, fungsi]; null = garis pemisah. Fungsinya diteruskan ke library oleh Salinan.js.
 */
var HF_MENU = [
  ['Siapkan sheet', 'siapkanSheetMenu'], ['Periksa struktur', 'periksaStruktur'], ['Perbaiki header', 'perbaikiHeader'], ['Rapikan biaya Pindah', 'rapikanBiayaPindah'], ['Izinkan Google Drive', 'izinkanDrive'], null,
  ['Nyalakan cadangan mingguan', 'cadanganNyalakan'], ['Matikan cadangan mingguan', 'cadanganMatikan'], ['Cadangkan sekarang', 'cadanganSekarang'], null,
  ['Nyalakan harga otomatis', 'hargaNyalakan'], ['Matikan harga otomatis', 'hargaMatikan'], ['Perbarui harga sekarang', 'hargaSekarang'], ['Rapikan tab Harga sekarang', 'hargaPadatkanSekarang']
];

function onOpen() {
  var menu = SpreadsheetApp.getUi().createMenu('Hartafolio');
  HF_MENU.forEach(function (b) { if (b) menu.addItem(b[0], b[1]); else menu.addSeparator(); });
  menu.addToUi();
}
