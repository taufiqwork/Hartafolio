from inti import *
from isian import JS as ISIAN_JS, KEP, css, jadi_kertas, jadi_struk, tanya, tirai, total

HP = Hp('08-Zakat')
NIS = Hp('16-Nishob')
AWAS = '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"></path><path d="M12 9v4"></path><path d="M12 17h.01"></path>'


def _logam():
    """Satu kartu per logam: cincin menuju nishob, lalu 12 ruas haul. Bentuknya sama dengan kartu Zakat mal di Beranda."""
    return ('<sc-for list="{{ cards }}" as="c"><section class="hf-card wx-lgm" aria-label="{{ c.k }}"><div class="wx-lgm-k"><span class="heading">{{ c.k }}</span><span class="{{ c.statusCls }}">{{ c.status }}</span></div>'
            '<div class="wx-lgm-r" style="--i: {{ c.i }};"><span class="wx-ring" role="img" aria-label="{{ c.aria }}"><svg viewBox="0 0 40 40" aria-hidden="true"><circle class="wx-ring-rel" cx="20" cy="20" r="15.915"></circle><circle class="wx-ring-isi" cx="20" cy="20" r="15.915" stroke-dasharray="{{ c.da }}" style="opacity: {{ c.ada }};"></circle></svg><span>{{ c.w }}</span></span>'
            '<span class="wx-zkt-t"><span class="wx-lgm-g">{{ c.g }}</span><span class="wx-muted">dari nishob {{ c.n }}</span><span class="caption wx-muted">{{ c.parts }}</span></span></div>'
            '<sc-if value="{{ c.run }}"><div class="wx-lgm-h"><div class="wx-lgm-k"><b>Haul hari {{ c.day }}</b><span class="wx-muted">dari 354</span></div><span class="wx-haul" aria-hidden="true"><sc-for list="{{ c.ruas }}" as="r"><i><b style="width: {{ r.w }};"></b></i></sc-for></span><span class="caption wx-muted">{{ c.dates }}</span></div></sc-if>'
            '<sc-if value="{{ c.warn }}"><div class="wx-awas">' + svg(AWAS, 20) + '<span>{{ c.warnText }}</span></div></sc-if>'
            '<sc-if value="{{ c.hasHint }}"><p class="wx-lgm-p">{{ c.hint }}</p></sc-if></section></sc-for>')


def _nishob():
    """Setelan nishob ada di halaman ini, bukan halaman sendiri: hanya dua angka, dan akibatnya langsung terlihat di kartu logam."""
    return ('<sc-if value="{{ notKosong }}"><section class="hf-card wx-nis" aria-label="Nishob"><span class="heading">Nishob</span><span class="caption wx-muted">{{ nIntro }}</span>'
            '<div><sc-for list="{{ nBaris }}" as="n"><button type="button" class="hf-detail" onClick="{{ n.on }}"><span class="wx-2"><span class="wx-nis-n">{{ n.a }}</span><small>{{ n.sub }}</small><span class="hf-tot-usd">{{ n.eq }}</span></span><span class="{{ n.bcls }}">{{ n.b }}</span>' + svg(IKON['kanan'], 16, ' style="color: var(--ink-muted);"') + '</button></sc-for></div>'
            '<sc-if value="{{ nAda }}"><div class="wx-awas" role="status">' + svg('<circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path>', 20) + '<span>{{ nKabar }}</span></div></sc-if></section></sc-if>')


def _dialog_nishob():
    return ('<sc-if value="{{ nBuka }}">' + tirai() + '<section class="wx-dlg hf-sheet hf-sheet-flush" role="dialog" aria-label="{{ nJudul }}">' + tombol_tutup('nTutup') +
            '<div class="wx-db"><div class="wx-nis-k"><span class="heading">{{ nJudul }}</span><span class="wx-muted">{{ nDesc }}</span></div>'
            '<div class="wx-nis-i"><label class="label wx-muted" for="nisIn">{{ nLabel }}</label><input class="hf-input hf-input-num" id="nisIn" type="text" inputmode="decimal" value="{{ nIsi }}" onInput="{{ nKetik }}"><span class="caption wx-muted">{{ nHint }}</span></div>'
            '<div class="wx-nis-l"><sc-for list="{{ nLines }}" as="l"><span>{{ l.t }}</span></sc-for></div></div>'
            '<div class="wx-df"><button class="hf-btn hf-btn-primary hf-btn-block" type="button" onClick="{{ nSimpan }}">Simpan nishob</button><button class="hf-btn hf-btn-ghost hf-btn-block" type="button" onClick="{{ nStandar }}">Kembalikan ke standar</button></div></section></sc-if>'
            '<sc-if value="{{ nToastAda }}"><div class="hf-toast" role="status"><span>{{ nToast }}</span><button class="hf-toast-x" type="button" aria-label="Tutup pemberitahuan" onClick="{{ nToastTutup }}">' + svg(IKON['x'], 18) + '</button></div></sc-if>')


def _js():
    js = ganti(HP.js, 'class Component', NIS_JS + ISIAN_JS + 'class Component')
    js = ganti(js, "const MEM = ['Azlan',", "const N = NISHOB(this, mulai), NE = N.v.emas, NP = N.v.perak;\n    const MEM = ['Azlan',")
    js = ganti(js, "[['Emas', 38.3, 85,", "[['Emas', 38.3, NE,")
    for g in ('4.3', '4.2', '0.5'):
        js = ganti(js, "[['Emas', %s, 85," % g, "[['Emas', %s, NE," % g)
    js = ganti(js, "['Perak', perakAfter, 595,", "['Perak', perakAfter, NP,")
    js = ganti(js, "['Perak', 0, 595,", "['Perak', 0, NP,", 2)
    js = ganti(js, "['Perak', 4, 595,", "['Perak', 4, NP,")
    js = ganti(js, '.map(([k, g, n, parts, h]) => {', '.map(([k, g, n, parts, h0], i) => { const h = g < n ? undefined : h0, bagian = Math.min(100, Math.round(g / n * 100));')
    js = ganti(js, 'k, n: n + \' g\',', "i, ada: bagian ? 1 : 0, da: bagian + ' ' + (100 - bagian), ruas: h ? Array.from({ length: 12 }, (_, r) => ({ w: Math.max(0, Math.min(100, (h.day / 354 * 12 - r) * 100)).toFixed(0) + '%' })) : [], k, n: gf(n),")
    js = ganti(js, "aria: gf(g) + ' dari nishob ' + n + ' g',", "aria: gf(g) + ' dari nishob ' + gf(n),")
    js = ganti(js, 'payAmtTxt:', "bayarTot: cur === 'USD' ? dolar(payIdr) : rp(payIdr), payAmtTxt:")
    js = ganti(js, 'mainPb:', "...N.nilai, ...BUANG(this, ['bayar', 'pilih', 'rem'].includes(sheet) || N.nilai.nBuka, false, () => this.setState({ sheet: null, nis: null, nisIsi: undefined })), lapis: st.tanya ? 'tanya' : sheet === 'pilih' ? 'aset' : '', sheetTulis: ['bayar', 'pilih', 'rem'].includes(sheet), tKls: sheet === 'bayar' ? '' : ' is-kecil', mainPb:")
    js = ganti(js, "sheetBayar: sheet === 'bayar'", "sheetBayar: sheet === 'bayar' || sheet === 'pilih'")
    # dari aset di Hartafolio: masuk Riwayat, jadi struknya terbang ke sana; dari luar: hanya haul yang ditutup
    js = ganti(js, 'savePay: () => this.setState({ sheet: null, paid: true, toast: true })', "savePay: e => { const jadi = () => this.setState({ sheet: null, paid: true, toast: true }); src === 'aset' ? TERBANG(e, jadi) : jadi(); }")
    return js


# Teks dialog disalin dari board Nishob HP; pemeriksaan di bawah berhenti kalau teksnya berubah di sana.
TEKS = ['Batas wajib zakat mal. Standarnya 85 g emas dan 595 g perak, dihitung terpisah.', 'Ubah hanya bila lembaga zakat yang Anda ikuti memakai angka lain.', 'Haul yang sedang berjalan dihitung ulang dengan nishob baru.',
        'Bila saldo anggota turun di bawah nishob, hitungan haul diulang dari awal.', 'Simpan nishob', 'Kembalikan ke standar', 'Nishob perak diubah dari 595 g menjadi 600 g. Perak Azlan (612 g) masih di atas nishob; haul dihitung ulang dengan angka baru.']
NIS_JS = """// Setelan nishob di halaman Zakat mal: dua angka, dialog ubah, dan kabar sesudah disimpan
const NISHOB = (self, mulai) => {
  const st = self.state || {}, BAKU = { emas: 85, perak: 595 }, HG = { emas: 2380000, perak: 46600 }, diubah = mulai === 'nishob-diubah';
  const v = Object.assign({}, BAKU, st.nv || (diubah ? { perak: 600 } : {})), buka = st.nis === undefined ? (mulai === 'nishob-emas' ? 'emas' : null) : st.nis;
  const tx = n => String(n).replace('.', ','), isi = st.nisIsi === undefined ? (buka ? tx(v[buka]) : '') : st.nisIsi, angka = parseFloat(String(isi).replace(/[.]/g, '').replace(',', '.'));
  const toast = st.nisToast === undefined ? (diubah ? 'Nishob perak disimpan' : '') : st.nisToast, P = v.perak, E = v.emas;
  const kabar = P !== 595 ? 'Nishob perak diubah dari 595 g menjadi ' + tx(P) + ' g. Perak Azlan (612 g) ' + (P <= 612 ? 'masih di atas nishob; haul dihitung ulang dengan angka baru.' : 'di bawah nishob; hitungan haul diulang dari awal.') : E !== 85 ? 'Nishob emas diubah dari 85 g menjadi ' + tx(E) + ' g. Haul dihitung ulang dengan angka baru.' : '';
  const simpan = (n, pesan) => () => self.setState({ nv: Object.assign({}, v, { [buka]: n }), nis: null, nisIsi: undefined, nisToast: pesan });
  return { v, nilai: {
    nIntro: '%s', nAda: !!kabar, nKabar: kabar,
    nBaris: ['emas', 'perak'].map(k => ({ a: 'Nishob ' + k, sub: 'Standar ' + BAKU[k] + ' g' + (v[k] !== BAKU[k] ? ' · diubah' : ''), eq: 'Setara Rp ' + (v[k] * HG[k] / 1e6).toFixed(1).replace('.', ',') + ' jt · $ ' + Math.round(v[k] * HG[k] / 16420).toString().replace(/\\B(?=(\\d{3})+(?!\\d))/g, '.'), b: tx(v[k]) + ' g', bcls: v[k] !== BAKU[k] ? 'hf-badge hf-badge-gold' : 'hf-detail-amount', on: () => self.setState({ nis: k, nisIsi: undefined, nisToast: '' }) })),
    nBuka: !!buka, nTutup: () => self.setState({ nis: null, nisIsi: undefined }), nJudul: 'Nishob ' + (buka || ''), nDesc: '%s', nLabel: 'Nishob ' + (buka || '') + ' (gram)', nHint: 'Standar: ' + (BAKU[buka] || '') + ' g', nIsi: isi, nKetik: e => self.setState({ nisIsi: e.target.value }),
    nLines: ['%s', '%s'].map(t => ({ t })),
    nSimpan: simpan(angka > 0 ? angka : v[buka], 'Nishob ' + buka + ' disimpan'), nStandar: simpan(BAKU[buka], 'Nishob ' + buka + ' kembali ' + BAKU[buka] + ' g'),
    nToastAda: !!toast, nToast: toast, nToastTutup: () => self.setState({ nisToast: '' })
  } };
};
""" % tuple(TEKS[:4])


def rakit(uk):
    t = HP.t
    for x in TEKS:
        if x not in NIS.js:
            raise SystemExit('teks Nishob di HP berubah: ' + x)
    pil = HP.ambil(r'<div style="display: flex; flex-wrap: wrap; gap: 8px;"[^>]*aria-label="Anggota"')
    apa = re.sub(r' style="[^"]*"', '', HP.ambil(r'<button class="hf-btn hf-btn-ghost"[^>]*onClick="\{\{ openInfo \}\}"'), count=1)
    kartu = lambda label: re.search(r'<sc-if value="\{\{ notKosong \}\}"[^>]*>\s*(<(section|a)[^>]*aria-label="' + label + r'".*?</\2>)\s*</sc-if>', t, re.S).group(0)
    kini = ganti(kartu('Zakat saat ini'), 'hf-btn-primary hf-btn-block', 'hf-btn-primary').replace('style="margin-top: 4px;"', 'style="margin-top: 4px; justify-self: start;"')
    kini = ganti(kini, '<span style="font-size: 24px; line-height: 32px; font-weight: 700; font-variant-numeric: tabular-nums;">', '<span class="wx-bln-q">')
    kosong = ganti(HP.ambil(r'<section class="hf-card"[^>]*aria-label="Belum ada emas atau perak"'), 'hf-btn-primary hf-btn-block', 'hf-btn-primary')
    kosong = re.sub(r'class="hf-card" style="[^"]*"', 'class="hf-card wx-kosong"', kosong, count=1)
    haul = ('<sc-if value="{{ notKosong }}"><section class="hf-card wx-tabel" aria-label="Riwayat haul"><div class="wx-kartu-judul"><span class="heading">Riwayat haul</span><span class="caption" style="color: var(--ink-muted);">Setiap haul yang berjalan atau selesai, beserta zakat yang sudah dibayar.</span></div>'
            '<div class="wx-th kz"><span>Haul</span><span>Waktu</span><span class="wx-r">Nilai</span><span class="wx-r">Status</span></div>'
            '<sc-for list="{{ histGroups }}" as="g"><section aria-label="{{ g.t }}"><header class="wx-kel"><span class="wx-kel-n"><span class="wx-kel-t">{{ g.t }}</span></span></header><sc-for list="{{ g.rows }}" as="r"><div class="wx-brs kz" style="cursor: default;"><span class="wx-milik"><span class="wx-ik" style="background: var(--gold-soft); color: var(--gold);">' + svg('<path d="M12 6v6l4 2"></path><circle cx="12" cy="12" r="10"></circle>', 18) + '</span><span class="wx-brs-n">{{ r.a }}</span></span><span class="wx-sel">{{ r.m }}</span><span class="wx-ang wx-nil" style="font-weight: 600;">{{ r.v }}<sc-if value="{{ r.u }}"><small>{{ r.u }}</small></sc-if></span><span class="{{ r.bcls }}" style="justify-self: end;">{{ r.b }}</span></div></sc-for>'
            '<sc-if value="{{ g.empty }}"><p class="wx-nihil" style="border-top: 1px solid var(--line);">{{ g.emptyText }}</p></sc-if></section></sc-for></section></sc-if>')
    badan = kepala('Zakat mal', apa, None, pil, 'Per anggota, dari emas dan perak saja (fisik maupun digital). Haul mulai otomatis saat nishob tercapai.')
    badan += ('\n<sc-if value="{{ kosong }}">%s</sc-if>\n<div class="wx-g">\n<div class="wx-kol d8 t7">\n%s\n<div class="wx-dua">%s</div>\n</div>\n<div class="wx-kol d4 t5">\n%s\n%s\n%s\n</div>\n%s\n</div>'
              % (kosong, kini, _logam(), kartu('Pengingat zakat'), _nishob(), kartu('Harga acuan'), haul))
    # Bayar zakat = struk; aset yang dikurangi = lapis kedua di sebelahnya; pengingat dan nishob = kertas jepit. Penjelasan tetap dialog.
    layang = dialog(HP.setelah_nav(), 560)
    layang = ganti(layang, '<div class="hf-scrim" onClick="{{ closeSheet }}"></div></sc-if>', '<sc-if value="{{ sheetInfo }}"><div class="hf-scrim" onClick="{{ closeSheet }}"></div></sc-if><sc-if value="{{ sheetTulis }}">%s</sc-if></sc-if>' % tirai())
    layang = jadi_struk(layang, 'Catat pembayaran zakat', kaki_kiri=total('Zakat dibayar', 'bayarTot'))
    layang = ganti(layang, 'aria-label="Dibayar dari" style="display: flex; flex-direction: column; gap: 8px;"', 'aria-label="Dibayar dari" class="wx-bt b-aset"')
    layang = ganti(layang, '<div class="wx-bt">' + KEP + '<label for="zjml"', '<div class="wx-bt"><div class="wx-bt-j" style="display: flex;"><label for="zjml"')
    layang = ganti(layang, '<button type="button" class="hf-select-btn" onClick="{{ openPick }}"', '<button type="button" class="hf-select-btn" onClick="{{ openPick }}"')
    layang = jadi_kertas(layang, 'Pilih aset yang dikurangi', 'donePick', kelas='wx-lapis')
    layang = jadi_kertas(layang, 'Pengingat zakat')
    return HP.css, badan, layang + '\n' + jadi_kertas(_dialog_nishob(), '{{ nJudul }}') + tanya('{{ tKls }}'), _js()


def buat(uk):
    css_, badan, layang, js = rakit(uk)
    for berkas, judul, mulai in (('Zakat', 'a · Zakat mal · Utama', 'default'), ('Zakat-Jatuh-Tempo', 'b · Zakat mal · Jatuh tempo', 'jatuh-tempo'), ('Zakat-Bayar', 'c · Zakat mal · Catat pembayaran', 'bayar'), ('Zakat-Pengingat', 'd · Zakat mal · Pengingat', 'pengingat'), ('Zakat-Bayar-USD', 'e · Zakat mal · Catat pembayaran, dalam USD', 'bayar-usd')):
        tulis(berkas, uk, '10.' + judul, css_, badan, layang, js, mulai, 'zakat', css_tambah=css('zakat', uk))
