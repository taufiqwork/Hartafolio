from inti import *

HP = Hp('16-Nishob')


def buat(uk):
    grup = HP.ambil(r'<sc-for list="\{\{ groups \}\}"')
    grup = ganti(grup, '<div class="hf-card" style="padding: 0 16px; gap: 0;">', '<div class="wx-dua-k">')
    grup = ganti(grup, '<div style="border-top: {{ r.bt }};">', '<div class="hf-card wx-daftar">')
    badan = kepala('Nishob', '', ('Alat', 'Lainnya'), '', 'Batas wajib zakat mal. Standarnya 85 g emas dan 595 g perak, dihitung terpisah.') + '\n%s\n%s' % (HP.ambil(r'<sc-if value="\{\{ hasNotice \}\}"'), grup)
    layang = dialog(HP.setelah_nav(), 520)
    if "intro: 'Batas wajib zakat mal. Standarnya 85 g emas dan 595 g perak, dihitung terpisah.'" not in HP.js:
        raise SystemExit('teks pengantar Nishob di HP berubah')
    for berkas, judul, mulai in (('Nishob', 'a · Nishob · Utama', 'default'), ('Nishob-Ubah', 'b · Nishob · Ubah nishob emas', 'ubah-emas')):
        tulis(berkas, uk, '11.' + judul, HP.css, badan, layang, HP.js, mulai, 'alat')
