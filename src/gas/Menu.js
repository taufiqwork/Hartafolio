/**
 * Hartafolio — menu "Hartafolio" di Google Sheet. Daftar butir ada di satu tempat: dipakai onOpen di library, dan tools/build.mjs menyalinnya
 * ke Salinan.js supaya menu dibuat LANGSUNG di salinan keluarga (tanpa memuat library lebih dulu). Dulu onOpen diteruskan ke library, sehingga
 * menu muncul paling akhir dan lama. Butir = [teks, fungsi]; null = garis pemisah; [teks, [butir...]] = submenu. Yang jarang dipakai ada di submenu "Lanjutan" supaya menu utama pendek. Fungsinya diteruskan ke library oleh Salinan.js.
 */
var HF_MENU = [
  ['Siapkan sheet', 'siapkanSheetMenu'], null,
  ['Nyalakan cadangan mingguan', 'cadanganNyalakan'], ['Cadangkan sekarang', 'cadanganSekarang'], ['Nyalakan harga otomatis', 'hargaNyalakan'], null,
  ['Lanjutan', [
    ['Periksa struktur', 'periksaStruktur'], ['Perbaiki header', 'perbaikiHeader'], ['Rapikan biaya Pindah', 'rapikanBiayaPindah'], ['Rapikan tab Harga sekarang', 'hargaPadatkanSekarang'], null,
    ['Matikan cadangan mingguan', 'cadanganMatikan'], ['Matikan harga otomatis', 'hargaMatikan'], null,
    ['Perbarui harga sekarang', 'hargaSekarang'], ['Izinkan Google Drive', 'izinkanDrive']
  ]]
];

function Menu_isi_(menu, butir) {
  butir.forEach(function (b) {
    if (!b) menu.addSeparator();
    else if (typeof b[1] === 'string') menu.addItem(b[0], b[1]);
    else { var sub = SpreadsheetApp.getUi().createMenu(b[0]); Menu_isi_(sub, b[1]); menu.addSubMenu(sub); }
  });
}

function onOpen() {
  var menu = SpreadsheetApp.getUi().createMenu('Hartafolio');
  Menu_isi_(menu, HF_MENU);
  menu.addToUi();
}
