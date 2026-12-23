from inti import *

HP = Hp('Usulan-Harga-Aset-H-Tab-Aset')
WARNA = "['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)', 'var(--chart-more)', 'color-mix(in srgb, var(--chart-2) 45%, var(--surface-raised))']"


def buat(uk):
    chips = HP.ambil(r'<div style="display: flex; flex-wrap: wrap; gap: 8px;" role="group" aria-label="Anggota"')
    tombol = HP.ambil(r'<a class="hf-btn hf-btn-sm" href="Usulan-Harga-Aset-A-Utama')
    lokasi = HP.ambil(r'<div class="hf-select" style="position: relative; z-index: \{\{ zLok \}\}')
    catatan = HP.ambil(r'<a href="Usulan-Harga-Aset-A-Utama.dc.html" style="display: grid')
    catatan = re.sub(r' style="display: grid[^"]*"', ' class="wx-catatan"', catatan, count=1)
    ikon = re.search(r'<svg.*?</svg>', HP.ambil(r'<header style="display: grid; grid-template-columns: 40px'), re.S).group(0)
    saldo = HP.ambil(r'<button type="button" class="hf-card" aria-haspopup="dialog"')
    saldo = saldo.replace('padding: 12px 16px;', 'padding: 16px 24px;')
    kosong = ganti(HP.ambil(r'<section class="hf-card"[^>]*aria-label="Belum ada aset"'), 'hf-btn-primary hf-btn-block', 'hf-btn-primary').replace('style="padding: 24px 16px; gap: 12px; justify-items: center; text-align: center;"', '').replace('class="hf-card"', 'class="hf-card wx-kosong"')
    kaki = HP.ambil(r'<p style="margin: 0; text-align: center; font-size: 13px')
    ringkas = ('<sc-if value="{{ hasRows }}"><section class="hf-card" aria-label="Ringkasan aset" style="gap: 16px;"><div class="wx-2"><span class="hf-total-label">{{ count }} posisi</span><span class="amount-lg">{{ total }}</span><small style="font-size: 13px; line-height: 20px;">{{ totalU }}</small></div>'
               '<div class="wx-batang" role="img" aria-label="Pembagian menurut jenis aset"><sc-for list="{{ groups }}" as="g"><span style="flex: {{ g.fx }} 1 0; background: {{ g.wn }};"></span></sc-for></div>'
               '<div class="wx-ket"><sc-for list="{{ groups }}" as="g"><span><i style="background: {{ g.wn }};"></i>{{ g.k }} <b>{{ g.ps }}</b></span></sc-for></div></section></sc-if>')
    tabel = ('<sc-if value="{{ hasRows }}"><section class="hf-card wx-tabel" aria-label="Daftar aset"><div class="wx-th ka"><span>Aset · lokasi</span><span class="hanya-pc">Pemilik</span><span class="wx-r">Jumlah</span><span class="wx-r">Harga sekarang</span><span class="wx-r">Nilai</span><span></span></div>'
             '<sc-for list="{{ groups }}" as="g"><section aria-label="{{ g.k }}"><header class="wx-kel ka2" style="background: {{ g.tint }};"><span class="wx-kel-n"><span style="color: {{ g.ink }};">' + ikon + '</span><span>{{ g.k }} <small>· {{ g.n }} posisi · {{ g.share }}</small></span></span><span class="wx-2 wx-num">{{ g.v }}<small>{{ g.u }}</small></span><span></span></header>'
             '<sc-for list="{{ g.rows }}" as="r"><button type="button" class="wx-brs wx-tr ka" onClick="{{ r.on }}"><span class="wx-2"><span class="wx-brs-n">{{ r.a }} <small>· {{ r.l }}</small></span><small class="hanya-tb">{{ r.wp }}</small></span><span class="wx-sel hanya-pc">{{ r.wp }}</span><span class="wx-ang">{{ r.wq }}</span>'
             '<span class="wx-ang"><sc-if value="{{ r.perlu }}"><span class="hf-badge hf-badge-loss">Perlu diisi</span></sc-if><sc-if value="{{ r.ada }}">{{ r.wh }}<small>{{ r.ws }}</small></sc-if></span><span class="wx-2 wx-num">{{ r.wv }}<small>{{ r.u }}</small></span>' + svg(IKON['kanan'], 16, ' style="color: var(--ink-muted);"') + '</button></sc-for></section></sc-for></section></sc-if>')
    bilah = '<sc-if value="{{ hasRows }}"><div class="wx-bilah">%s%s</div></sc-if>' % (chips, lokasi)
    badan = kepala('Aset', '<sc-if value="{{ hasRows }}">%s</sc-if>' % tombol) + '\n' + '\n'.join([ringkas, '<sc-if value="{{ hasRows }}">%s</sc-if>' % catatan, bilah, tabel, '<sc-if value="{{ adaSaldo }}">%s</sc-if>' % saldo, '<sc-if value="{{ hasRows }}">%s</sc-if>' % kaki, '<sc-if value="{{ empty }}">%s</sc-if>' % kosong])
    layang = dialog(bening(HP.setelah_nav(), 'closeLok', 'dClose'), 520, laci=('Rincian {{ dT }}',))
    js = ganti(HP.js, 'perlu: r[5] === null, ada:', "wp: r[3], wq: r[4], wh: HG[r[0]][1], ws: HG[r[0]][2], wv: r[5] === null ? '—' : jt(r[5]), perlu: r[5] === null, ada:")
    js = ganti(js, "'% dari total'; });", "'% dari total'; });\n    groups.forEach((g, i) => { g.fx = Math.max(g.gv / all * 100, 1.2).toFixed(1); g.ps = g.share.replace(' dari total', ''); g.wn = " + WARNA + "[i]; });")
    js = ganti(js, 'pilihSaldo: !!st.saldo', "pilihSaldo: st.saldo === undefined ? mulai === 'pilih-saldo' : !!st.saldo")
    js = ganti(js, "zLok: dt || st.saldo ?", "zLok: dt || st.saldo || mulai === 'pilih-saldo' ?")
    for berkas, judul, mulai in (('Aset', 'a · Aset · Utama', 'default'), ('Aset-Rincian', 'b · Aset · Rincian', 'rincian'), ('Aset-Pilih-Saldo', 'c · Aset · Pilih aset untuk saldo awal', 'pilih-saldo'), ('Aset-Kosong', 'd · Aset · Kosong', 'kosong')):
        tulis(berkas, uk, '03.' + judul, HP.css, badan, layang, js, mulai, 'aset', kosong=mulai == 'kosong')
