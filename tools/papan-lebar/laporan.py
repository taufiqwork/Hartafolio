from inti import *

HP = Hp('07-Laporan')
BL = Hp('07-Laporan-3-Bulan')


def buat(uk):
    t = HP.t
    ekspor = HP.ambil(r'<button class="hf-btn hf-btn-sm"[^>]*onClick="\{\{ openExport \}\}"')
    periode = re.sub(r'class="hf-toggle"', 'class="hf-toggle wx-saklar"', HP.ambil(r'<div class="hf-toggle"[^>]*aria-label="Periode"'), count=1)
    anggota = HP.ambil(r'<div class="hf-select" style="position: relative; z-index: \{\{ memZ')
    usd = HP.ambil(r'<button class="hf-chip"[^>]*onClick="\{\{ toggleUsd \}\}"')
    grafik = HP.ambil(r'<section class="hf-card" aria-label="Perubahan nilai"')
    grafik = ganti(ganti(grafik, 'height: 84px;', 'height: 152px;'), '<section class="hf-card"', '<section class="hf-card wx-lap d7"')
    jenis = HP.ambil(r'<section class="hf-card"[^>]*aria-label="Per jenis aset"')
    jenis = re.sub(r'class="hf-card" style="[^"]*"', 'class="hf-card d5" style="gap: 0; align-content: start;"', jenis, count=1)
    bulan = ('<section class="hf-card wx-tabel" aria-label="Riwayat bulanan"><div class="wx-kartu-judul"><span class="heading">Riwayat bulanan</span><span class="caption" style="color: var(--ink-muted);">Dicatat otomatis tiap tanggal 1. Pilih bulan untuk rincian.</span></div>'
             '<div class="wx-th kb"><span>Bulan</span><span>Dicatat</span><span class="wx-r">Total</span><span class="wx-r">Perubahan</span><span></span></div>'
             '<div class="wx-brs kb" style="cursor: default; min-height: 52px;"><span class="wx-brs-n">Nov 2026</span><span class="wx-sel">berjalan · dicatat 1 Des</span><span class="wx-ang" style="color: var(--ink-muted);">Rp 174,2 jt</span><span></span><span></span></div>'
             '<sc-for list="{{ months }}" as="m"><a class="wx-brs wx-tr kb" href="{{ m.href }}" style="min-height: 52px;"><span class="wx-brs-n">{{ m.m }}</span><span class="wx-sel">{{ m.rec }}</span><span class="wx-ang" style="font-weight: 600;">{{ m.v }}</span><span class="{{ m.cls }}" style="text-align: right; justify-self: end;">{{ m.c }}</span>' + svg(IKON['kanan'], 16, ' style="color: var(--ink-muted);"') + '</a></sc-for></section>')
    kosong = ganti(HP.ambil(r'<section class="hf-card"[^>]*aria-label="Belum ada laporan"'), 'hf-btn-primary hf-btn-block', 'hf-btn-primary')
    kosong = re.sub(r'class="hf-card" style="[^"]*"', 'class="hf-card wx-kosong"', kosong, count=1)
    bilah = '<sc-if value="{{ hasData }}"><div class="wx-bilah">%s<div class="wx-chips">%s%s</div></div></sc-if>' % (periode, anggota, usd)
    badan = kepala('Laporan', '<sc-if value="{{ hasData }}">%s</sc-if>' % ekspor, None, bilah) + '\n<sc-if value="{{ hasData }}"><div class="wx-g wx-rata">\n%s\n%s\n%s\n</div></sc-if>\n<sc-if value="{{ kosong }}">%s</sc-if>' % (grafik, jenis, bulan, kosong)
    layang = dialog(bening(HP.setelah_nav(), 'closeAll'), 520)
    js = ganti(HP.js, '/ max * 64', '/ max * 128', 2)
    js = ganti(js, '* 128 * 0.4', '* 64 * 0.4')
    js = ganti(js, "'40px' : '0px'", "'48px' : '0px'")
    for berkas, judul, mulai in (('Laporan', 'a · Laporan · Utama', 'default'), ('Laporan-Export', 'b · Laporan · Export', 'export')):
        tulis(berkas, uk, '08.' + judul, HP.css, badan, layang, js, mulai, 'laporan')
    # rincian satu bulan
    kartu = BL.ambil(r'<section class="hf-card" aria-label="Snapshot \{\{ cur.m \}\}"')
    a, b, rinci = elemen(kartu, r'<sc-if value="\{\{ rinci \}\}"')
    _, _, tombol = elemen(kartu, r'<button[^>]*onClick="\{\{ toggleRinci \}\}"')
    kiri = kartu[:a].replace(tombol, '') + kartu[b:]
    kiri = ganti(kiri, '<section class="hf-card"', '<section class="hf-card d7"')
    isi = dalam(rinci)
    isi = ganti(isi, 'flex-direction: column; border-top: 1px solid var(--line);', 'flex-direction: column;')
    isi = re.sub(r'<span class="label" style="color: var\(--ink-muted\); padding: 12px[^"]*"', '<span class="heading" style="padding-bottom: 8px;"', isi)
    kanan = '<sc-if value="{{ cur.full }}"><section class="hf-card d5" aria-label="Per kategori aset" style="align-content: start;">%s</section></sc-if>' % isi
    badan = kepala('{{ cur.title }}', '', ('Laporan', 'Laporan'), '', re.sub(r'<[^>]+>', '', BL.ambil(r'<p style="margin: 0; font-size: 14px'))) + '\n<sc-if value="{{ hasCur }}"><div class="wx-g wx-rata">\n%s\n%s\n</div></sc-if>' % (kiri, kanan)
    tulis('Laporan-Bulan', uk, '08.c · Laporan · Rincian satu bulan', BL.css, badan, '', BL.js, 'default', 'laporan')
