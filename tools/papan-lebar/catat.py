from inti import *
from catat_struk import NILAI, lapis_kedua, struk_catat
from isian import JS, css

HP, CARI = Hp('04-Catat-2y-Belum-Lengkap'), Hp('04-Catat-3i-Nama-Lengkap')


def latar(nama, uk):
    """Board lebar yang sudah jadi dipakai sebagai layar di belakang dialog: isinya hidup, tetapi tidak bisa diklik."""
    s = open(SRC + ('WD-' if uk == 'd' else 'WT-') + nama + '.dc.html').read()
    t = s[s.index('</helmet>') + 9:s.index('</x-dc>')]
    t = t[t.index('>', t.index('<div data-theme')) + 1:t.index('</main>') + 7]
    lingkup = set(re.findall(r' as="(\w+)"', t))
    t = re.sub(r'\{\{ (\w+)', lambda m: m.group(0) if m.group(1) in lingkup or m.group(1) in ('true', 'false') else '{{ lt.' + m.group(1), t)
    t = t.replace('<aside ', '<aside inert ', 1).replace('<main ', '<main inert ', 1)
    if t.count(' inert ') < 2:
        t = re.sub(r'<nav ', '<nav inert ', t, count=1)
    css = s[s.index('<style>') + 7:s.index('/* ===== KOMPONEN BOARD LEBAR')]
    js = s[s.index('data-dc-script'):]
    js = gerak_papan.tanpa(js[js.index('>') + 1:js.index('</script>')])
    js = 'const LATAR = (function () {\n' + ganti(js, 'class Component extends DCLogic {', 'return class {\n  constructor(p) { this.props = p; this.state = {}; }\n  setState() {}') + '\n})();\n'
    return t.strip(), css, js


def sheet_catat(H):
    s = H.t[H.t.index('</footer>') + 9:]
    s = s[:s.rindex('</div>')]
    s = ganti(s, '<span class="caption" style="color: var(--ink-muted);">Geser untuk memilih jam dan menit.</span>', '')   # tertutup kaki dialog; roda jamnya sudah bisa diklik langsung
    a, b, e = elemen(s, r'<section class="hf-sheet" role="dialog" aria-label="Tambah aset"')
    g, k, kk = elemen(e, r'<div style="display: flex; flex-direction: column; gap: 8px; padding: 10px 0 0; flex: none; border-top')
    h = re.search(r'<span[^>]*class="hf-sheet-handle"[^>]*></span>', e).end()
    e = e[:h].replace('class="hf-sheet"', 'class="hf-sheet hf-sheet-flush"') + '<div class="wx-db" style="gap: 12px;">' + e[h:g] + '</div><div class="wx-df wx-df-ket">' + dalam(kk) + '</div></section>'
    return '<div class="wx-atas">' + dialog(s[:a] + e + s[b:], 520, 'closeSheet') + '</div>'


def buat(uk):
    lt, lt_css, lt_js = latar('Beranda', uk)
    for berkas, judul, mulai, H in (('Catat', 'a · Catat · Utama', 'beli', HP), ('Catat-Tanggal', 'b · Catat · Pilih tanggal', 'pilih-tanggal', HP), ('Catat-Kurs', 'c · Catat · Kurs diisi sendiri', 'kurs-manual', HP),
                                    ('Catat-Pindah', 'd · Catat · Pindah antar anggota', 'pindah-anggota', HP), ('Catat-Saldo-Awal', 'e · Catat · Saldo awal', 'awal', HP), ('Catat-Cari', 'f · Catat · Cari aset', 'cari-token', CARI), ('Catat-Buang', 'g · Catat · Ditutup sebelum disimpan', 'buang', HP)):
        js = ganti(H.js, 'class Component', lt_js + 'class Component')
        js = ganti(js, "title: awal ? 'Saldo awal'", "lt: new LATAR({ theme: this.props.theme, mulai: 'default' }).renderVals(),\n      title: awal ? 'Saldo awal'")
        js = ganti(js, "title: awal ? 'Saldo awal'", NILAI + "title: awal ? 'Saldo awal'")
        js = ganti(js, 'class Component', JS + 'class Component')
        if mulai == 'buang':   # isinya sama dengan Beli di board a, hanya pertanyaannya terbuka
            js = re.sub(r"const mulai = (this\.props\.mulai \?\? '[^']*');(\s+const MFOTO)", r"const mulai = (m => m === 'buang' ? 'beli' : m)(\1);\2", js)
        tulis(berkas, uk, '05.' + judul, H.css + '\n' + lt_css, lt.replace(' inert ', ' inert="{{ kunci }}" '), struk_catat(H) + '\n' + lapis_kedua(sheet_catat(H)), js, mulai, jadi=True, luar=True, css_tambah=css('beranda', uk))
