"""Pembuat board PC (WD-*) dan tablet (WT-*) dari board HP.

Isi, teks, angka, dan logika tiap board diambil langsung dari board HP di reference/mockups/src;
yang ditulis di sini hanya bingkainya: menu samping, judul, kolom, dialog, dan panel.
Jalankan: python3 tools/papan-lebar/buat.py [nama board ...]
"""
import json
import os
import re
import sys

AKAR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(AKAR, 'reference/mockups/src/')
sys.path.insert(0, os.path.join(AKAR, 'tools'))
import gerak_papan   # noqa: E402  gerak bersama yang ditanam di tiap board
UKURAN = {'d': (1440, 900, 'wd'), 't': (1024, 768, 'wt')}


def css_lebar():
    s = open(os.path.join(AKAR, 'docs/design/lebar.css')).read()
    return s[s.index('/* ===== KOMPONEN BOARD LEBAR'):].strip()


# ---------- membaca board HP ----------
class Hp:
    def __init__(self, nama):
        s = open(SRC + nama + '.dc.html').read()
        self.nama = nama
        h = s[s.index('<helmet>'):s.index('</helmet>')]
        self.css = '\n'.join(re.findall(r'<style>(.*?)</style>', h, re.S))
        self.t = s[s.index('</helmet>') + 9:s.index('</x-dc>')].strip()
        i = s.index('<script type="text/x-dc"')
        self.js = re.sub(r'data-props="([^"]*)"', lambda m: "data-props='%s'" % m.group(1).replace('&quot;', '"'), gerak_papan.tanpa(s[i:s.rindex('</script>') + 9]), count=1)

    def ambil(self, pola, ke=0):
        return elemen(self.t, pola, ke)[2]

    def isi(self, pola, ke=0):
        return dalam(self.ambil(pola, ke))

    def setelah_nav(self):
        """Semua yang melayang di atas layar (scrim, sheet, toast): sesudah </nav> atau, tanpa menu, sesudah </main>/footer."""
        t = self.t
        i = t.rindex('</nav>') + 6 if '</nav>' in t else t.rindex('</main>') + 7
        akhir = t.rindex('</div>')
        return re.sub(r'(<sc-if value="[^"]*"[^>]*>)?<footer .*?</footer>(?(1)</sc-if>)', '', t[i:akhir], flags=re.S).strip()


def elemen(t, pola, ke=0):
    """Elemen seimbang (tag buka sampai tag tutupnya) yang tag bukanya cocok dengan pola."""
    m = list(re.finditer(pola, t))
    if len(m) <= ke:
        raise SystemExit('tidak ketemu: ' + pola)
    a = m[ke].start()
    if t[a] != '<':
        a = t.rindex('<', 0, a)
    tag = re.match(r'<([\w-]+)', t[a:]).group(1)
    dalamnya = 0
    for x in re.finditer(r'<(/?)' + tag + r'\b[^>]*?(/?)>', t[a:]):
        if x.group(2):
            continue
        dalamnya += -1 if x.group(1) else 1
        if dalamnya == 0:
            b = a + x.end()
            return a, b, t[a:b]
    raise SystemExit('tidak seimbang: ' + pola)


def dalam(e):
    return e[e.index('>') + 1:e.rindex('</')].strip()


def buang(t, pola, ke=0):
    a, b, _ = elemen(t, pola, ke)
    return t[:a] + t[b:]


def ganti(t, a, b, n=1):
    """Ganti teks yang wajib ada; n = jumlah yang diharapkan (None = berapa pun, minimal satu)."""
    c = t.count(a)
    if c == 0 or (n is not None and c != n):
        raise SystemExit('ganti: %d kali, diharapkan %s: %s' % (c, n, a[:120]))
    return t.replace(a, b)


# ---------- ikon ----------
def svg(isi, px=20, tambah=''):
    return ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" '
            'stroke-linejoin="round" aria-hidden="true" width="%d" height="%d"%s>%s</svg>' % (px, px, tambah, isi))


def _p(*d):
    return ''.join('<path d="%s"></path>' % x for x in d)


IKON = {
    'catat': _p('M16 4h2a2 2 0 0 1 2 2v2', 'M21.34 15.664a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z', 'M8 22H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2') + '<rect x="8" y="2" width="8" height="4" rx="1"></rect>',
    'beranda': '<path class="hf-ico-fill" d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><path class="hf-ico-cut" d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"></path>',
    'aset': ''.join('<rect class="hf-ico-fill" width="7" height="7" x="%d" y="%d" rx="1"></rect>' % p for p in ((3, 3), (14, 3), (14, 14), (3, 14))),
    'riwayat': '<path class="hf-ico-fill" d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"></path>' + ''.join('<path class="hf-ico-cut" d="%s"></path>' % d for d in ('M14 8H8', 'M16 12H8', 'M13 16H8')),
    'laporan': '<rect class="hf-ico-fill" width="18" height="18" x="3" y="3" rx="2"></rect>' + ''.join('<path class="hf-ico-cut" d="%s"></path>' % d for d in ('M8 17v-3', 'M12 17V9', 'M16 17v-6')),
    'zakat': '<circle class="hf-ico-fill" cx="8" cy="8" r="6"></circle>' + _p('M18.09 10.37A6 6 0 1 1 10.34 18', 'M7 6h1v4', 'm16.71 13.88.7.71-2.82 2.82'),
    'piutang': _p('M11 15h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 17', 'm7 21 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9', 'm2 16 6 6') + '<circle cx="16" cy="9" r="2.9"></circle><circle cx="6" cy="5" r="3"></circle>',
    'harga': _p('M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z') + '<circle cx="7.5" cy="7.5" r=".5" fill="currentColor"></circle>',
    'anggota': _p('M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'M16 3.128a4 4 0 0 1 0 7.744', 'M22 21v-2a4 4 0 0 0-3-3.87') + '<circle cx="9" cy="7" r="4"></circle>',
    'impor': _p('M12 3v12', 'm17 8-5-5-5 5', 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4'),
    'alat': '<path class="hf-ico-fill" d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path>',
    'x': _p('M18 6 6 18', 'm6 6 12 12'),
    'kanan': _p('m9 18 6-6-6-6'),
    'kiri': _p('m15 18-6-6 6-6'),
}
LOGO = '<svg viewBox="0 0 48 48" width="32" height="32" aria-hidden="true"><circle cx="24" cy="30" r="14" fill="var(--gold-fill)"></circle><circle cx="24" cy="30" r="9" fill="none" stroke="var(--gold-soft)" stroke-width="2.5"></circle><path d="M24 16V9" stroke="var(--brand)" stroke-width="3" stroke-linecap="round"></path><path d="M23.07 11.75 C22.76 4.56 28 2 34 2 C34 8 30.04 13 23.07 11.75 Z" fill="var(--brand)"></path><path d="M24.89 12.197 C25.511 6.488 21 5 16 5 C16 10 19.89 12.197 24.89 12.197 Z" fill="var(--brand)"></path></svg>'

# ---------- menu samping ----------
MENU = [('beranda', 'Beranda', 'Beranda'), ('aset', 'Aset', 'Aset'), ('riwayat', 'Riwayat', 'Riwayat'), ('laporan', 'Laporan', 'Laporan'),
        ('zakat', 'Zakat mal', 'Zakat'), ('piutang', 'Piutang', 'Piutang'), (None, 'Data', None), ('harga', 'Harga aset', 'Harga-Aset'),
        ('anggota', 'Anggota dan lokasi', 'Anggota'), ('impor', 'Import / Export', 'Import'), ('alat', 'Alat', 'Lainnya')]


def sisi(aktif, kosong=False):
    """kosong: True = tanpa angka peringatan; 'zakat' = hanya angka di Zakat mal yang hilang."""
    r = []
    for k, l, f in MENU:
        if k is None:
            r.append('<span class="wd-sec">%s</span>' % l)
            continue
        n = ''
        if not kosong and k == 'zakat':
            n = '<span class="hf-attn-count wd-n" aria-label="1 hal perlu perhatian">1</span>'
        if kosong is not True and k == 'harga':
            n = '<span class="hf-badge hf-badge-loss wd-n" aria-label="1 aset belum punya harga">1</span>'
        r.append('<a class="wd-nav-a" href="WD-%s.dc.html"%s>%s<span>%s</span>%s</a>' % (f, ' aria-current="page"' if k == aktif else '', svg(IKON[k]), l, n))
    return ('<aside class="wd-side" aria-label="Menu utama"><a class="wd-logo" href="WD-Beranda.dc.html">%s<span>Harta<b>folio</b></span></a>'
            '<a class="hf-btn hf-btn-primary hf-btn-block" href="WD-Catat.dc.html">%sCatat transaksi</a><nav class="wd-nav">\n%s\n</nav>'
            '<div class="wd-acct"><span class="wd-av">A</span><span class="wd-acct-t"><span>Azlan</span><span>Tersinkron 14.32</span></span></div></aside>'
            % (LOGO, svg(IKON['catat']), '\n'.join(r)))


def rel(aktif):
    induk = {'piutang': 'alat', 'harga': 'alat', 'anggota': 'alat', 'impor': 'alat'}
    aktif = induk.get(aktif, aktif)
    r = []
    for k, l, f in MENU:
        if k in ('beranda', 'aset', 'riwayat', 'laporan', 'zakat', 'alat'):
            r.append('<a class="wt-rail-a" href="WT-%s.dc.html"%s>%s<span>%s</span></a>' % (f, ' aria-current="page"' if k == aktif else '', svg(IKON[k], 24), 'Zakat' if k == 'zakat' else l))
    return ('<aside class="wt-rail" aria-label="Menu utama"><span class="wt-logo">%s</span><a class="wt-add" href="WT-Catat.dc.html" aria-label="Catat transaksi">%s<span>Catat</span></a>'
            '<nav class="wt-nav">\n%s\n</nav></aside>' % (LOGO, svg(IKON['catat'], 24), '\n'.join(r)))


# ---------- bagian layar ----------
def kepala(judul, aksi='', balik=None, bawah='', sub=''):
    """balik = (teks, nama layar) atau None."""
    b = ('<a class="wx-back" href="@@-%s.dc.html">%s%s</a>' % (balik[1], svg(IKON['kiri'], 16), balik[0])) if balik else ''
    return ('<div class="wx-stick">%s<header class="wx-head"><h1 class="title wx-h1">%s</h1>%s</header>%s%s</div>'
            % (b, judul, '<div class="wx-head-act">%s</div>' % aksi if aksi else '', '<p class="wx-sub">%s</p>' % sub if sub else '', bawah))


def bagian(kartu, judul, kelas=''):
    """Kartu dengan judul kecil di atasnya, sama dengan kelompok di Alat. Dipakai kartu samping supaya tepi atasnya sejajar dengan kartu di kiri."""
    return '<div class="wx-samp %s"><span class="label wx-muted">%s</span>%s</div>' % (kelas, judul, kartu)


def tombol_tutup(aksi, label='Tutup'):
    return '<button class="wx-x" type="button" aria-label="%s" onClick="{{ %s }}">%s</button>' % (label, aksi, svg(IKON['x']))


POLA_GULIR = re.compile(r'flex-wrap: nowrap; overflow-x: auto;( scrollbar-width: none;)?( overscroll-behavior[^;]*;)?')


def rapi(t):
    """Baris chip yang di HP digulir ke samping melipat di layar lebar, dan jarak aman iPhone dibuang."""
    t = POLA_GULIR.sub('flex-wrap: wrap;', t)
    t = re.sub(r' ?margin: 0 -16px;', '', t)
    t = re.sub(r'(<div(?: role="group"[^>]*)? style="display: flex; gap: 8px; flex-wrap: wrap;[^"]*?)padding: 0 16px( 2px)?;', r'\1', t)
    return t


def bening(t, *aksi):
    """Latar gelap di belakang menu jadi bening (hanya menangkap klik)."""
    for a in aksi:
        t = ganti(t, '<div class="hf-scrim" onClick="{{ %s }}">' % a, '<div class="hf-scrim wx-scrim-bening" onClick="{{ %s }}">' % a, None)
    return t


def kaki_dialog(e, tag):
    a = e.index('>') + 1
    b = e.rindex('</' + tag)
    isi = e[a:b].strip()
    x = re.match(r'<button class="wx-x".*?</button>', isi, re.S)
    tutup, isi = (x.group(0), isi[x.end():]) if x else ('', isi)
    m = list(re.finditer(r'<(button|a) [^>]*hf-btn-block[^>]*>(?:(?!</\1>).)*</\1>\s*$', isi, re.S))
    kaki = ''
    if m:
        kaki = '<div class="wx-df">%s</div>' % m[-1].group(0).strip()
        isi = isi[:m[-1].start()]
    return e[:a].replace('class="hf-sheet"', 'class="hf-sheet hf-sheet-flush"') + '\n' + tutup + '<div class="wx-db">' + isi + '</div>' + kaki + e[b:]


def dialog(t, lebar=520, tutup=None):
    """Sheet HP jadi dialog di tengah: tanpa gagang, ada tombol tutup, kaki satu baris (utama di kanan)."""
    t = rapi(t)
    keluar, i = [], 0
    for m in list(re.finditer(r'<(section|div) class="hf-sheet( hf-sheet-flush)?"', t)):
        if m.start() < i:
            continue
        a, b, e = elemen(t[m.start():], r'<' + m.group(1) + r' class="hf-sheet')
        a, b = a + m.start(), b + m.start()
        aksi = tutup
        if not aksi:
            sc = re.findall(r'<div class="hf-scrim(?: wx-scrim-bening)?" onClick="\{\{ ([\w.]+) \}\}"', t[:a])
            aksi = sc[-1] if sc else None
        e = re.sub(r'<span[^>]*class="hf-sheet-handle"[^>]*></span>', tombol_tutup(aksi) if aksi else '', e, count=1)
        e = re.sub(r'<div style="flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 0 16px 1[26]px; display: flex; flex-direction: column; gap: 16px;">', '<div class="wx-db">', e)
        e = re.sub(r'<div( class="hf-scroll")? style="(flex: 1; )?(overflow-y: auto; min-height: 0;|min-height: 0; overflow-y: auto;)[^"]*?padding: 8px 16px 1[26]px;[^"]*">', '<div class="wx-db">', e)
        e = re.sub(r'<div style="flex: none; padding: 1[02]px 16px (?:calc\(var\(--safe-bottom\) \+ 12px\)|12px); ([^"]*)">',
                   lambda x: '<div class="wx-df wx-df-tx" style="%s">' % x.group(1) if 'font-size' in x.group(1) else '<div class="wx-df">', e)
        if not m.group(2) and 'padding-left: 8px' not in e[:e.index('>')]:  # sheet isi biasa: tombol terakhir jadi kaki
            e = kaki_dialog(e, m.group(1))
        e = re.sub(r'(<div class="wx-db"[^>]*>)\s*(<button class="wx-x".*?</button>)', r'\2\1', e, count=1, flags=re.S)  # tombol tutup tidak ikut tergulir
        gaya = (re.search(r' style="([^"]*)"', e[:e.index('>')]) or [None, ''])[1]
        kelas = 'wx-dlg'
        if not m.group(2) and 'padding-left: 8px' in gaya:
            kelas += ' wx-dlg-pop'
        e = re.sub(r'class="hf-sheet( hf-sheet-flush)?"', lambda x: 'class="%s hf-sheet%s"' % (kelas, x.group(1) or ''), e, count=1)
        if gaya:
            e = e.replace(' style="', ' style="--dlg: %dpx; ' % lebar, 1)
        else:
            j = e.index('>')
            e = e[:j] + ' style="--dlg: %dpx;"' % lebar + e[j:]
        keluar.append(t[i:a] + e)
        i = b
    keluar.append(t[i:])
    return ''.join(keluar)


def panel(e, awalan='pn', tambah=''):
    """Isi sebuah sheet HP jadi panel tetap di halaman; nama nilai tingkat atas diberi awalan supaya tidak bentrok dengan dialog."""
    d = dialog('<div class="hf-scrim" onClick="{{ x }}"></div>' + e)
    d = d[d.index('<section'):]
    d = re.sub(r'<button class="wx-x".*?</button>', '', d, count=1, flags=re.S)
    d = re.sub(r'^<section class="[^"]*" role="dialog"([^>]*?) style="[^"]*">', r'<section class="wx-panel%s"\1>' % tambah, d)
    d = d.replace('class="wx-db"', 'class="wx-panel-b"')
    if awalan:
        d = re.sub(r'\{\{ (\w+) \}\}', r'{{ ' + awalan + r'.\1 }}', d)
    return d


def gantung(kelas, nama, tutup, isi):
    """Rincian yang menggantung dari garis judul halaman: 'label' (label harga) atau 'nota' (surat piutang). isi = .wx-db dan .wx-df."""
    def untai(kls, d):
        return '<svg class="wx-lb-t%s" viewBox="0 0 32 56" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="%s"></path><path d="%s"></path></svg>' % (kls, d, d)
    paku, tali, badan = {
        'label': ('<span class="wx-gt-p wx-lb-p" aria-hidden="true"></span>', untai(' is-blk', 'M21 1C23 14 21 32 18.5 44C18 47 17 48 16 48') + untai('', 'M11 1C9 14 11 32 13.5 44C14 47 15 48 16 48'), 'wx-lb'),
        'nota': ('<span class="wx-gt-p wx-nt-p" aria-hidden="true"></span>', '', 'wx-nt')}[kelas]
    return ('<section class="wx-gantung wx-%s hf-sheet hf-sheet-flush" role="dialog" aria-label="%s">%s<div class="wx-gt-j"><div class="wx-gt-i">%s<div class="wx-panel %s">%s%s</div></div></div></section>'
            % (kelas, nama, paku, tali, badan, tombol_tutup(tutup), isi))


# ---------- lingkaran inisial anggota ----------
# AV('Azlan') -> { t: inisial, c: warna }; warnanya sama dengan urutan anggota di rincian aset. Dipasang di awal skrip board.
AV_JS = "const AV = m => ({ t: /[ .]/.test(m) ? m.split(/[ .]+/).map(w => w[0]).join('').slice(0, 2).toUpperCase() : m.slice(0, 2), c: 'var(--chart-' + ((['Azlan', 'Al Ghafiqi', 'M. Yahya', 'Yumna'].indexOf(m) + 5) % 5 + 1) + ')' });\n"


def avatar(daftar):
    return '<span class="wx-av" aria-hidden="true"><sc-for list="{{ %s }}" as="m"><span style="--mc: {{ m.c }};">{{ m.t }}</span></sc-for></span>' % daftar


# ---------- menulis board ----------
JENDELA = re.sub(r'/\*.*?\*/\s*', '', open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'jendela.js')).read(), flags=re.S).strip()


def tanam(js):
    js = gerak_papan.tanam(js)
    i = js.index(gerak_papan.TUTUP)
    return js[:i] + '\n' + JENDELA + js[i:]


TAUT = {}      # nama board HP -> nama layar lebar (tanpa awalan), diisi taut.py
HASIL = {}     # nama berkas -> catatan (judul, w, h, bagian)


def taut(t, awal):
    t = t.replace('@@-', awal + '-')

    def f(m):
        n = m.group(1)
        if re.match(r'W[DT]-', n):
            return m.group(0)
        if n not in TAUT:
            raise SystemExit('tautan belum dipetakan: ' + n)
        return awal + '-' + TAUT[n] + '.dc.html'
    return re.sub(r"([A-Za-z0-9][\w-]*)\.dc\.html", f, t)


# 'Ketuk' hanya untuk layar sentuh; di layar lebar 'Pilih'. Petunjuk 'Pasang di layar HP' tetap.
KATA = [('Ketuk Buka editor skrip', 'Pilih Buka editor skrip'), ('Ketuk baris untuk menyorot', 'Pilih baris untuk menyorot'), ("includes('Ketuk')", "includes('Pilih')"), ('Masih gagal? Ketuk aset', 'Masih gagal? Pilih aset'),
        ('Ketuk untuk mengisi', 'Pilih untuk mengisi'), ('lalu ketuk Coba lagi', 'lalu pilih Coba lagi'), ('lalu ketuk lingkaran', 'lalu tekan lingkaran')]


def tulis(berkas, uk, judul, css, badan, melayang, js, mulai='default', aktif='beranda', kosong=False, tinggi=None, polos=False, css_tambah='', isi_kelas='', sebelum='', jadi=False, luar=False):
    """berkas tanpa awalan (mis. 'Beranda'); judul = judul kanvas; badan = isi kolom utama; melayang = scrim, dialog, toast.
    luar: klik di luar rincian (struk, dompet) menutupnya; klik baris lain langsung pindah, jadi tidak memakai scrim."""
    w, h0, kelas = UKURAN[uk]
    awal = 'WD' if uk == 'd' else 'WT'
    nama = awal + '-' + berkas
    h = tinggi or TINGGI.get(nama) or h0
    js = re.sub(r'"mulai": ?\{"editor": ?"enum", ?"options": ?\[[^\]]*\], ?"default": ?"[^"]*"\}',
                lambda m: re.sub(r'"default": ?"[^"]*"\}$', '"default":"%s"}' % mulai, m.group(0)), js)
    js = re.sub(r"this\.props\.mulai \?\? '[^']*'", "this.props.mulai ?? '%s'" % mulai, js)
    js = js.replace('this.props.mulai]', "(this.props.mulai ?? '%s')]" % mulai)
    js = re.sub(r'"\$preview": ?\{"width": ?\d+, ?"height": ?\d+\}', '"$preview":{"width":%d,"height":%d}' % (w, h), js)
    if '"default":"%s"' % mulai not in js and 'mulai' in js:
        raise SystemExit(nama + ': default mulai tidak terpasang')
    m = re.search(r'"mulai": ?\{"editor": ?"enum", ?"options": ?(\[[^\]]*\])', js)
    if m and mulai not in json.loads(m.group(1)):
        op = json.loads(m.group(1))
        js = js.replace(m.group(1), json.dumps(op + [mulai], ensure_ascii=False).replace("'", ''), 1)
    if jadi:      # badan sudah lengkap dengan menu (dipakai Catat: layar di belakang dialog)
        dalamnya = badan
    elif polos:
        dalamnya = '%s<main class="wx-main">%s</main>' % (sebelum, badan)
    else:
        dalamnya = '%s\n<main class="wx-main"><div class="wx-in%s">\n%s\n</div></main>' % (sisi(aktif, kosong) if uk == 'd' else rel(aktif), isi_kelas, badan)
    akar = '<div data-theme="{{ theme }}" class="wx %s%s" style="width: %dpx; height: %dpx;"%s>\n%s\n%s\n</div>' % (kelas, (' ' + isi_kelas if isi_kelas else ' wx-satu') if polos else '', w, h, ' onClick="{{ luar }}"' if luar else '', dalamnya, melayang)
    akar = akar.replace('calc(var(--safe-bottom) + ', 'calc(0px + ')
    s = ('<!doctype html>\n<html lang="id">\n<head>\n<meta charset="utf-8">\n<title>%s</title>\n<script src="./support.js"></script>\n'
         '<link rel="stylesheet" href="ds/hartafolio/tokens.css">\n<link rel="stylesheet" href="ds/hartafolio/components/bundle.css">\n</head>\n<body>\n<x-dc>\n<helmet>\n'
         '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&amp;display=swap" rel="stylesheet">\n'
         '<style>\n%s\n%s\n%s\n</style>\n</helmet>\n%s\n</x-dc>\n%s\n</body>\n</html>\n'
         % (('PC · ' if uk == 'd' else 'Tablet · ') + judul, css.strip(), css_lebar(), css_tambah.strip(), akar, tanam(js)))
    for a, b in KATA:
        s = s.replace(a, b)
    s = taut(s, awal)
    open(SRC + nama + '.dc.html', 'w').write(s)
    HASIL[nama] = {'judul': judul, 'w': w, 'h': h, 'uk': uk}
    return nama


_t = os.path.join(os.path.dirname(__file__), 'tinggi.json')
TINGGI = json.load(open(_t)) if os.path.exists(_t) else {}
