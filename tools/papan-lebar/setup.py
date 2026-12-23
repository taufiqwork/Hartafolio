from inti import *
from impor import jatuhkan

AKUN, ANGGOTA, LOKASI, IMPOR, SIAP = (Hp(n) for n in ('01-Setup-1-Akun', '01-Setup', '01-Setup-3-Lokasi', '01-Setup-4-Import', '01-Setup-5-Persiapan'))
CEK = '<path d="M20 6 9 17l-5-5"></path>'


def merek():
    poin = ('Nilai keluarga dihitung otomatis dari harga pasar', 'Pengingat zakat mal per anggota', 'Data tersimpan di Google Sheet milik Anda')
    return ('<aside class="wx-merek"><div class="wd-logo">%s<span>Harta<b>folio</b></span></div><div style="display: flex; flex-direction: column; gap: 16px;"><span class="wx-merek-t">Emas, perak, crypto, saham, dan uang keluarga di satu tempat.</span>%s</div><span class="caption" style="color: var(--ink-muted);">Sekitar 3 menit</span></aside>'
            % (LOGO, ''.join('<span class="wx-merek-l"><span>%s</span>%s</span>' % (svg(CEK, 20), p) for p in poin)))


def langkah(H, ubah=None):
    """Kepala, isi, dan kaki satu langkah Setup dari board HP."""
    kep = dalam(H.ambil(r'<div class="hf-head"'))
    kep = re.sub(r'<a class="hf-tap"([^>]*?) style="[^"]*"', r'<a class="wx-back"\1', kep)
    isi = dalam(elemen(H.t, r'<main ')[2])
    kaki = dalam(elemen(H.t, r'<footer ')[2])
    toast = ''
    m = re.search(r'<sc-if value="\{\{ toastOn \}\}"', kaki)
    if m:
        a, b, toast = elemen(kaki, r'<sc-if value="\{\{ toastOn \}\}"')
        kaki = kaki[:a] + kaki[b:]
        toast = toast.replace('--toast-bottom: calc(100% + 17px);', '')
    if ubah:
        isi = ubah(isi)
    return '<div class="wx-langkah"><div class="wx-langkah-k">%s</div>\n%s\n<div class="wx-langkah-f">%s</div></div>' % (dalam(kep) if kep.strip().startswith('<div style="display: flex; flex-direction: column; gap: 8px;') else kep, isi, kaki), toast


def papan(berkas, uk, judul, H, mulai, lebar=520, ubah=None):
    isi, toast = langkah(H, ubah)
    layang = dialog(toast + H.setelah_nav(), lebar)
    tulis(berkas, uk, '01.' + judul, H.css, isi, layang, H.js, mulai, polos=True, isi_kelas='wx-setup', sebelum=merek() if uk == 'd' else '')


def buat(uk):
    papan('Setup-1', uk, 'a · Setup · Langkah 1, akun', AKUN, 'default')
    papan('Setup-2', uk, 'b · Setup · Langkah 2, anggota', ANGGOTA, 'terisi')
    papan('Setup-2-Hubungan', uk, 'c · Setup · Tambah anggota, menu hubungan', ANGGOTA, 'hubungan')
    papan('Setup-3', uk, 'd · Setup · Langkah 3, lokasi', LOKASI, 'isi')
    papan('Setup-3-Jenis', uk, 'e · Setup · Tambah lokasi, menu jenis', LOKASI, 'jenis')
    papan('Setup-4', uk, 'f · Setup · Langkah 4, import', IMPOR, 'belum', 560, jatuhkan)
    papan('Setup-4-Periksa', uk, 'g · Setup · Langkah 4, periksa', IMPOR, 'periksa', 560, jatuhkan)
    papan('Setup-4-Lengkapi', uk, 'h · Setup · Langkah 4, lengkapi aset', IMPOR, 'lengkapi', 560, jatuhkan)
    papan('Setup-4-Selesai', uk, 'i · Setup · Langkah 4, import selesai', IMPOR, 'selesai', 560, jatuhkan)
    a, b, atas = elemen(SIAP.t, r'<div style="display: flex; flex-direction: column; align-items: center; gap: 16px;')
    daftar = re.sub(r'style="position: absolute;[^"]*?margin: 0;', 'style="margin: 0;', SIAP.ambil(r'<ul role="status"'))
    tulis('Setup-5', uk, '01.j · Setup · Menyiapkan Hartafolio', SIAP.css, '<div class="wx-buka">%s<div class="wx-buka-b" style="align-items: stretch;">%s</div></div>' % (atas, daftar), '', SIAP.js, '2', polos=True)
