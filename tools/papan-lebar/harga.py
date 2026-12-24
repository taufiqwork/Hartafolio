from inti import *
from inti import _p
from isian import JS as ISIAN_JS, css, jadi_kertas, tanya, tirai

HP = Hp('14-Harga-Aset')
_plus = '<path d="M5 12h14"></path><path d="M12 5v14"></path>'
CEK = '<sc-if value="{{ r.cek }}"><span class="hf-ha-cek" role="img" aria-label="dimiliki">%s</span></sc-if>' % svg('<path d="M20 6 9 17l-5-5"></path>', 11).replace('stroke-width="2"', 'stroke-width="3"')
PENA = svg(_p('M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z', 'm15 5 4 4'), 12)

# Satu tabel selebar halaman, bentuknya sama dengan tabel Aset. Formulir dibuka di label harga saat sebuah aset dipilih.
TABEL = ('<section class="hf-card wx-tabel wx-tabel-ha" aria-label="Daftar harga aset"><div class="wx-th kp"><span class="wx-anak">Aset</span><span class="hanya-pc">Sumber harga</span><span>Tren</span><span class="wx-r">24 jam</span><span class="wx-r">Harga satuan</span><span></span></div>'
         '<sc-for list="{{ hGroups }}" as="g"><section aria-label="{{ g.t }}"><sc-if value="{{ g.hasT }}"><header class="wx-kel ka2"><span class="wx-kel-n"><span style="background: {{ g.tint }}; color: {{ g.ink }};"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" width="18" height="18"><sc-for list="{{ g.icon }}" as="ic"><path d="{{ ic.d }}"></path></sc-for></svg></span><span>{{ g.t }}<span class="wx-pil">{{ g.jml }}</span></span></span><span></span><span></span></header></sc-if>'
         '<sc-for list="{{ g.rows }}" as="r"><button type="button" class="wx-brs wx-tr kp" aria-current="{{ r.kini }}" onClick="{{ r.on }}"><span class="wx-2 wx-anak"><span class="wx-brs-n"><span class="hf-ha-nama">{{ r.n }}' + CEK + '</span></span><small>{{ r.sub }}<span class="hanya-tb">{{ r.sumT }}</span></small></span>'
         '<span class="wx-sumber hanya-pc"><sc-if value="{{ r.isi }}">' + PENA + '</sc-if>{{ r.sum }}</span>'
         '<span class="wx-tren"><sc-if value="{{ r.tren }}"><svg viewBox="0 0 52 20" preserveAspectRatio="none" aria-hidden="true" style="color: {{ r.col }};"><polygon points="{{ r.luas }}" fill="currentColor" opacity=".1"></polygon><polyline points="{{ r.pts }}" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"></polyline></svg></sc-if></span>'
         '<span class="wx-r"><sc-if value="{{ r.hasCh }}"><span class="{{ r.pil }}">{{ r.panah }}{{ r.ch }}</span></sc-if></span>'
         '<span class="wx-2 wx-num"><sc-if value="{{ r.perlu }}"><span class="hf-badge hf-badge-loss">Perlu diisi</span></sc-if><sc-if value="{{ r.ada }}"><span>{{ r.p }}<span class="hf-ha-per">{{ r.per }}</span></span></sc-if><small>{{ r.us }}</small></span>'
         + svg(IKON['kanan'], 16, ' style="color: var(--ink-muted);"') + '</button></sc-for></section></sc-for></section>')


def buat(uk):
    t = HP.t
    chips = rapi(HP.ambil(r'<div style="display: flex; flex-wrap: nowrap; gap: 8px;[^"]*" role="group" aria-label="Jenis aset"'))
    chips = re.sub(r' style="[^"]*"', ' class="wx-chips"', chips, count=1)
    saklar = ganti(HP.ambil(r'<div class="hf-toggle hf-ha-saklar"'), 'hf-toggle hf-ha-saklar', 'hf-toggle hf-ha-saklar wx-saklar')
    segar = HP.ambil(r'<div class="hf-ha-segar"')
    lama = HP.ambil(r'<div class="hf-ha-lama"')
    HP.ambil(r'<sc-for list="\{\{ hGroups \}\}"')
    tambah = '<button class="hf-btn hf-btn-primary" type="button" onClick="{{ ctaOn }}" style="min-height: 44px;">%s{{ ctaLabel }}</button>' % svg(_plus, 20)
    badan = kepala('Harga aset', tambah, ('Alat', 'Lainnya') if uk == 't' else None, '<div class="wx-bilah">%s%s</div>' % (chips, saklar))
    badan += '\n<sc-if value="{{ hasStatus }}">%s</sc-if><sc-if value="{{ stale }}">%s</sc-if>\n%s\n<sc-if value="{{ noRows }}"><p class="hf-ha-kosong">Belum ada aset di jenis ini.</p></sc-if>' % (segar, lama, '<sc-if value="{{ adaBaris }}">%s</sc-if>' % TABEL)
    layang = dialog(t[t.rindex('</footer></sc-if>') + 17:t.rindex('</div>')].strip())
    # Formulir aset = label harga yang menggantung dari garis judul; tambah, hapus, dan konfirmasi = dialog di tengah.
    a, b, sh = elemen(layang, r'<sc-if value="\{\{ sheetOn \}\}"')
    isi = elemen(sh, r'<section class="wx-dlg')[2]
    isi = isi[isi.index('</button>') + 9:isi.rindex('</section>')].strip()
    # Isian pendek berdampingan (Nama dan Satuan, atau Jenis dan Satuan) supaya formulirnya muat dalam satu label
    isi = ganti(isi, '<sc-for list="{{ sFields }}" as="f" hint-placeholder-count="1"><div style="', '<sc-for list="{{ sFields }}" as="f" hint-placeholder-count="1"><div class="{{ f.paruh }}" style="')
    layang = layang[:a] + '<sc-if value="{{ sheetUbah }}">%s</sc-if>' % gantung('label', '{{ sTitle }}', 'closeSheet', isi) + ganti(sh, '{{ sheetOn }}', '{{ sheetLain }}') + \
        jadi_kertas(ganti(ganti(sh, '{{ sheetOn }}', '{{ sheetTambah }}'), '<div class="hf-scrim" onClick="{{ closeSheet }}"></div>', tirai('closeSheet')), '{{ sTitle }}', 'closeSheet', 'label', 'wx-lb-baru') + layang[b:]
    # Aset baru yang diisi sendiri = label harga yang masih kosong
    layang = jadi_kertas(ganti(layang, '<div class="hf-scrim" onClick="{{ fmClose }}"></div>', tirai()), '{{ fmTitle }}', jenis='label', kelas='wx-lb-baru') + tanya(' is-kecil')
    js = ganti(HP.js, 'sheetOn: !!S', "sheetUbah: !!S && sheetId === 'ubah', sheetTambah: !!PK && sheetId !== 'ubah', sheetLain: !!S && !PK && sheetId !== 'ubah', ...BUANG(this, !!FMc, false, () => FMc.onClose()), luar: e => { if (sheetId === 'ubah' && !e.target.closest('.hf-sheet,.wx-brs,.hf-btn')) this.setState({ sheet: null }); }")
    js = ganti(js, 'sFields: fmapAll((S && S.fields) || [])', "sFields: (sheetId === 'ubah' ? (f => f.some(x => x.isSeg) ? [f[0], f[f.length - 1], ...f.slice(1, -1)].map((x, i) => ({ ...x, paruh: i < 2 ? 'is-paruh' : '' })) : f.map((x, i) => ({ ...x, paruh: i ? 'is-paruh' : '' })))(fmapAll((S && S.fields) || [])) : fmapAll((S && S.fields) || []))")
    js = ganti(js, 'return { n: x[0], s: isi', """const kini = String((st.sheet === undefined ? this0 : st.sheet) === 'ubah' && o.i === sel), sum = isi ? 'Diisi sendiri · ' + x[5].replace('diisi ', '') : src[src.length - 1].replace(/^(harga|kurs) /, '');
        return { kini, sub: inf[0] || src[0], sum: sum[0].toUpperCase() + sum.slice(1), sumT: ' · ' + sum, panah: up ? '↑ ' : dn ? '↓ ' : '', pil: 'wx-ubah ' + (stale ? '' : dn ? 'is-turun' : up ? 'is-naik' : ''), luas: t ? t[1].map((v, k) => (k * 52 / 7).toFixed(1) + ',' + (v * 1.7 + 1.5).toFixed(1)).join(' ') + ' 52,20 0,20' : '', n: x[0], s: isi""")
    js = ganti(js, "icon: IK[g.t].map(d => ({ d })), rows:", "jml: g.L.length + ' aset', tint: g.L === need1 || g.t === 'Emas' || g.t === 'Perak' ? 'var(--gold-soft)' : 'var(--brand-soft)', icon: IK[g.t].map(d => ({ d })), rows:")
    js = ganti(js, "n: 'Aset tersembunyi', s:", "kini: 'false', sub: 'Tidak muncul di daftar dan pilihan Catat', sum: '', sumT: '', panah: '', pil: '', luas: '', n: 'Aset tersembunyi', s:")
    js = ganti(js, 'return { hGroups: G,', 'return { hGroups: G, adaBaris: G.length > 0,')
    js = ganti(js, 'class Component', ISIAN_JS + 'class Component')
    for berkas, judul, mulai in (('Harga-Aset', 'a · Harga aset · Utama', 'default'), ('Harga-Aset-Ubah', 'b · Harga aset · Aset dengan harga otomatis', 'ubah-otomatis'), ('Harga-Aset-Isi', 'c · Harga aset · Isi harga yang kosong', 'isi-harga'),
                                 ('Harga-Aset-Belum', 'd · Harga aset · Semua aset, belum dimiliki', 'ubah-belum'), ('Harga-Aset-Offline', 'e · Harga aset · Tidak terhubung', 'offline'), ('Harga-Aset-Tambah', 'f · Harga aset · Tambah aset', 'tambah'),
                                 ('Harga-Aset-Tersimpan', 'g · Harga aset · Tersimpan', 'harga-tersimpan')):
        tulis(berkas, uk, '04.' + judul, HP.css, badan, layang, js, mulai, 'harga', luar=True, css_tambah=css('harga', uk))
