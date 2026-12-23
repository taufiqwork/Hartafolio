from inti import *

HP = Hp('17-Google-Sheet')


def buat(uk):
    t = HP.t
    grup = HP.ambil(r'<sc-for list="\{\{ groups \}\}"')
    grup = ganti(grup, '<div class="hf-card" style="padding: 0 16px; gap: 0;">', '<div class="hf-card wx-daftar" style="gap: 0;">')
    beda = HP.ambil(r'<section class="hf-card"[^>]*aria-label="Bedanya dengan data lengkap"')
    beda = bagian(ganti(ganti(beda, 'class="hf-card" style="gap: 12px;"', 'class="hf-card" style="gap: 16px;"'), '<span class="heading">Bedanya dengan data lengkap</span>', ''), 'Bedanya dengan data lengkap', 'd5 t5')
    pengantar = re.search(r"intro: '([^']*)'", HP.js).group(1)
    ada = HP.ambil(r'<sc-if value="\{\{ hasNotice \}\}"')
    kaki = HP.ambil(r'<sc-if value="\{\{ hasFooter \}\}"')
    kaki = '<sc-if value="{{ hasFooter }}"><div class="wx-kaki">%s</div></sc-if>' % dalam(elemen(kaki, r'<footer ')[2])
    badan = kepala('Google Sheet', '', ('Alat', 'Lainnya')) + '\n<sc-if value="{{ hasIntro }}"><p class="wx-sub">{{ intro }}</p></sc-if>\n%s\n<div class="wx-g"><div class="wx-kol d7 t7">%s\n%s</div>%s</div>' % (ada, grup, kaki, beda)
    layang = dialog(HP.setelah_nav(), 520)
    for berkas, judul, mulai in (('GSheet', 'a · Google Sheet · Utama', 'default'), ('GSheet-Terputus', 'b · Google Sheet · Terputus', 'terputus')):
        tulis(berkas, uk, '17.' + judul, HP.css, badan, layang, HP.js, mulai, 'alat')
