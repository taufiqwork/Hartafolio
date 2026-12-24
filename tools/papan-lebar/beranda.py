from inti import *
from inti import _p

HP = Hp('Main')


TIMBANG = _p('m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z', 'm2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z', 'M7 21h10', 'M12 3v18', 'M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2')


def _kartu_zakat():
    """Tiap logam: cincin emas menuju nishob, lalu 12 ruas haul. Tanpa emas dan perak: kartu kosong dengan teks dari Zakat mal HP."""
    return ('<sc-if value="{{ hasData }}"><section class="hf-card wx-zk d5 t5" aria-label="Zakat mal"><div class="wx-kepala"><span class="heading">Zakat mal</span><a class="wx-lihat" href="@@-Zakat.dc.html">Buka%s</a></div>'
            '<sc-if value="{{ wZkAda }}"><sc-for list="{{ wZk }}" as="z"><a class="wx-zkt" href="@@-Zakat.dc.html" style="--i: {{ z.i }};">'
            '<span class="wx-ring" role="img" aria-label="{{ z.label }}"><svg viewBox="0 0 40 40" aria-hidden="true"><circle class="wx-ring-rel" cx="20" cy="20" r="15.915"></circle><circle class="wx-ring-isi" cx="20" cy="20" r="15.915" stroke-dasharray="{{ z.da }}"></circle></svg><span>{{ z.p }}</span></span>'
            '<span class="wx-zkt-t"><span class="wx-zkt-n">{{ z.n }}</span><span class="wx-zkt-g">{{ z.g }} <small>dari nishob {{ z.nis }}</small></span>'
            '<sc-if value="{{ z.haul }}"><span class="wx-haul" aria-hidden="true"><sc-for list="{{ z.ruas }}" as="r"><i><b style="width: {{ r.w }};"></b></i></sc-for></span></sc-if><span class="caption">{{ z.k }}</span></span></a></sc-for></sc-if>'
            '<sc-if value="{{ wZkKosong }}"><div class="wx-nol"><span class="wx-nol-ring">%s</span><span class="heading">Belum ada emas atau perak</span><span class="wx-muted">Zakat dihitung dari emas dan perak. Catat saldo awalnya dulu.</span><a class="hf-btn" href="@@-Catat.dc.html">Catat saldo awal</a></div></sc-if></section></sc-if>') % (svg(IKON['kanan'], 16), svg(TIMBANG, 28))


def _kartu_transaksi():
    return ('<sc-if value="{{ hasData }}"><section class="hf-card d12 t12 wx-terakhir" aria-label="Transaksi terakhir"><div class="wx-kepala"><span class="heading">Transaksi terakhir</span><a class="wx-lihat" href="@@-Riwayat.dc.html">Lihat semua%s</a></div><div>'
            '<sc-for list="{{ wTrx }}" as="r"><a class="wx-trx wx-tr" href="@@-Riwayat-Detail.dc.html"><span class="wx-ik" style="background: {{ r.bg }}; color: {{ r.fg }};"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" width="18" height="18"><sc-for list="{{ r.ic }}" as="p"><path d="{{ p.d }}"></path></sc-for></svg></span>'
            '<span class="wx-brs-n">{{ r.n }}</span><span class="wx-sel">{{ r.o }}</span><span class="wx-sel">{{ r.t }}</span><span class="wx-num {{ r.arah }}">{{ r.q }}</span><span class="wx-ang wx-nil">{{ r.v }}<small>{{ r.us }}</small></span></a></sc-for></div></section></sc-if>') % svg(IKON['kanan'], 16)


JS_TAMBAH = """wZkAda: !tl, wZkKosong: tl,
      wZk: (() => { const h = zk === 'due' || zk === 'late' ? 354 : zk === 'soon' ? 342 : 76;
        const k = zk === 'due' ? 'Haul selesai hari ini, 9 Nov 2026' : zk === 'late' ? 'Haul selesai 30 Okt 2026' : zk === 'soon' ? 'Haul hari 342 dari 354 · selesai 22 Nov 2026' : 'Haul hari 76 dari 354 · selesai ± 9 Agu 2027';
        return [{ i: 0, n: 'Perak · Azlan', g: '612 g', nis: '595 g', p: '100%', da: '100 0', label: '612 g dari nishob 595 g', haul: true, ruas: Array.from({ length: 12 }, (_, i) => ({ w: Math.max(0, Math.min(100, (h / 354 * 12 - i) * 100)).toFixed(0) + '%' })), k },
          { i: 1, n: 'Emas · Azlan', g: '38,3 g', nis: '85 g', p: '45%', da: '45 55', label: '38,3 g dari nishob 85 g', haul: false, ruas: [], k: 'Kurang 46,7 g lagi' }]; })(),
      wTrx: (tl ? [['Pelunasan diterima · USDT', 'Azlan · Binance · dari Mas Dedi', '6 Nov', '+50', 'Rp 0,82 jt', 'terima'], ['Pindah lokasi · BTC', 'Azlan · Binance → Bybit', '2 Nov', '0,002', 'Rp 2,69 jt', 'pindah'], ['Jual · BBCA', 'Al Ghafiqi · Pluang', '28 Okt', '−1 lot', 'Rp 0,98 jt', 'kurang'], ['Saldo awal · BTC', 'Yumna · Bybit', '20 Mei', '+0,0013', 'Rp 1,75 jt', 'awal']]
        : [['Pelunasan diterima · USDT', 'Azlan · Binance · dari Mas Dedi', '6 Nov', '+50', 'Rp 0,82 jt', 'terima'], ['Beli · PAXG', 'Azlan · Binance', '4 Nov', '+0,0225', 'Rp 1,56 jt', 'tambah'], ['Pindah anggota · PAXG', 'Azlan → Al Ghafiqi · Binance', '3 Nov', '0,0225', 'Rp 1,63 jt', 'pindah'], ['Cicilan diterima · Emas fisik', 'Azlan · Brankas · dari Pak Rahman', '3 Nov', '+1 g', 'Rp 2,38 jt', 'cicil']]).map(([n, o, t, q, v, j]) => ({ n, o, t, q, v, us: { 'Rp 0,82 jt': '$ 50,00', 'Rp 2,69 jt': '$ 164', 'Rp 0,98 jt': '$ 59,68', 'Rp 1,75 jt': '$ 107', 'Rp 1,56 jt': '$ 94,96', 'Rp 1,63 jt': '$ 99,56', 'Rp 2,38 jt': '$ 145' }[v],
          ic: { terima: ['M20 6 9 17l-5-5'], tambah: ['M5 12h14', 'M12 5v14'], pindah: ['M8 3 4 7l4 4', 'M4 7h16', 'm16 21 4-4-4-4', 'M20 17H4'], cicil: ['M17 7 7 17', 'M17 17H7V7'], kurang: ['M5 12h14'], awal: ['M12 5v10', 'm8 11 4 4 4-4', 'M5 20h14'] }[j].map(d => ({ d })), arah: q[0] === '+' ? 'is-tambah' : q[0] === '−' ? 'is-kurang' : '',
          bg: j === 'pindah' ? 'var(--surface-sunken)' : j === 'kurang' ? 'var(--loss-soft)' : j === 'awal' ? 'var(--gold-soft)' : 'var(--brand-soft)', fg: j === 'pindah' ? 'var(--ink-muted)' : j === 'kurang' ? 'var(--loss)' : j === 'awal' ? 'var(--gold)' : 'var(--brand)' })),
      showZk: mulai"""
# Keluarga tanpa emas dan perak (board g): data yang sama, dua kolom logam dikosongkan; total ikut turun.
TANPA_LOGAM = [("const AR = [", "const tl = mulai === 'tanpa-logam'; if (tl) MX = MX.map(r => [0, r[1], 0, r[3], r[4]]);\n    const AR = ["),
               ("const sum = a =>", "if (tl) for (let i = AR.length - 1; i >= 0; i--) if (AR[i][1] === 'Emas' || AR[i][1] === 'Perak') AR.splice(i, 1);\n    const sum = a =>"),
               ("const T = mulai === 'turun'", "const T = tl ? [[60.1, 61.9, 61.4, 63.2, 65.5, 67.9], ['Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov']] : mulai === 'turun'"),
               ("i === null ? 174.2 : totFor(i)", "i === null ? (tl ? 67.9 : 174.2) : totFor(i)"), ("'Rp 0' : 'Rp 174,2 jt'", "'Rp 0' : tl ? 'Rp 67,9 jt' : 'Rp 174,2 jt'"),
               ("? 0 : 174, totalDec", "? 0 : tl ? 67 : 174, totalDec"), ("? '' : ',2 jt'", "? '' : tl ? ',9 jt' : ',2 jt'"),
               ("'info', 'is-info')]);", "'info', 'is-info')]).filter(x => !(tl && x.t.startsWith('Perak')));")]


def buat(uk):
    t = HP.t
    lonceng = HP.ambil(r'<button type="button" class="hf-iconbtn"')
    hero = ganti(HP.ambil(r'<section class="hf-total hf-hero br-hero"'), 'class="hf-total hf-hero br-hero"', 'class="hf-total hf-hero br-hero d7 t7"')
    hero = ganti(ganti(hero, '$ 10.609 ·', '$ {{ wUsd }} ·'), 'Termasuk piutang Rp 19,3 jt<svg', 'Termasuk piutang {{ wPiu }}<svg')
    hero = ganti(hero, 'Termasuk piutang Rp 19,3 juta, buka Piutang', 'Termasuk piutang {{ wPiu }}, buka Piutang')
    zk = HP.ambil(r'<section role="status" aria-label="\{\{ zLabel \}\}"')
    ikon_zk = re.search(r'<svg.*?</svg>', zk, re.S).group(0)
    spanduk = ('<sc-if value="{{ showZk }}"><section role="status" aria-label="{{ zLabel }}" class="wx-spanduk" style="background: {{ zBg }}; border-color: {{ zBd }};"><span style="background: {{ zTile }};">%s</span>'
               '<span class="wx-spanduk-t">{{ zTitle }}</span><span class="caption" style="color: var(--ink-muted);">{{ zDesc }}</span><a href="{{ zHref }}" class="{{ zBtnCls }}">{{ zCta }}</a></section></sc-if>') % ikon_zk
    bagi = ganti(HP.ambil(r'<section class="hf-card br-bagi"'), 'class="hf-card br-bagi"', 'class="hf-card br-bagi d7 t7"')
    harga = ganti(HP.ambil(r'<section class="hf-card" aria-label="Harga terkini"'), 'class="hf-card"', 'class="hf-card wx-hg d5 t5"')
    kosong = ganti(ganti(HP.ambil(r'<section class="hf-card"[^>]*aria-label="Belum ada aset"'), 'padding: 24px 16px;', 'padding: 40px 24px;'), 'hf-btn-primary hf-btn-block', 'hf-btn-primary')
    kosong = ganti(kosong, 'class="hf-card"', 'class="hf-card d7 t7"')
    ada = '<sc-if value="{{ hasData }}">%s</sc-if>'
    badan = kepala('Beranda', lonceng) + '\n<div class="wx-g wx-rata">\n%s\n%s\n%s\n%s\n%s\n%s\n<sc-if value="{{ empty }}">%s</sc-if>\n</div>' % (
        spanduk, hero, ada % harga, ada % bagi, _kartu_zakat(), _kartu_transaksi(), kosong)
    layang = HP.setelah_nav()
    layang = layang.replace('<div class="hf-scrim" onClick="{{ closeMenu }}">', '<div class="hf-scrim wx-scrim-bening" onClick="{{ closeMenu }}">')
    layang = layang.replace('<div class="hf-scrim" onClick="{{ closePer }}">', '<div class="hf-scrim wx-scrim-bening" onClick="{{ closePer }}">')
    layang = ganti(layang, 'class="hf-sheet" role="dialog" aria-label="Perlu perhatian" style="gap: 4px; padding-left: 8px; padding-right: 8px;"', 'class="wx-pop hf-sheet" role="dialog" aria-label="Perlu perhatian" style="gap: 4px;"')
    layang = re.sub(r'<span[^>]*class="hf-sheet-handle"[^>]*></span>', '', layang)
    js = ganti(HP.js, 'showZk: mulai', "wUsd: tl ? '4.135' : '10.609', wPiu: tl ? 'Rp 3,3 jt' : 'Rp 19,3 jt', " + JS_TAMBAH)
    for x, y in TANPA_LOGAM:
        js = ganti(js, x, y)
    for berkas, judul, mulai in (('Beranda', 'a · Beranda · Utama', 'default'), ('Beranda-Aset', 'b · Beranda · Per jenis aset', 'aset'), ('Beranda-Kosong', 'c · Beranda · Kosong', 'kosong'),
                                 ('Beranda-Zakat', 'd · Beranda · Zakat hari H', 'zakat-hari-h'), ('Beranda-Perhatian', 'e · Beranda · Lonceng terbuka', 'perhatian'), ('Beranda-Toast', 'f · Beranda · Transaksi tersimpan', 'tersimpan'),
                                 ('Beranda-Tanpa-Logam', 'g · Beranda · Belum ada emas atau perak', 'tanpa-logam')):
        tulis(berkas, uk, '02.' + judul, HP.css, badan, layang, js, mulai, 'beranda', kosong={'kosong': True, 'tanpa-logam': 'zakat'}.get(mulai, False))
