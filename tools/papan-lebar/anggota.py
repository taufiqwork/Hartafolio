from inti import *
from isian import JS as ISIAN_JS, css, jadi_kertas, tanya, tirai

HP = Hp('12-Anggota')
LK = Hp('13-Lokasi')


def gabung_js():
    """Dua daftar di satu halaman: aturan Anggota dan Lokasi dipakai bersama; form yang terbuka mengikuti daftar yang diklik."""
    js = HP.js
    a = LK.js.index('CFG(m) {')
    b = LK.js.index('class Component')
    lok = LK.js[LK.js.rindex('\n', 0, a) + 1:b].replace('CFG(m)', 'CFG_LOKASI(m)', 1)
    js = ganti(js, 'class Component', lok + 'class Component')
    js = ganti(js, """  renderVals() {
    const st = this.state || {};
    const mulai = this.props.mulai ?? 'default';
    const C = CFG(mulai);""", """  renderVals() {
    const st = this.state || {}, m0 = this.props.mulai ?? 'default', awalL = m0.startsWith('lokasi-');
    const sisi = st.sisi === undefined ? (awalL ? 'l' : 'a') : st.sisi;
    const A = this.isiDaftar('a', awalL ? 'default' : m0), L = this.isiDaftar('l', awalL ? m0.slice(7) : 'default');
    const pakai = (V, s) => V.groups.map(g => Object.assign({}, g, { rows: g.rows.map(r => Object.assign({}, r, { on: () => { this.setState({ sisi: s }); r.on(); } })) }));
    const buka = sisi === 'l' ? L : A;
    return Object.assign({}, buka, BUANG(this, buka.fmOn, false, () => buka.fmClose()), { grupA: pakai(A, 'a').map(g => Object.assign(g, { rows: g.rows.map(r => Object.assign(r, { av: [AV(r.a)] })) })), grupL: pakai(L, 'l'), introA: A.intro, introL: L.intro, ctaA: A.ctaLabel, ctaL: L.ctaLabel, tambahA: () => { this.setState({ sisi: 'a' }); A.ctaOn(); }, tambahL: () => { this.setState({ sisi: 'l' }); L.ctaOn(); } });
  }
  isiDaftar(sisi, mulai) {
    const st = this.state || {};
    const C = sisi === 'l' ? CFG_LOKASI(mulai) : CFG(mulai);""")
    return ganti(js, 'class Component', AV_JS + ISIAN_JS + 'class Component')


def buat(uk):
    plus = svg('<path d="M5 12h14"></path><path d="M12 5v14"></path>', 20)
    daftar = HP.ambil(r'<div class="hf-card" style="padding: 0 16px; gap: 0;">')

    def kolom(nama, g, intro, cta, on):
        d = dalam(daftar)
        if g == 'grupA':  # avatar yang sama dengan Aset, Riwayat, dan Laporan
            a, b, tb = elemen(d, r'<button type="button" class="hf-detail"')
            tb = ganti(tb, 'grid-template-columns: minmax(0, 1fr) auto 16px;', 'grid-template-columns: auto minmax(0, 1fr) auto 16px;')
            i = tb.index('>') + 1
            d = d[:a] + tb[:i] + avatar('r.av') + tb[i:] + d[b:]
        return ('<section class="hf-card wx-daftar d6 t6" aria-label="%s" style="gap: 0; align-content: start;"><div class="wx-al-kop" style="padding: 20px 0 12px;"><span class="heading">%s</span><span class="caption" style="color: var(--ink-muted);">{{ %s }}</span></div>'
                '<sc-for list="{{ %s }}" as="g">%s</sc-for><div class="wx-al-aksi"><button class="hf-btn hf-btn-primary" type="button" onClick="{{ %s }}">%s{{ %s }}</button></div></section>'
                % (nama, nama, intro, g, d.replace('{{ r.bt }}', '1px solid var(--line)'), on, plus, cta))
    badan = kepala('Anggota dan lokasi', '', ('Alat', 'Lainnya') if uk == 't' else None) + '\n<div class="wx-g wx-rata">\n%s\n%s\n</div>' % (
        kolom('Anggota', 'grupA', 'introA', 'ctaA', 'tambahA'), kolom('Lokasi', 'grupL', 'introL', 'ctaL', 'tambahL'))
    # Tambah dan ubah = kertas jepit; pertanyaan hapus tetap dialog di tengah
    layang = jadi_kertas(ganti(dialog(HP.setelah_nav(), 520), '<div class="hf-scrim" onClick="{{ fmClose }}"></div>', tirai()), '{{ fmTitle }}') + tanya(' is-kecil')
    js = gabung_js()
    for berkas, judul, mulai in (('Anggota', 'a · Anggota dan lokasi · Utama', 'default'), ('Anggota-Tambah', 'b · Anggota dan lokasi · Tambah anggota', 'tambah'), ('Anggota-Ubah-Lokasi', 'c · Anggota dan lokasi · Ubah lokasi', 'lokasi-ubah')):
        tulis(berkas, uk, '14.' + judul, HP.css, badan, layang, js, mulai, 'anggota', css_tambah=css('anggota', uk))
