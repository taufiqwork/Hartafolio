"""Gerak yang sama di semua board dan aplikasi (24 Des 2026).

1. Token --gerak-* serta blok GERAK dan DOLAR di docs/design disalin ke runtime board (tokens.css, bundle.css).
2. Lama animasi yang masih ditulis sebagai angka di helmet board HP diganti token yang sama.
3. src/web/js/gerak.js dan gulir.js (batang gulir mengambang) ditanam di tiap board layar HP (halaman Phone). Board PC dan tablet mendapatnya dari tools/papan-lebar.
Aman dijalankan berkali-kali: python3 tools/gerak_papan.py
"""
import json
import os
import re

AKAR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(AKAR, 'reference/mockups/src/')
RUN = os.path.join(AKAR, 'reference/mockups/runtime/ds/hartafolio/')
BUKA, TUTUP = '/*gerak:mulai*/', '/*gerak:selesai*/'
KURVA = 'var(--gerak-kurva)'

# (pola di CSS, gantinya). Urutan penting: yang lebih khusus dulu.
SERAGAM = [
    (r'color-mix\(in srgb, ?var\(--ink\) 42%, ?transparent\)', 'var(--scrim)'),
    # donut: mask kerucut memotong ujung bulat; sekarang tiap potongan tumbuh dari pangkalnya
    (r'\.hf-donut svg\{-webkit-mask:conic-gradient[^}]*\}\n?', ''),
    (r'\.hf-donut svg\.sw1\{animation-name:hfSweepB\}', '.hf-donut circle{animation:hfTumbuhA var(--gerak-grafik) ' + KURVA + ' backwards;animation-delay:calc(var(--gerak-urut) * var(--n-ke,0))}.hf-donut .sw1 circle{animation-name:hfTumbuhB}.hf-donut circle:nth-child(2){--n-ke:1}.hf-donut circle:nth-child(3){--n-ke:2}.hf-donut circle:nth-child(4){--n-ke:3}.hf-donut circle:nth-child(n+5){--n-ke:4}'),
    (r'@keyframes hfSweepA\{from\{--sweep:0deg\}\}', '@keyframes hfTumbuhA{from{opacity:0;stroke-dasharray:.01 541}}'),
    (r'@keyframes hfSweepB\{from\{--sweep:0deg\}\}', '@keyframes hfTumbuhB{from{opacity:0;stroke-dasharray:.01 541}}'),
    (r"@property --sweep\{[^}]*\}\n?", ''),
    (r'(@media \(prefers-reduced-motion: reduce\)\{[^}]*)\.hf-donut svg,', r'\1.hf-donut circle,'),
    # grafik
    (r'hfGrowX \.9s cubic-bezier\(\.2,\.8,\.2,1\)', 'hfGrowX var(--gerak-grafik) ' + KURVA),
    (r'hfCount 1\.1s cubic-bezier\(\.2,\.8,\.2,1\)', 'hfCount var(--gerak-grafik) ' + KURVA),
    (r'hfWipe 1\.2s cubic-bezier\(\.4,0,\.2,1\)', 'hfWipe var(--gerak-grafik) ' + KURVA),
    (r'hfBar \.7s cubic-bezier\(\.2,\.8,\.2,1\)', 'hfBar var(--gerak-grafik) ' + KURVA),
    (r'hfCincin \.7s cubic-bezier\(\.2,\.8,\.2,1\)', 'hfCincin var(--gerak-grafik) ' + KURVA),
    (r'hfFade \.6s \.7s ease-out', 'hfFade var(--gerak-buka) calc(var(--gerak-grafik) * .5) ease-out'),
    (r'hfFade \.3s 1\.1s ease-out', 'hfFade var(--gerak-isi) calc(var(--gerak-grafik) * .8) ease-out'),
    (r'hfFade \.3s \.9s ease-out', 'hfFade var(--gerak-isi) calc(var(--gerak-grafik) * .6) ease-out'),
    (r'calc\(var\(--i, ?0\) \* 70ms\)', 'calc(var(--i,0) * var(--gerak-urut))'),
    # baris dan kartu yang muncul berurutan
    (r'hfRiseA \.45s cubic-bezier\(\.2,\.8,\.2,1\)', 'hfRiseA var(--gerak-buka) ' + KURVA),
    (r'hfMilik \.4s cubic-bezier\(\.2,\.8,\.2,1\)', 'hfMilik var(--gerak-buka) ' + KURVA),
    (r'calc\(var\(--i, ?0\) \* 60ms \+ (?:120|200)ms\)', 'calc(var(--i,0) * var(--gerak-urut) + var(--gerak-tekan))'),
    # buka lembar, dialog, toast, menu, halaman
    (r'hfSheetIn \.32s cubic-bezier\(\.2,\.8,\.2,1\)', 'hfSheetIn var(--gerak-buka) ' + KURVA),
    (r'hfToastIn \.3s cubic-bezier\(\.2,\.8,\.2,1\)', 'hfToastIn var(--gerak-buka) ' + KURVA),
    (r'hfScrimIn \.24s ease-out', 'hfScrimIn var(--gerak-buka) ' + KURVA),
    (r'hfMenuIn \.16s ease-out', 'hfMenuIn var(--gerak-cepat) ' + KURVA),
    (r'hfPageIn \.24s cubic-bezier\(\.2,\.8,\.2,1\)', 'hfPageIn var(--gerak-isi) ' + KURVA),
    (r'(suRowIn|suLeave) \.32s cubic-bezier\(\.2,\.8,\.2,1\)', r'\1 var(--gerak-buka) ' + KURVA),
    # transisi
    (r'\.28s cubic-bezier\(\.2,\.8,\.2,1\)', 'var(--gerak-isi) ' + KURVA),
    (r'\.24s cubic-bezier\(\.2,\.8,\.2,1\)', 'var(--gerak-isi) ' + KURVA),
    (r'visibility 0s linear \.28s', 'visibility 0s linear var(--gerak-isi)'),
    (r'transform \.12s ease', 'transform var(--gerak-tekan) ease'),
    (r'(background-color|color|border-color|box-shadow|opacity|stroke-width) \.(?:15|18|2|25)s(?: ease)?(?=[;,}\s])', r'\1 var(--gerak-cepat) ease'),
]


def seragam(css):
    for a, b in SERAGAM:
        css = re.sub(a, b, css)
    return css


def kode():
    """gerak.js dan gulir.js tanpa komentar dan spasi awal baris, dalam penanda."""
    s = '\n'.join(open(os.path.join(AKAR, 'src/web/js/' + f)).read() for f in ('gerak.js', 'gulir.js'))
    s = re.sub(r'/\*.*?\*/', '', s, flags=re.S)
    baris = [re.sub(r'(?<=[;{}),]) // .*$', '', b).strip() for b in s.split('\n')]
    return BUKA + '\n'.join(b for b in baris if b and not b.startswith('//')) + TUTUP


def tanpa(js):
    return re.sub(re.escape(BUKA) + r'.*?' + re.escape(TUTUP) + r'\n?', '', js, flags=re.S)


def tanam(js):
    """js = seluruh isi <script data-dc-script>, termasuk tag pembukanya."""
    js = tanpa(js)
    i = js.index('>') + 1
    return js[:i] + '\n' + kode() + js[i:]


def salin_runtime():
    open(RUN + 'tokens.css', 'w').write(open(os.path.join(AKAR, 'docs/design/tokens.css')).read())
    doc = open(os.path.join(AKAR, 'docs/design/bundle.css')).read()
    b = open(RUN + 'components/bundle.css').read()
    for nama in ('DOLAR', 'GERAK'):
        pola = r'/\* ===== %s .*?/\* ===== akhir %s ===== \*/' % (nama, nama)
        m = re.search(pola, doc, re.S)
        b = re.sub(r'\n*' + pola + r'\n?', '\n', b, flags=re.S)
        b = (seragam(b) if nama == 'GERAK' else b).rstrip('\n') + '\n\n' + m.group(0) + '\n'
    open(RUN + 'components/bundle.css', 'w').write(b)


def papan_hp():
    c = json.load(open(os.path.join(AKAR, 'reference/mockups/canvas.json')))
    n = 0
    for f, v in c['boards'].items():
        if v.get('page', 'layar') != 'layar' or re.match(r'07-Export|10-Import-Template', f) or not os.path.exists(SRC + f):
            continue
        s = open(SRC + f).read()
        a, b = s.index('<helmet>'), s.index('</helmet>')
        k = s[:a] + seragam(s[a:b]) + s[b:]
        i = k.index('<script type="text/x-dc"')
        j = k.index('</script>', i)
        k = k[:i] + tanam(k[i:j]) + k[j:]
        if k != s:
            open(SRC + f, 'w').write(k)
            n += 1
    return n


if __name__ == '__main__':
    salin_runtime()
    print(papan_hp(), 'board HP berubah')
