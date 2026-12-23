from inti import *

HP = Hp('Main')


def _kartu_zakat():
    return ('<sc-if value="{{ hasData }}"><section class="hf-card d5 t6" aria-label="Zakat mal"><div class="wx-kepala"><span class="heading">Zakat mal</span><a class="wx-lihat" href="@@-Zakat.dc.html">Buka%s</a></div>'
            '<div class="wx-zk"><div class="wx-zk-h"><span>Perak · Azlan</span><span>612 / 595 g</span></div><div class="hf-track" role="img" aria-label="612 g dari nishob 595 g"><span style="width: 100%%; background: var(--gold-fill);"></span></div><span class="caption" style="color: var(--ink-muted);">{{ wzHaul }}</span></div>'
            '<div class="wx-zk"><div class="wx-zk-h"><span>Emas · Azlan</span><span>38,3 / 85 g</span></div><div class="hf-track" role="img" aria-label="38,3 g dari nishob 85 g"><span style="width: 45%%; background: var(--gold-fill);"></span></div><span class="caption" style="color: var(--ink-muted);">Kurang 46,7 g lagi</span></div></section></sc-if>') % svg(IKON['kanan'], 16)


def _kartu_transaksi():
    return ('<sc-if value="{{ hasData }}"><section class="hf-card d7 t12" aria-label="Transaksi terakhir" style="gap: 4px;"><div class="wx-kepala"><span class="heading">Transaksi terakhir</span><a class="wx-lihat" href="@@-Riwayat.dc.html">Lihat semua%s</a></div><div>'
            '<sc-for list="{{ wTrx }}" as="r"><a class="wx-trx wx-tr" href="@@-Riwayat-Detail.dc.html"><span style="background: {{ r.bg }}; color: {{ r.fg }};"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" width="18" height="18"><sc-for list="{{ r.ic }}" as="p"><path d="{{ p.d }}"></path></sc-for></svg></span>'
            '<span class="hf-detail-main" style="gap: 0;"><span class="hf-detail-name">{{ r.n }}</span><span class="hf-detail-meta">{{ r.o }}</span></span><span class="hf-detail-figs" style="gap: 0;"><span class="hf-detail-amount">{{ r.q }}</span><span class="hf-share">{{ r.v }}</span></span></a></sc-for></div></section></sc-if>') % svg(IKON['kanan'], 16)


JS_TAMBAH = """wzHaul: zk === 'due' ? 'Haul selesai hari ini, 9 Nov 2026' : zk === 'late' ? 'Haul selesai 30 Okt 2026' : zk === 'soon' ? 'Haul hari 342 dari 354 · selesai 22 Nov 2026' : 'Haul hari 76 dari 354 · selesai ± 9 Agu 2027',
      wTrx: [['Pelunasan diterima · USDT', 'Azlan · Binance · dari Mas Dedi · 6 Nov', '+50', 'Rp 0,82 jt', ['M20 6 9 17l-5-5'], 'brand'], ['Beli · PAXG', 'Azlan · Binance · 4 Nov', '+0,0225', 'Rp 1,56 jt', ['M5 12h14', 'M12 5v14'], 'brand'], ['Pindah anggota · PAXG', 'Azlan → Al Ghafiqi · Binance · 3 Nov', '0,0225', 'Rp 1,63 jt', ['M8 3 4 7l4 4', 'M4 7h16', 'm16 21 4-4-4-4', 'M20 17H4'], ''], ['Cicilan diterima · Emas fisik', 'Azlan · Brankas · dari Pak Rahman · 3 Nov', '+1 g', 'Rp 2,38 jt', ['M17 7 7 17', 'M17 17H7V7'], 'brand']].map(([n, o, q, v, ic, k]) => ({ n, o, q, v, ic: ic.map(d => ({ d })), bg: k ? 'var(--' + k + '-soft)' : 'var(--surface-sunken)', fg: k ? 'var(--' + k + ')' : 'var(--ink-muted)' })),
      showZk: mulai"""


def buat(uk):
    t = HP.t
    lonceng = HP.ambil(r'<button type="button" class="hf-iconbtn"')
    hero = HP.ambil(r'<section class="hf-total hf-hero br-hero"')
    zk = HP.ambil(r'<section role="status" aria-label="\{\{ zLabel \}\}"')
    ikon_zk = re.search(r'<svg.*?</svg>', zk, re.S).group(0)
    spanduk = ('<sc-if value="{{ showZk }}"><section role="status" aria-label="{{ zLabel }}" class="wx-spanduk" style="background: {{ zBg }}; border-color: {{ zBd }};"><span style="background: {{ zTile }};">%s</span>'
               '<span class="wx-spanduk-t">{{ zTitle }}</span><span class="caption" style="color: var(--ink-muted);">{{ zDesc }}</span><a href="{{ zHref }}" class="{{ zBtnCls }}">{{ zCta }}</a></section></sc-if>') % ikon_zk
    bagi = ganti(HP.ambil(r'<section class="hf-card br-bagi"'), 'class="hf-card br-bagi"', 'class="hf-card br-bagi d7 t12"')
    harga = ganti(HP.ambil(r'<section class="hf-card" aria-label="Harga terkini"'), 'class="hf-card"', 'class="hf-card d5 t6"')
    kosong = ganti(ganti(HP.ambil(r'<section class="hf-card"[^>]*aria-label="Belum ada aset"'), 'padding: 24px 16px;', 'padding: 48px 24px;'), 'hf-btn-primary hf-btn-block', 'hf-btn-primary')
    urut = (bagi, harga, _kartu_transaksi(), _kartu_zakat()) if uk == 'd' else (bagi, harga, _kartu_zakat(), _kartu_transaksi())
    b, h, tr, z = bagi, harga, _kartu_transaksi(), _kartu_zakat()
    blok = ['<sc-if value="{{ hasData }}">%s</sc-if>' % b, '<sc-if value="{{ hasData }}">%s</sc-if>' % h] + ([tr, z] if uk == 'd' else [z, tr])
    badan = kepala('Beranda', lonceng) + '\n<div class="wx-g wx-rata">\n%s\n%s\n%s\n<sc-if value="{{ empty }}">%s</sc-if>\n</div>' % (hero, spanduk, '\n'.join(blok), kosong)
    layang = HP.setelah_nav()
    layang = layang.replace('<div class="hf-scrim" onClick="{{ closeMenu }}">', '<div class="hf-scrim wx-scrim-bening" onClick="{{ closeMenu }}">')
    layang = layang.replace('<div class="hf-scrim" onClick="{{ closePer }}">', '<div class="hf-scrim wx-scrim-bening" onClick="{{ closePer }}">')
    layang = ganti(layang, 'class="hf-sheet" role="dialog" aria-label="Perlu perhatian" style="gap: 4px; padding-left: 8px; padding-right: 8px;"', 'class="wx-pop hf-sheet" role="dialog" aria-label="Perlu perhatian" style="gap: 4px;"')
    layang = re.sub(r'<span[^>]*class="hf-sheet-handle"[^>]*></span>', '', layang)
    js = ganti(HP.js, 'showZk: mulai', JS_TAMBAH)
    js = js.replace("c.includes('Ketuk')", "c.includes('Ketuk')")
    for berkas, judul, mulai in (('Beranda', 'a · Beranda · Utama', 'default'), ('Beranda-Aset', 'b · Beranda · Per jenis aset', 'aset'), ('Beranda-Kosong', 'c · Beranda · Kosong', 'kosong'),
                                 ('Beranda-Zakat', 'd · Beranda · Zakat hari H', 'zakat-hari-h'), ('Beranda-Perhatian', 'e · Beranda · Lonceng terbuka', 'perhatian'), ('Beranda-Toast', 'f · Beranda · Transaksi tersimpan', 'tersimpan')):
        tulis(berkas, uk, '02.' + judul, HP.css, badan, layang, js, mulai, 'beranda', kosong=mulai == 'kosong')
