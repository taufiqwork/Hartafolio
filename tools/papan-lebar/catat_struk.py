"""Catat transaksi sebagai struk kosong: isian HP disusun jadi baris struk. Bentuk bersama semua formulir ada di isian.py."""
from inti import *
from isian import KOL, jadi_kertas, struk, tanya, tirai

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
    return '<sc-if value="{{ adaStruk }}">' + tirai() + struk('{{ title }}', atas, isi, kaki) + '</sc-if>' + tanya(' is-catat')


def lapis_kedua(sheet):
    """Dialog lapis kedua (sheet_catat) jadi kertas jepit di sebelah struk: tanpa latar gelap."""
    sheet = re.sub(r'<sc-if value="\{\{ sheetOpen \}\}"[^>]*>\s*<div class="hf-scrim"[^>]*></div></sc-if>', '', sheet)
    sheet = re.sub(r'<div class="hf-scrim" onClick="\{\{ fmClose \}\}"></div>', '', sheet)
    if 'hf-scrim' in sheet:
        raise SystemExit('latar gelap lapis kedua masih ada')
    for nama in re.findall(r'<section class="wx-dlg[^>]*aria-label="([^"]*)"', sheet):
        sheet = jadi_kertas(sheet, nama, 'closeSheet', kelas='wx-lapis')
    return sheet


# Buka, tutup, dan simpan. Lapis kedua ditutup dulu; struknya sendiri bertanya sebelum dibuang.
NILAI = """adaStruk: !st.tutup, lapis: (st.tanya === undefined ? this.props.mulai === 'buang' : st.tanya) ? 'tanya' : sheet || '', kunci: st.tutup ? undefined : '', ...BUANG(this, !st.tutup, true, () => this.setState({ tutup: true, sheet: null })),
      luar: e => { if (sheet && !e.target.closest('.wx-lapis,.wx-tirai,.hf-chip-add,[aria-labelledby^="tgl"],.b-bukti button,.hf-cam')) this.setState({ sheet: null }); },
      simpanStruk: e => { const ke = e.currentTarget.getAttribute('href'); TERBANG(e, () => { location.href = ke; }); },
      """
