"""Catat transaksi sebagai struk kosong (percobaan di D05.a dan T05.a). Gayanya di docs/design/lebar-catat-struk.css."""
from inti import *

CSS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../docs/design/lebar-catat-struk.css')).read()
KOL = '<div style="display: flex; flex-direction: column; gap: 8px;">'
KEP = '<div style="display: flex; justify-content: space-between; align-items: flex-end; gap: 8px; min-height: 32px;">'


def struk_catat(H):
    """Isian HP disusun jadi baris struk. Kepala = jenis transaksi, badan = isian, kaki = total dan tombol simpan."""
    t = H.t
    isi, kaki = dalam(elemen(t, r'<main ')[2]), dalam(elemen(t, r'<footer ')[2])
    p = isi.index('<sc-if value="{{ showRecorded }}"')
    atas, isi = isi[:p], isi[p:]
    isi = ganti(isi, KEP, '<div class="wx-bt-j" style="display: flex;">', None)
    isi = ganti(isi, KOL, '<div class="wx-bt">', None)
    a, b, e = elemen(isi, r'<div style="display: grid; grid-template-columns: \{\{ feeCols \}\}; gap: 12px;">')
    isi = isi[:a] + dalam(e) + isi[b:]
    # baris yang membuka kertas kedua diberi nama, supaya bisa disorot selagi kertasnya terbuka
    for nama, tanda in (('aset', '<span class="label" style="color: {{ aLc }};">Aset · milik'), ('lokasi', '<span class="label" style="color: {{ lLc }};">{{ lokLabel }}'), ('tgl', '<span class="label" style="color: var(--ink-muted);" id="tglL">'),
                        ('bayar', '<span class="label" style="color: var(--ink-muted);">{{ payLabel }}')):
        isi = ganti(isi, '<div class="wx-bt">' + tanda, '<div class="wx-bt b-%s">' % nama + tanda)
    isi = ganti(isi, '<div class="wx-bt"><span class="label" style="color: {{ kLc }};">', '<div class="wx-bt b-lokasi"><span class="label" style="color: {{ kLc }};">', None)
    isi = ganti(isi, '<div class="wx-bt"><span class="label" style="color: {{ aLc }};">Aset</span>', '<div class="wx-bt b-aset"><span class="label" style="color: {{ aLc }};">Aset</span>')
    # Bukti: satu baris, "opsional" di bawah namanya
    a, b, e = elemen(isi, r'<section [^>]*aria-label="Bukti"')
    k = dalam(e)
    x, y, kb = elemen(k, r'<div style="display: flex; justify-content: space-between; align-items: baseline;">')
    isi = isi[:a] + '<section aria-label="Bukti"><div class="wx-bt b-bukti"><div class="wx-bk">%s</div>%s</div></section>' % (dalam(kb), k[y:]) + isi[b:]
    x = isi.index('<section class="hf-card" style="padding: 14px 16px; gap: 16px;" aria-label="{{ fromTitle }}"')
    y = isi.index('</section>', isi.index('aria-label="{{ toTitle }}"')) + len('</section>')
    isi = isi[:x] + '<div class="wx-pindah">' + isi[x:y] + '</div>' + isi[y:]
    for d in ('jml', 'hrg', 'biaya', 'kurs', 'biayaP'):   # isian tanpa contoh: placeholder satu spasi, supaya garisnya tahu ia masih kosong
        isi = ganti(isi, 'id="%s" ' % d, 'id="%s" placeholder=" " ' % d)
    kaki = ganti(kaki, 'href="{{ saveHref }}"', 'href="{{ saveHref }}" onClick="{{ simpanStruk }}"')
    return ('<sc-if value="{{ adaStruk }}"><section class="wx-gantung wx-cetak wx-tulis is-{{ lapis }} hf-sheet hf-sheet-flush" role="dialog" aria-label="{{ title }}"><span class="wx-celah" aria-hidden="true"></span><div class="wx-cetak-j"><div class="wx-kertas is-baru">'
            '<div class="wx-ruas wx-ruas-a"><div class="wx-ruas-h"><h2 class="heading" style="margin: 0;">{{ title }}</h2>%s</div>%s</div>'
            '<div class="wx-ruas wx-ruas-b"><div class="wx-isi">%s</div></div>'
            '<div class="wx-ruas wx-ruas-c"><div class="wx-df wx-df-catat">%s</div></div></div></div></section></sc-if>') % (tombol_tutup('tutupStruk'), atas, isi, kaki)


def lapis_kedua(sheet):
    """Dialog lapis kedua (sheet_catat) jadi kertas jepit di sebelah struk: tanpa latar gelap."""
    sheet = re.sub(r'<sc-if value="\{\{ sheetOpen \}\}"[^>]*>\s*<div class="hf-scrim"[^>]*></div></sc-if>', '', sheet)
    sheet = re.sub(r'<div class="hf-scrim" onClick="\{\{ fmClose \}\}"></div>', '', sheet)
    if 'hf-scrim' in sheet:
        raise SystemExit('latar gelap lapis kedua masih ada')
    keluar, i = [], 0
    for m in re.finditer(r'<section class="wx-dlg', sheet):
        a, b, e = elemen(sheet[m.start():], r'<section class="wx-dlg')
        nama = re.search(r'aria-label="([^"]*)"', e).group(1)
        n = dalam(e)
        n = n[n.index('</button>') + 9:]   # tombol tutup dipasang lagi oleh gantung()
        keluar += [sheet[i:m.start()], gantung('nota', nama, 'closeSheet', n).replace('wx-gantung wx-nota', 'wx-gantung wx-nota wx-lapis', 1)]
        i = m.start() + b
    return ''.join(keluar) + sheet[i:]


# Buka, tutup, dan simpan. Simpan: struk disobek dari celahnya lalu masuk ke Riwayat di menu, baru halamannya berganti.
NILAI = """adaStruk: !st.tutup, lapis: sheet || '', kunci: st.tutup ? undefined : '', tutupStruk: () => this.setState({ tutup: true, sheet: null }),
      luar: e => { if (sheet && !e.target.closest('.wx-lapis,.hf-chip-add,[aria-labelledby^="tgl"],.b-bukti button,.hf-cam')) this.setState({ sheet: null }); },
      simpanStruk: e => {
        const a = e.currentTarget.closest('.wx'), ke = e.currentTarget.getAttribute('href'), k = a.querySelector('.wx-tulis .wx-cetak-j'), m = [...a.querySelectorAll('nav a')].find(x => x.textContent.trim() === 'Riwayat');
        if (!k || !m || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        e.preventDefault(); if (k.hfTerbang) return; k.hfTerbang = 1;
        const s = a.getBoundingClientRect().width / a.offsetWidth || 1, r = k.getBoundingClientRect(), z = m.querySelector('svg').getBoundingClientRect(), dx = (z.left + z.width / 2 - r.left - r.width / 2) / s, dy = (z.top + z.height / 2 - r.top - r.height / 2) / s;
        k.style.clipPath = 'none'; k.closest('.wx-tulis').style.zIndex = 60;
        k.animate([{ transform: 'none', easing: 'ease-out' }, { transform: 'translateY(8px) rotate(1.4deg)', offset: .2, easing: 'cubic-bezier(.5,0,.3,1)' }, { opacity: 1, offset: .8 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.04) rotate(-8deg)', opacity: 0 }], { duration: 720, fill: 'forwards' });
        k.previousElementSibling.animate([{ opacity: 1 }, { opacity: 0, transform: 'scaleX(.2)' }], { duration: 200, delay: 160, fill: 'forwards' });
        m.animate([{ transform: 'none', background: 'transparent' }, { transform: 'scale(1.05)', background: 'var(--brand-soft)' }, { transform: 'none', background: 'var(--brand-soft)' }], { duration: 320, delay: 640 }).onfinish = () => { location.href = ke; };
      },
      """
