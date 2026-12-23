from inti import *

HP = Hp('08-Zakat')


def buat(uk):
    t = HP.t
    pil = HP.ambil(r'<div style="display: flex; flex-wrap: wrap; gap: 8px;"[^>]*aria-label="Anggota"')
    apa = re.sub(r' style="[^"]*"', '', HP.ambil(r'<button class="hf-btn hf-btn-ghost"[^>]*onClick="\{\{ openInfo \}\}"'), count=1)
    kartu = lambda label: re.search(r'<sc-if value="\{\{ notKosong \}\}"[^>]*>\s*(<(section|a)[^>]*aria-label="' + label + r'".*?</\2>)\s*</sc-if>', t, re.S).group(0)
    kini = ganti(kartu('Zakat saat ini'), 'hf-btn-primary hf-btn-block', 'hf-btn-primary').replace('style="margin-top: 4px;"', 'style="margin-top: 4px; justify-self: start;"')
    logam = HP.ambil(r'<sc-for list="\{\{ cards \}\}"')
    kosong = ganti(HP.ambil(r'<section class="hf-card"[^>]*aria-label="Belum ada emas atau perak"'), 'hf-btn-primary hf-btn-block', 'hf-btn-primary')
    kosong = re.sub(r'class="hf-card" style="[^"]*"', 'class="hf-card wx-kosong"', kosong, count=1)
    haul = ('<sc-if value="{{ notKosong }}"><section class="hf-card wx-tabel" aria-label="Riwayat haul"><div class="wx-kartu-judul"><span class="heading">Riwayat haul</span><span class="caption" style="color: var(--ink-muted);">Setiap haul yang berjalan atau selesai, beserta zakat yang sudah dibayar.</span></div>'
            '<div class="wx-th kz"><span>Haul</span><span>Waktu</span><span class="wx-r">Nilai</span><span class="wx-r">Status</span></div>'
            '<sc-for list="{{ histGroups }}" as="g"><section aria-label="{{ g.t }}"><div class="wx-hari">{{ g.t }}</div><sc-for list="{{ g.rows }}" as="r"><div class="wx-brs kz" style="cursor: default; min-height: 52px;"><span class="wx-brs-n">{{ r.a }}</span><span class="wx-sel">{{ r.m }}</span><span class="wx-ang" style="font-weight: 600;">{{ r.v }}</span><span class="{{ r.bcls }}" style="justify-self: end;">{{ r.b }}</span></div></sc-for>'
            '<sc-if value="{{ g.empty }}"><p class="wx-nihil" style="border-top: 1px solid var(--line);">{{ g.emptyText }}</p></sc-if></section></sc-for></section></sc-if>')
    badan = kepala('Zakat mal', apa, None, pil, 'Per anggota, dari emas dan perak saja (fisik maupun digital). Haul mulai otomatis saat nishob tercapai.')
    badan += ('\n<sc-if value="{{ kosong }}">%s</sc-if>\n<div class="wx-g">\n<div class="wx-kol d8 t7">\n%s\n<div class="wx-dua">%s</div>\n</div>\n<div class="wx-kol d4 t5">\n%s\n%s\n</div>\n%s\n</div>'
              % (kosong, kini, logam, kartu('Pengingat zakat'), kartu('Harga acuan'), haul))
    layang = dialog(HP.setelah_nav(), 560)
    for berkas, judul, mulai in (('Zakat', 'a · Zakat mal · Utama', 'default'), ('Zakat-Jatuh-Tempo', 'b · Zakat mal · Jatuh tempo', 'jatuh-tempo'), ('Zakat-Bayar', 'c · Zakat mal · Catat pembayaran', 'bayar'), ('Zakat-Pengingat', 'd · Zakat mal · Pengingat', 'pengingat')):
        tulis(berkas, uk, '10.' + judul, HP.css, badan, layang, HP.js, mulai, 'zakat')
