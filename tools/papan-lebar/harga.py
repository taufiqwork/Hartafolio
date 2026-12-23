from inti import *

HP = Hp('Usulan-Harga-Aset-A-Utama')


def buat(uk):
    t = HP.t
    chips = rapi(HP.ambil(r'<div style="display: flex; flex-wrap: nowrap; gap: 8px;[^"]*" role="group" aria-label="Jenis aset"'))
    chips = re.sub(r' style="[^"]*"', ' class="wx-chips"', chips, count=1)
    saklar = ganti(HP.ambil(r'<div class="hf-toggle hf-ha-saklar"'), 'hf-toggle hf-ha-saklar', 'hf-toggle hf-ha-saklar wx-saklar')
    segar = HP.ambil(r'<div class="hf-ha-segar"')
    lama = HP.ambil(r'<div class="hf-ha-lama"')
    daftar = HP.ambil(r'<sc-for list="\{\{ hGroups \}\}"')
    daftar = ganti(daftar, '<button type="button" class="{{ r.kls }}"', '<button type="button" aria-current="{{ r.kini }}" class="{{ r.kls }}"')
    tambah = '<button class="hf-btn hf-btn-primary" type="button" onClick="{{ ctaOn }}" style="min-height: 44px;">%s{{ ctaLabel }}</button>' % svg(_plus, 20)
    form = HP.ambil(r'<section class="hf-sheet hf-sheet-flush" role="dialog" aria-label="\{\{ sTitle \}\}"')
    kiri = '<div class="wx-kol wx-ha d6 t6">\n<sc-if value="{{ hasStatus }}">%s</sc-if><sc-if value="{{ stale }}">%s</sc-if>\n%s\n<sc-if value="{{ noRows }}"><p class="hf-ha-kosong">Belum ada aset di jenis ini.</p></sc-if></div>' % (segar, lama, daftar)
    badan = kepala('Harga aset', tambah, ('Alat', 'Lainnya') if uk == 't' else None, '<div class="wx-bilah">%s%s</div>' % (chips, saklar)) + '\n<div class="wx-g">\n%s\n<div class="d6 t6 wx-lengket">%s</div>\n</div>' % (kiri, panel(form))
    layang = t[t.rindex('</footer></sc-if>') + 17:t.rindex('</div>')].strip()
    layang = dialog(layang)
    js = ganti(HP.js, '(T[m] || 0)', '(T[m] === undefined ? 10 : T[m])')
    js = ganti(js, 'return Object.assign({}, this.renderVals0(), {', "return Object.assign({}, this.renderVals0(), { pn: this.renderVals0(true),")
    js = ganti(js, """renderVals0() {
    const st = this.state || {};""", """renderVals0(tetap) { // tetap: isi panel kanan, selalu formulir aset yang terpilih
    const st = Object.assign({}, this.state || {}, tetap ? { sheet: 'ubah', toast: '' } : {});""")
    js = ganti(js, 'sheetOn: !!S', "sheetOn: !!S && sheetId !== 'ubah'")
    js = ganti(js, 'return { n: x[0], s: isi', "return { kini: String(o.i === sel), n: x[0], s: isi")
    for berkas, judul, mulai in (('Harga-Aset', 'a · Harga aset · Utama', 'default'), ('Harga-Aset-Ubah', 'b · Harga aset · Aset dengan harga otomatis', 'ubah-otomatis'), ('Harga-Aset-Belum', 'c · Harga aset · Semua aset, belum dimiliki', 'ubah-belum'),
                                 ('Harga-Aset-Offline', 'd · Harga aset · Tidak terhubung', 'offline'), ('Harga-Aset-Tambah', 'e · Harga aset · Tambah aset', 'tambah'), ('Harga-Aset-Tersimpan', 'f · Harga aset · Tersimpan', 'harga-tersimpan')):
        tulis(berkas, uk, '04.' + judul, HP.css, badan, layang, js, mulai, 'harga')


_plus = '<path d="M5 12h14"></path><path d="M12 5v14"></path>'
