from inti import *

HP = Hp('Usulan-Harga-Aset-J-Alat')


def buat(uk):
    grup = HP.ambil(r'<sc-for list="\{\{ groups \}\}"')
    grup = re.sub(r'<section style="', '<section class="wx-sel-k" style="', grup, count=1)
    grup = ganti(grup, '<div class="hf-card" style="padding: 0 16px; gap: 0;">', '<div class="hf-card wx-daftar" style="gap: 0;">')
    kaki = HP.ambil(r'<sc-if value="\{\{ hasFoot \}\}"')
    badan = kepala('Alat') + '\n<div class="wx-kolom2">\n%s\n</div>\n%s' % (grup, kaki)
    layang = dialog(HP.setelah_nav(), 520)
    js = ganti(HP.js, "R('Anggota', '4', '12-Anggota.dc.html'), R('Lokasi', '4', '13-Lokasi.dc.html')", "R('Anggota dan lokasi', '4 anggota · 4 lokasi', '12-Anggota.dc.html')")
    for berkas, judul, mulai in (('Lainnya', 'a · Alat · Utama', 'default'), ('Lainnya-Mata-Uang', 'b · Alat · Mata uang', 'sheet-mata-uang')):
        tulis(berkas, uk, '07.' + judul, HP.css, badan, layang, js, mulai, 'alat')
