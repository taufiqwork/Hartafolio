from inti import *
from catat_struk import CSS, NILAI, lapis_kedua, struk_catat

HP, CARI = Hp('04-Catat-2y-Belum-Lengkap'), Hp('04-Catat-3i-Nama-Lengkap')
KOL = '<div style="display: flex; flex-direction: column; gap: 8px;">'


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


def tengah(t, a, b, n=1):
    return ganti(t, a, b, n)


def dialog_catat(H, uk):
    t = H.t
    isi = dalam(elemen(t, r'<main ')[2])
    kaki = dalam(elemen(t, r'<footer ')[2])
    # separuh lebar: Tanggal | Jumlah, Harga | Biaya dan kurs
    isi = tengah(isi, KOL + '<span class="label" style="color: var(--ink-muted);" id="tglL">', KOL.replace('<div ', '<div class="wx-f1" ') + '<span class="label" style="color: var(--ink-muted);" id="tglL">')
    isi = tengah(isi, KOL + '<label for="jml"', KOL.replace('<div ', '<div class="{{ kJml }}" ') + '<label for="jml"')
    a = isi.index('<label for="hrg"')
    j = isi.rindex(KOL, 0, a)
    isi = isi[:j] + KOL.replace('<div ', '<div class="wx-f1" ') + isi[j + len(KOL):]
    isi = tengah(isi, '<div style="display: grid; grid-template-columns: {{ feeCols }}; gap: 12px;">', '<div class="wx-f1 wx-f-biaya" style="display: grid; grid-template-columns: {{ feeCols }}; gap: 12px;">')
    # Pindah: kartu Dari dan Ke berdampingan dengan panah di tengah
    x = isi.index('<section class="hf-card" style="padding: 14px 16px; gap: 16px;" aria-label="{{ fromTitle }}"')
    m = re.search(r'aria-label="\{\{ toTitle \}\}"', isi)
    y = isi.index('</section>', m.end()) + len('</section>')
    isi = isi[:x] + '<div class="wx-pindah">' + isi[x:y] + '</div>' + isi[y:]
    # Dua kolom: siapa dan apa di kiri, angka di kanan, bukti dan catatan di bawah kolom kiri. Hampir semua isian terlihat tanpa digulir.
    p, q, r = (isi.index('<sc-if value="{{ %s }}"' % k) for k in ('notMove', 'showTgl', 'notPiu'))
    if uk == 't':   # tablet lebih pendek: Tanggal pindah ke kolom kiri supaya semua angka tetap terlihat
        e = elemen(isi, r'<sc-if value="\{\{ showTgl \}\}"')[2]
        isi = isi.replace(e, '')
        kiri = '<sc-if value="{{ bukanPindah }}">%s</sc-if>' % e
        isi = isi[:q] + kiri + '<sc-if value="{{ isMove }}">%s</sc-if>' % e + isi[q:]
        q, r = q + len(kiri), isi.index('<sc-if value="{{ notPiu }}"')
    isi = isi[:p] + '<div class="wx-ck">' + isi[p:q] + '</div><div class="wx-cn wx-form2">' + isi[q:r] + '</div><div class="wx-cb">' + isi[r:] + '</div>'
    isi = tengah(isi, '<div class="hf-toggle" role="group" aria-label="Jenis transaksi"', '<div class="hf-toggle wx-tg-jenis" role="group" aria-label="Jenis transaksi"')
    isi = tengah(isi, '<div class="hf-toggle" role="group" aria-label="Pindah ke"', '<div class="hf-toggle wx-tg-ke" role="group" aria-label="Pindah ke"')
    return ('<a class="hf-scrim" href="{{ closeHref }}" aria-label="Tutup"></a>\n<section class="wx-dlg wx-catat hf-sheet hf-sheet-flush" role="dialog" aria-label="{{ title }}" style="--dlg: 960px;"><a class="wx-x" href="{{ closeHref }}" aria-label="Tutup">%s</a>'
            '<div class="wx-catat-h"><h2 class="heading">{{ title }}</h2></div><div class="wx-db wx-form2 wx-form-k">%s</div><div class="wx-df wx-df-catat">%s</div></section>') % (svg(IKON['x']), isi, kaki)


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
                                    ('Catat-Pindah', 'd · Catat · Pindah antar anggota', 'pindah-anggota', HP), ('Catat-Saldo-Awal', 'e · Catat · Saldo awal', 'awal', HP), ('Catat-Cari', 'f · Catat · Cari aset', 'cari-token', CARI)):
        js = ganti(H.js, 'class Component', lt_js + 'class Component')
        js = ganti(js, "title: awal ? 'Saldo awal'", "lt: new LATAR({ theme: this.props.theme, mulai: 'default' }).renderVals(), kJml: '', bukanPindah: !isMove,\n      title: awal ? 'Saldo awal'")
        if berkas == 'Catat':   # percobaan: struk kosong yang tercetak dari celah garis judul, menggantikan dialog di tengah
            js = ganti(js, "title: awal ? 'Saldo awal'", NILAI + "title: awal ? 'Saldo awal'")
            tulis(berkas, uk, '05.' + judul, H.css + '\n' + lt_css, lt.replace(' inert ', ' inert="{{ kunci }}" '), struk_catat(H) + '\n' + lapis_kedua(sheet_catat(H)), js, mulai, jadi=True, luar=True, css_tambah=CSS)
            continue
        tulis(berkas, uk, '05.' + judul, H.css + '\n' + lt_css, lt, dialog_catat(H, uk) + '\n' + sheet_catat(H), js, mulai, jadi=True)
