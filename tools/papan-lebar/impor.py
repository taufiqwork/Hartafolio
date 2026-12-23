from inti import *

HP = Hp('10-Import')
KOLOM = [('Tanggal', 'Wajib'), ('Jenis', 'Saldo awal, Beli, Jual, Masuk, Keluar, Pindah, Zakat'), ('Anggota · Aset · Jumlah · Lokasi', 'Wajib'), ('Harga per satuan · Mata uang', 'Wajib untuk Beli dan Jual'),
         ('Biaya · Kurs', 'Opsional. Kurs kosong = rata-rata harian'), ('Dibayar dengan · Lokasi bayar', 'Aset yang berkurang atau bertambah'), ('No. referensi', 'Opsional. Nomor order atau hash transaksi; mencegah dobel')]


def tahap_impor(H, kelas='wx-g'):
    """Isi tahap 1–3 (dipakai Import di Alat dan langkah 4 Setup). Kembali: (tahap1, tahap2, tahap3, kaki, toast)."""
    t = H.t
    a = t.index('<sc-if value="{{ isImp1 }}"')
    satu = dalam(elemen(t[a:], r'<sc-if value="\{\{ isImp1 \}\}"')[2])
    dua = dalam(elemen(t, r'<sc-if value="\{\{ isS2 \}\}"')[2])
    tiga = dalam(elemen(t, r'<sc-if value="\{\{ isS3 \}\}"')[2])
    kaki = dalam(elemen(t, r'<footer ')[2])
    return satu, dua, tiga, kaki


def jatuhkan(satu):
    """Tombol pilih file mendapat area tarik file (tambahan layar lebar yang dipertahankan)."""
    a, b, tombol = elemen(satu, r'<button class="hf-btn hf-btn-primary hf-btn-block"[^>]*onClick="\{\{ pickFile \}\}"')
    ik = svg('<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"></path><path d="M14 2v4a2 2 0 0 0 2 2h4"></path><path d="M8 13h2"></path><path d="M14 13h2"></path><path d="M8 17h2"></path><path d="M14 17h2"></path>', 24)
    return satu[:a] + '<div class="wx-jatuh"><span class="wx-ik-besar">%s</span><span>Tarik file .xlsx ke sini, atau</span>%s</div>' % (ik, tombol) + satu[b:]


def buat(uk):
    t = HP.t
    satu, dua, tiga, kaki = tahap_impor(HP)
    pengantar = re.match(r'\s*<p style="[^"]*">(.*?)</p>', satu, re.S)
    satu = satu[pengantar.end():]
    satu = ganti(jatuhkan(satu), 'style="gap: 16px; padding: 16px;" aria-label="Import dengan template"', 'style="gap: 20px; padding: 24px;" aria-label="Import dengan template"')
    kolom = '<section class="hf-card d5 t5" aria-label="Kolom sheet Transaksi" style="gap: 0; align-content: start;"><span class="heading" style="padding-bottom: 12px;">Kolom sheet Transaksi</span>%s</section>' % ''.join('<div class="wx-kv"><span>%s</span><span>%s</span></div>' % k for k in KOLOM)
    s1 = '<p class="wx-sub">%s</p>\n<div class="wx-g"><div class="wx-kol d7 t7">%s</div>%s</div>' % (pengantar.group(1), satu, kolom)
    # tahap 2: kiri hasil dan yang perlu dilengkapi, kanan yang dilewati dan dikenali
    h1 = elemen(dua, r'<h1 class="title"')[2]
    dua = dua.replace(h1, '')
    kanan = ''
    for p in (r'<sc-if value="\{\{ hasSkip \}\}"', r'<section class="hf-card"[^>]*aria-label="Dikenali otomatis"'):
        a, b, e = elemen(dua, p)
        kanan += e
        dua = dua[:a] + dua[b:]
    s2 = '<div class="wx-g"><div class="wx-kol d7 t7">%s</div><div class="wx-kol d5 t5">%s</div></div>' % (dua, kanan)
    s3 = '<div class="wx-tengah">%s</div>' % tiga.replace('<h1 class="title"', '<h2 class="title"').replace('</h1>', '</h2>')
    # export: satu kartu dua kolom
    ek = dalam(elemen(t, r'<sc-if value="\{\{ isExp \}\}"', 0)[2]) if t.index('<sc-if value="{{ isExp }}"') < t.index('</main>') else ''
    a, b, form = elemen(ek, r'<sc-if value="\{\{ exForm \}\}"')
    f = dalam(form)
    x, y, fmt = elemen(f, r'<div role="radiogroup" aria-label="Format"')
    # Jenis export satu baris sendiri di atas, dipisah garis; di bawahnya dua kolom: apa yang ikut, lalu formatnya
    _, k, jenis = elemen(f, r'<div class="hf-toggle"[^>]*aria-label="Jenis export"')
    _, m, ket = elemen(f, r'<span style="font-size: 13px; line-height: 20px; color: var\(--ink-muted\); margin-top: -4px;"')
    jenis = re.sub(r'class="hf-toggle"', 'class="hf-toggle wx-saklar"', jenis, count=1)
    ikut = '<div class="wx-isi"><span class="label wx-muted">Isi file</span><div><sc-for list="{{ exIsi }}" as="r"><div class="wx-kv"><span>{{ r.a }}</span><span>{{ r.b }}</span></div></sc-for></div></div>'
    form = '<sc-if value="{{ exForm }}"><section class="hf-card wx-ek" aria-label="Export"><div class="wx-ek-j">%s<span class="wx-muted">{{ exJenisDesc }}</span></div><div class="wx-ekspor"><div>%s%s</div><div>%s%s</div></div></section></sc-if>' % (jenis, f[m:x], ikut, fmt, f[y:])
    ek = ek[:a] + form + '<div class="wx-tengah wx-ek-hasil">' + ek[b:] + '</div>'
    # toast yang di HP menempel ke footer dilepas ke layar
    a, b, tst = elemen(kaki, r'<sc-if value="\{\{ toastOn \}\}"')
    kaki = kaki[:a] + kaki[b:]
    tst = tst.replace('--toast-bottom: calc(100% + 17px);', '')
    balik = HP.ambil(r'<a class="hf-tap"[^>]*href="\{\{ backHref \}\}"')
    balik = re.sub(r'class="hf-tap"([^>]*?) style="[^"]*"', r'class="wx-back"\1', balik)
    tahap = ('<sc-if value="{{ notS1 }}"><div class="wx-tahap">%s<span style="font-size: 13px; line-height: 20px; font-weight: 600; color: var(--ink-muted);">{{ stageLabel }}</span></div></sc-if>'
             % elemen(t, r'<div style="display: grid; grid-template-columns: repeat\(3')[2])
    arah = re.sub(r'class="hf-toggle"', 'class="hf-toggle wx-saklar"', HP.ambil(r'<div class="hf-toggle"[^>]*aria-label="Arah"'), count=1)
    kep = ('<div class="wx-stick">%s<sc-if value="{{ notS1 }}"><sc-if value="{{ hasBack }}">%s</sc-if></sc-if><header class="wx-head"><h1 class="title wx-h1">{{ judulHal }}</h1></header><sc-if value="{{ isS1 }}">%s</sc-if>%s</div>'
           % ('<sc-if value="{{ isS1 }}"><a class="wx-back" href="@@-Lainnya.dc.html">%sAlat</a></sc-if>' % svg(IKON['kiri'], 16) if uk == 't' else '', balik, arah, tahap))
    badan = kep + '\n<sc-if value="{{ isImp1 }}">%s</sc-if>\n<sc-if value="{{ isS2 }}">%s</sc-if>\n<sc-if value="{{ isS3 }}">%s</sc-if>\n<sc-if value="{{ isExp }}">%s</sc-if>\n<sc-if value="{{ hasFooter }}"><div class="{{ kakiKls }}">%s</div></sc-if>' % (s1, s2, s3, ek, kaki)
    layang = dialog(tst + HP.setelah_nav(), 560)
    js = ganti(HP.js, "theme: this.props.theme ?? 'light',", "theme: this.props.theme ?? 'light', judulHal: stage === 2 && imp ? 'Periksa sebelum disimpan' : 'Import / Export', kakiKls: 'wx-kaki' + ((stage === 3 && imp) || (EXP && EXP[1] === 'done') ? ' wx-tengah wx-kaki-t' : ''),")
    for berkas, judul, mulai in (('Import', 'a · Import / Export · Import', 'belum'), ('Import-File', 'b · Import / Export · File dipilih', 'file'), ('Import-Periksa', 'c · Import / Export · Periksa', 'periksa'), ('Import-Lengkapi', 'd · Import / Export · Lengkapi aset', 'lengkapi'),
                                 ('Import-Selesai', 'e · Import / Export · Import selesai', 'selesai'), ('Import-Export', 'f · Import / Export · Export data lengkap', 'export'), ('Import-Export-Ringkasan', 'g · Import / Export · Export ringkasan', 'export-ringkasan')):
        tulis(berkas, uk, '13.' + judul, HP.css, badan, layang, js, mulai, 'impor')
