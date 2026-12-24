"""Formulir di layar lebar ditulis di atas kertas yang keluar dari garis judul (docs/design/lebar-isian.css):
   struk = yang hasilnya masuk Riwayat (Catat, bayar zakat, piutang, cicilan), kertas jepit = data dan setelan (anggota, lokasi, nishob, pengingat, rencana pelunasan) serta pilihan lapis kedua, label harga = aset baru.
   Di belakangnya satu tirai redup, dan pertanyaan "Buang isian ini?" bila ditutup sesudah diisi."""
from inti import *

_CSS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../docs/design/lebar-isian.css')).read()
KEP = '<div style="display: flex; justify-content: space-between; align-items: flex-end; gap: 8px; min-height: 32px;">'
KOL = '<div style="display: flex; flex-direction: column; gap: 8px;">'
KOP = {'beranda': (89, 81), 'zakat': (165, 157), 'anggota': (89, 117), 'piutang': (133, 161), 'harga': (145, 221)}   # letak garis judul tiap halaman (PC, tablet)


def css(hal, uk):
    return _CSS + '.wx{--kop-hal:%dpx}\n' % KOP[hal]['dt'.index(uk)]


def tirai(aksi='bMinta'):
    return '<div class="hf-scrim wx-tirai" onClick="{{ %s }}"></div>' % aksi


def tanya(kelas=''):
    """Pertanyaan sebelum isian dibuang. Tanpa latar gelap kedua: kertasnya yang memudar, lapisan beningnya hanya menangkap klik."""
    return ('<sc-if value="{{ bTanya }}"><div class="hf-scrim wx-scrim-bening wx-tanya-l" onClick="{{ bTidak }}"></div><section class="wx-dlg wx-tanya%s hf-sheet hf-sheet-flush" role="alertdialog" aria-label="Buang isian ini?"><div class="wx-db"><span class="heading">Buang isian ini?</span><span class="wx-muted">Isiannya belum disimpan dan akan hilang.</span></div>'
            '<div class="wx-df"><button class="hf-btn hf-btn-primary" type="button" onClick="{{ bTidak }}">Lanjut mengisi</button><button class="hf-btn hf-btn-ghost hf-btn-danger" type="button" onClick="{{ bYa }}">Buang</button></div></section></sc-if>' % kelas)


def struk(nama, atas, isi, kaki, tutup='bMinta', kelas='is-{{ lapis }}'):
    return ('<section class="wx-gantung wx-cetak wx-tulis %s hf-sheet hf-sheet-flush" role="dialog" aria-label="%s" onInput="{{ bSentuh }}" onClick="{{ bSentuh }}"><span class="wx-celah" aria-hidden="true"></span><div class="wx-cetak-j"><div class="wx-kertas is-baru">'
            '<div class="wx-ruas wx-ruas-a"><div class="wx-ruas-h"><h2 class="heading" style="margin: 0;">%s</h2>%s</div>%s</div>'
            '<div class="wx-ruas wx-ruas-b"><div class="wx-isi">%s</div></div>'
            '<div class="wx-ruas wx-ruas-c"><div class="wx-df wx-df-catat">%s</div></div></div></div></section>') % (kelas, nama, nama, tombol_tutup(tutup), atas, isi, kaki)


def total(label, nilai):
    """Jumlah di kiri kaki struk, bentuknya sama dengan Catat."""
    return ('<div style="display: flex;"><span class="label" style="color: var(--ink-muted);">%s</span><span class="amount" style="font-size: 20px; line-height: 28px; font-weight: 700; font-variant-numeric: tabular-nums;">{{ %s }}</span></div>' % (label, nilai))


def _sesudah(isi, kelas):
    """'Setelah disimpan' jadi huruf kecil di kaki kertas, bukan kotak berwarna."""
    return re.sub(r'<div style="[^"]*">(<span class="label">Setelah disimpan)', r'<div class="%s">\1' % kelas, isi)


def bagi(e):
    """Dialog hasil dialog() -> (judul dan keterangan, isi, kaki)."""
    n = dalam(e)
    _, _, db = elemen(n, r'<div class="wx-db"')
    isi = dalam(db)
    a, b, kep = elemen(isi, r'<div style="display: flex; flex-direction: column; gap: 4px;">')
    kaki = dalam(elemen(n, r'<div class="wx-df')[2])
    return dalam(kep), isi[:a] + isi[b:], kaki


def jadi_struk(layang, nama, tutup='bMinta', kaki_kiri=''):
    """Dialog bernama itu jadi struk: tiap kolom isian jadi satu baris."""
    a, b, e = elemen(layang, r'<section class="wx-dlg[^>]*aria-label="%s"' % re.escape(nama))
    kep, isi, kaki = bagi(e)
    ket = kep[kep.index('</span>') + 7:]
    isi = isi.replace(KOL, '<div class="wx-bt">')
    isi = _sesudah(isi, 'wx-bt wx-sesudah')
    return layang[:a] + struk(nama, '<div class="wx-ket-s">%s</div>' % ket, isi, kaki_kiri + kaki, tutup) + layang[b:]


def jadi_kertas(layang, nama, tutup='bMinta', jenis='nota', kelas='wx-isi-k'):
    """Dialog bernama itu jadi kertas jepit (nota) atau label harga (label)."""
    a, b, e = elemen(layang, r'<section class="wx-dlg[^>]*aria-label="%s"' % re.escape(nama))
    n = dalam(e)
    n = n[n.index('</button>') + 9:] if '<button class="wx-x"' in n[:60] else n
    k = gantung(jenis, nama, tutup, _sesudah(n, 'wx-sesudah')).replace('wx-gantung wx-' + jenis, 'wx-gantung wx-%s %s' % (jenis, kelas), 1)
    if 'wx-lapis' not in kelas:
        k = k.replace(' role="dialog"', ' onInput="{{ bSentuh }}" onClick="{{ bSentuh }}" role="dialog"', 1)
    return layang[:a] + k + layang[b:]


# Tutup dengan pertanyaan. BUANG(this, buka, terisi, tutup): buka = formulirnya terbuka, terisi = sudah berisi sejak dibuka (contoh di board), tutup = menutup tanpa menyimpan.
# TERBANG(e, selesai): struk disobek dari celahnya lalu masuk ke Riwayat di menu, lalu selesai().
JS = """// Formulir di atas kertas: "Buang isian ini?" dan gerak menyimpan ke Riwayat
const BUANG = (self, buka, terisi, tutup) => {
  const st = self.state || {}; if (!buka) self.bIsi = 0; else if (self.bIsi === undefined) self.bIsi = terisi ? 1 : 0;
  return { bTanya: buka && !!(st.tanya === undefined ? self.props.mulai === 'buang' : st.tanya), bSentuh: e => { if (e.type === 'input' || e.target.closest('.hf-chip:not(.hf-chip-add),[role="radio"],[role="option"],[role="checkbox"],.hf-toggle button')) self.bIsi = 1; },
    bMinta: () => self.bIsi ? self.setState({ tanya: true }) : tutup(), bTidak: () => self.setState({ tanya: false }), bYa: () => { self.bIsi = 0; self.setState({ tanya: false }); tutup(); } };
};
const TERBANG = (e, selesai) => {
  const a = e.currentTarget.closest('.wx'), f = a.querySelector('.wx-tulis'), k = f && f.querySelector('.wx-cetak-j'), m = [...a.querySelectorAll('nav a')].find(x => x.textContent.trim() === 'Riwayat'), t = a.querySelector('.wx-tirai');
  if (!k || !m || matchMedia('(prefers-reduced-motion: reduce)').matches) return selesai();
  e.preventDefault(); if (k.hfTerbang) return; k.hfTerbang = 1;
  const s = a.getBoundingClientRect().width / a.offsetWidth || 1, r = k.getBoundingClientRect(), z = m.querySelector('svg').getBoundingClientRect(), dx = (z.left + z.width / 2 - r.left - r.width / 2) / s, dy = (z.top + z.height / 2 - r.top - r.height / 2) / s;
  k.style.clipPath = 'none'; f.style.zIndex = 60; f.classList.add('is-terbang');
  if (t) t.animate([{ opacity: 0 }], { duration: 320, fill: 'forwards' });
  k.animate([{ transform: 'none', easing: 'ease-out' }, { transform: 'translateY(8px) rotate(1.4deg)', offset: .2, easing: 'cubic-bezier(.5,0,.3,1)' }, { opacity: 1, offset: .8 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.04) rotate(-8deg)', opacity: 0 }], { duration: 720, fill: 'forwards' });
  k.previousElementSibling.animate([{ opacity: 1 }, { opacity: 0, transform: 'scaleX(.2)' }], { duration: 200, delay: 160, fill: 'forwards' });
  m.animate([{ transform: 'none', background: 'transparent' }, { transform: 'scale(1.05)', background: 'var(--brand-soft)' }, { transform: 'none', background: 'var(--brand-soft)' }], { duration: 320, delay: 640 }).onfinish = selesai;
};
"""
