from inti import *

HP = Hp('20-Pembaruan')


def buat(uk):
    t = HP.t
    pengantar = re.search(r'<p style="[^"]*">(Perbaikan dan fitur baru.*?)</p>', t, re.S).group(1)
    grup = ganti(HP.ambil(r'<sc-for list="\{\{ groups \}\}"'), '<div class="hf-card" style="padding: 0 16px; gap: 0;">', '<div class="hf-card wx-daftar" style="gap: 0;">')
    kaki = dalam(elemen(HP.ambil(r'<sc-if value="\{\{ hasFooter \}\}"'), r'<footer ')[2])
    # Judul "Cara memperbarui" di atas kartu, sejajar dengan "Versi"; tombolnya di kartu yang sama karena langkah 1 menunjuk ke sana
    isi = dalam(HP.ambil(r'<sc-if value="\{\{ hasSteps \}\}"'))
    isi = ganti(ganti(isi, '<span class="heading">Cara memperbarui</span>', ''), 'style="gap: 12px;" aria-label="Cara memperbarui"', 'style="gap: 16px;" aria-label="Cara memperbarui"')
    isi = isi[:isi.rindex('</section>')] + '<div class="wx-langkah-aksi">%s</div></section>' % kaki
    langkah = '<sc-if value="{{ hasSteps }}">%s</sc-if>' % bagian(isi, 'Cara memperbarui')
    js = ganti(HP.js, 'hasSteps: !!C.steps,', 'hasSteps: !!C.steps, kakiKiri: hasFooter && !C.steps,')
    badan = kepala('Pembaruan aplikasi', '', ('Alat', 'Lainnya'), '', pengantar)
    badan += '\n%s\n<div class="wx-g"><div class="wx-kol d7 t7">%s\n%s\n%s\n<sc-if value="{{ kakiKiri }}"><div class="wx-kaki">%s</div></sc-if></div><div class="wx-kol d5 t5">%s</div></div>' % (
        HP.ambil(r'<sc-if value="\{\{ hasNotice \}\}"'), HP.ambil(r'<sc-if value="\{\{ busy \}\}"'), grup, HP.ambil(r'<sc-if value="\{\{ hasCap \}\}"'), kaki, langkah)
    for berkas, judul, mulai in (('Pembaruan', 'a · Pembaruan aplikasi · Utama', 'terbaru'), ('Pembaruan-Ada', 'b · Pembaruan aplikasi · Ada versi baru', 'ada')):
        tulis(berkas, uk, '20.' + judul, HP.css, badan, '', js, mulai, 'alat')
