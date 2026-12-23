from inti import *

HP = Hp('05-Riwayat')


def buat(uk):
    t = HP.t
    cari = re.sub(r'<label for="cari"', '<label for="cari" class="wx-cari"', HP.ambil(r'<label for="cari"'))
    chips = HP.ambil(r'<sc-for list="\{\{ chips \}\}"')
    bilah = '<sc-if value="{{ hasAny }}"><div class="wx-bilah">%s<div class="wx-chips" role="group" aria-label="Saring">%s</div></div></sc-if>' % (cari, chips)
    ikon = re.search(r'<svg.*?</svg>', HP.ambil(r'<div class="hf-detail"[^>]*tabindex="0"'), re.S).group(0)
    terhapus = HP.ambil(r'<button type="button" onClick="\{\{ openDel \}\}"')
    tabel = ('<sc-if value="{{ adaBaris }}"><section class="hf-card wx-tabel" aria-label="Daftar transaksi"><div class="wx-th kr"><span></span><span>Transaksi</span><span>Anggota · lokasi</span><span class="wx-r">Jumlah</span><span class="wx-r">Nilai saat itu</span><span></span></div>'
             '<sc-for list="{{ days }}" as="d"><section aria-label="{{ d.d }}"><div class="wx-hari">{{ d.d }}</div><sc-for list="{{ d.rows }}" as="r"><button type="button" class="wx-brs wx-tr kr" aria-current="{{ r.kini }}" onClick="{{ r.open }}"><span class="wx-ik" style="background: {{ r.ibg }}; color: {{ r.ifg }};">' + ikon + '</span>'
             '<span class="wx-brs-n">{{ r.j }} · {{ r.a }}</span><span class="wx-sel">{{ r.o }}<sc-if value="{{ r.imp }}"> <span class="hf-badge">import</span></sc-if></span><span class="wx-ang" style="font-weight: 600;">{{ r.q }}</span><span class="wx-ang">{{ r.vw }}</span>' + svg(IKON['kanan'], 16, ' style="color: var(--ink-muted);"') + '</button></sc-for></section></sc-for></section></sc-if>')
    kosong = ganti(HP.ambil(r'<section class="hf-card"[^>]*aria-label="Belum ada transaksi"'), 'hf-btn-primary hf-btn-block', 'hf-btn-primary')
    kosong = re.sub(r'class="hf-card" style="[^"]*"', 'class="hf-card wx-kosong"', kosong, count=1)
    nihil = HP.ambil(r'<sc-if value="\{\{ noMatch \}\}"')
    daftar = kepala('Riwayat', '', None, bilah) + '\n<sc-if value="{{ hasDel }}">%s</sc-if>\n%s\n%s\n<sc-if value="{{ kosong }}">%s</sc-if>\n<sc-if value="{{ adaBaris }}"><p class="caption" style="margin: 0; color: var(--ink-muted); text-align: center;">Pilih transaksi untuk ubah atau hapus.</p></sc-if>' % (terhapus, tabel, nihil, kosong)
    # daftar terhapus
    kembali = re.sub(r' style="[^"]*"', ' class="wx-back wx-back-b"', HP.ambil(r'<button type="button" onClick="\{\{ backList \}\}"'), count=1)
    hapus = ('<div class="wx-stick">%s<header class="wx-head"><h1 class="title wx-h1">Terhapus</h1></header><p class="wx-sub">Tidak dihitung dalam total. Pulihkan untuk mengembalikan.</p></div>%s'
             '<sc-if value="{{ hasDelRows }}"><section class="hf-card wx-tabel" aria-label="Transaksi terhapus"><div class="wx-th kh"><span></span><span>Transaksi</span><span>Anggota · lokasi</span><span class="wx-r">Jumlah</span><span class="wx-r">Nilai saat itu</span><span></span></div>'
             '<sc-for list="{{ delRows }}" as="r"><div class="wx-brs kh" style="cursor: default;"><span class="wx-ik" style="background: {{ r.ibg }}; color: {{ r.ifg }};">%s</span><span class="wx-2"><span class="wx-brs-n">{{ r.j }} · {{ r.a }}</span><small>{{ r.tg }}</small></span><span class="wx-sel">{{ r.o }}</span><span class="wx-ang" style="font-weight: 600;">{{ r.q }}</span><span class="wx-ang">{{ r.vw }}</span><button class="hf-btn hf-btn-sm hf-btn-ghost" type="button" onClick="{{ r.restore }}" style="justify-self: end;">Pulihkan</button></div></sc-for></section></sc-if>'
             % (kembali, HP.ambil(r'<sc-if value="\{\{ delEmpty \}\}"'), ikon))
    badan = '<sc-if value="{{ listView }}">\n%s\n</sc-if>\n<sc-if value="{{ delView }}">\n%s\n</sc-if>' % (daftar, hapus)
    # rincian = laci di kanan
    lay = HP.setelah_nav()
    a, b, sh = elemen(lay, r'<section class="hf-sheet"[^>]*aria-label="Detail transaksi"')
    isi = dalam(sh)
    isi = re.sub(r'<span class="hf-sheet-handle"></span>', '', isi)
    a1, b1, kop = elemen(isi, r'<div style="display: grid; grid-template-columns: ')
    a2, b2, tbl = elemen(isi[b1:], r'<div style="display: flex; flex-direction: column;')
    kop = re.sub(r'(<span class="amount" style=")', r'\1grid-column: 2; justify-self: start; ', kop).replace('grid-template-columns: 40px minmax(0, 1fr) auto', 'grid-template-columns: 40px minmax(0, 1fr)')
    laci = ('<section class="wx-laci hf-sheet hf-sheet-flush" role="dialog" aria-label="Detail transaksi">%s<div class="wx-db"><div style="padding-right: 48px;">%s</div>%s</div>'
            '<div class="wx-df"><a class="hf-btn hf-btn-primary hf-btn-block" href="04-Catat-2l-Ubah.dc.html">Ubah</a><button class="hf-btn hf-btn-block hf-btn-danger" type="button" onClick="{{ doDelete }}">Hapus</button></div></section>' % (tombol_tutup('closeAll'), kop, tbl))
    lay = bening(lay[:a] + laci + lay[b:], 'closeAll')
    js = ganti(HP.js, 'v, hasV: !!v', "v, vw: v.split(' · ')[0], hasV: !!v")
    js = ganti(js, 'const o = Object.assign({}, r);', 'const o = Object.assign({ kini: String(r.id === sheetId) }, r);')
    js = ganti(js, 'const base = {', 'const base = { adaBaris: !kosong && days.length > 0,')
    for berkas, judul, mulai in (('Riwayat', 'a · Riwayat · Utama', 'default'), ('Riwayat-Filter', 'b · Riwayat · Saringan terbuka', 'filter'), ('Riwayat-Detail', 'c · Riwayat · Rincian transaksi', 'detail'), ('Riwayat-Terhapus', 'd · Riwayat · Daftar terhapus', 'daftar-terhapus')):
        tulis(berkas, uk, '06.' + judul, HP.css, badan, lay, js, mulai, 'riwayat')
