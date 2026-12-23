from inti import *

BUKA, PUTUS = Hp('00-Splash'), Hp('00-Splash-2a-Terputus')


def buat(uk):
    for H, berkas, judul, tag in ((BUKA, 'Splash', 'a · Splash · Utama', 'a'), (PUTUS, 'Splash-Terputus', 'b · Splash · Tidak tersambung', 'div')):
        a, b, atas = elemen(H.t, r'<div style="display: flex; flex-direction: column; align-items: center; gap: 16px;')
        x, y, bawah = elemen(H.t, r'<div style="position: absolute;')
        isi = '%s<div class="wx-buka-b">%s</div>' % (atas, dalam(bawah))
        buka = '<a class="wx-buka" href="@@-Setup-1.dc.html" aria-label="Buka Hartafolio">%s</a>' if tag == 'a' else '<div class="wx-buka">%s</div>'
        tulis(berkas, uk, '00.' + judul, H.css, buka % isi, '', H.js, polos=True)
