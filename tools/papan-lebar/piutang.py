from inti import *

HP = Hp('18-Piutang')


def buat(uk):
    t = HP.t
    catat = ganti(HP.ambil(r'<button class="hf-btn hf-btn-sm"[^>]*aria-label="Catat piutang baru"'), 'class="hf-btn hf-btn-sm"', 'class="hf-btn hf-btn-primary"')
    catat = catat.replace('style="flex: none;"', 'style="flex: none; min-height: 44px;"').replace('Catat</button>', 'Catat piutang</button>')
    total = HP.ambil(r'<section class="hf-card"[^>]*aria-label="Total piutang"')
    saring = HP.ambil(r'<div [^>]*aria-label="Status"')
    baris = ganti(HP.ambil(r'<sc-if value="\{\{ hasRows \}\}"'), '<div class="hf-card" style="padding: 0 16px; gap: 0;">', '<div class="hf-card wx-daftar wx-pt" style="gap: 0; overflow: hidden;">')
    baris = re.sub(r'<button type="button" class="hf-detail"', '<button type="button" aria-current="{{ r.kini }}" class="hf-detail"', baris, count=1)
    if 'r.kini' not in baris:
        raise SystemExit('baris piutang berubah')
    nihil = ganti(HP.ambil(r'<section class="hf-card"[^>]*aria-label="Belum ada piutang"'), 'hf-btn-primary hf-btn-block', 'hf-btn-primary')
    nihil = re.sub(r'class="hf-card" style="[^"]*"', 'class="hf-card wx-kosong"', nihil, count=1)
    ket = re.search(r'<p style="[^"]*">Piutang dicatat untuk aset yang dipinjamkan.*?</p>', t, re.S).group(0).replace('text-align: center;', '')
    # rincian peminjam = panel kanan
    nilai = HP.ambil(r'<section class="hf-card"[^>]*aria-label="Nilai sisa"')
    nilai = re.sub(r'<section class="hf-card" style="gap: 4px;"', '<section class="wx-pn-blok"', nilai)
    a, b, lencana = elemen(nilai, r'<div style="margin-top: 8px;')
    nilai = nilai[:a] + nilai[b:]
    cat_b = HP.ambil(r'<span class="caption" style="color: var\(--ink-muted\);">\{\{ d.bNote \}\}')
    telat = HP.ambil(r'<sc-if value="\{\{ d.hasLate \}\}"')
    blok = lambda label: HP.ambil(r'<section style="[^"]*" aria-label="' + label + '"').replace('<div class="hf-card" style="padding: 4px 16px; gap: 0;">', '<div class="wx-pn-daftar">')
    zakat = re.search(r'<p style="[^"]*">\{\{ d.zakat \}\}</p>', t).group(0).replace('text-align: center;', '')
    panel_ = ('<sc-if value="{{ isDetail }}"><section class="wx-panel" aria-label="Rincian {{ d.n }}"><div class="wx-panel-b"><div class="wx-pn-blok"><div class="wx-pn-kop"><span class="heading">{{ d.n }}</span><span class="{{ d.bcls }}">{{ d.b }}</span></div>%s</div>\n%s\n%s\n%s\n%s\n%s</div>'
              '<sc-if value="{{ showCta }}"><div class="wx-df"><button class="hf-btn hf-btn-primary hf-btn-block" type="button" onClick="{{ openPay }}">Catat cicilan diterima</button><button class="hf-btn hf-btn-ghost hf-btn-block" type="button" onClick="{{ openPlan }}">Ubah rencana pelunasan</button></div></sc-if></section></sc-if>'
              % (cat_b, nilai, telat, blok('Rincian'), blok('Jadwal'), zakat))
    if t.count('Catat cicilan diterima</button>') != 1 or t.count('Ubah rencana pelunasan</button>') != 1:
        raise SystemExit('tombol piutang di HP berubah')
    badan = kepala('Piutang', catat, ('Alat', 'Lainnya') if uk == 't' else None)
    badan += '\n<div class="wx-g">\n<div class="wx-kol {{ lebarKiri }}">\n%s\n%s\n%s\n<sc-if value="{{ isEmpty }}">%s</sc-if>\n%s\n</div>\n<div class="d6 t6 wx-lengket">%s</div>\n</div>' % (total, saring, baris, nihil, ket, panel_)
    layang = dialog(HP.setelah_nav(), 560)
    js = ganti(HP.js, "isList: view === 'list', isDetail: view === 'detail', d,", "isList: true, isDetail: items.length > 0, lebarKiri: items.length > 0 ? 'd6 t6' : '', d,")
    js = ganti(js, "showCta: view === 'detail' && !done && !sheetOn", 'showCta: !done')
    js = ganti(js, "on: () => setS({ view: 'detail', sel: it.id })", "kini: String(it.id === sel), on: () => setS({ view: 'detail', sel: it.id })")
    for berkas, judul, mulai in (('Piutang', 'a · Piutang · Utama', 'daftar'), ('Piutang-Tambah', 'b · Piutang · Catat piutang', 'tambah-cicil'), ('Piutang-Cicilan', 'c · Piutang · Catat cicilan diterima', 'cicilan'), ('Piutang-Kosong', 'd · Piutang · Belum ada', 'kosong')):
        tulis(berkas, uk, '16.' + judul, HP.css, badan, layang, js, mulai, 'piutang', kosong=mulai == 'kosong')
