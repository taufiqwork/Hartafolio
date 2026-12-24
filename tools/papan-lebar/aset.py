from inti import *

HP = Hp('03-Aset')
WARNA = "['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)', 'var(--chart-more)', 'color-mix(in srgb, var(--chart-2) 45%, var(--surface-raised))']"


# Rincian aset = dompet: sakunya muncul di tempatnya, lalu kartu aset (warna jenisnya) ditarik keluar dari saku itu; pemilik dan tombolnya di badan dompet.
# {{ k.* }} = satu kartu; saat pindah aset, kartu lama (is-lama) masih ada sampai selesai masuk saku.
KARTU = ('<div class="wx-dp-k"><sc-for list="{{ kartu }}" as="k"><sc-if value="{{ k.ada }}"><div class="wx-panel wx-kartu {{ k.cls }}" style="--kw: {{ k.wn }}; --ki: {{ k.wt }};" aria-hidden="{{ k.lama }}">'
         '<div class="wx-kartu-a"><span class="wx-kartu-ik">%s</span><span class="wx-rk-t"><span class="heading">{{ k.dT }}</span><span>{{ k.dS }}</span></span>%s</div>'
         '<div class="wx-kartu-n"><span>Nilai</span><b>{{ k.dV }}</b><span>{{ k.dU }}<sc-if value="{{ k.dAdaDari }}"> · {{ k.dDari }}</sc-if></span></div>'
         '<div class="wx-kartu-b"><div><span>Jumlah</span><b>{{ k.dQ }}</b></div><div><span>Harga sekarang<sc-if value="{{ k.dAda }}"> · {{ k.dC }}</sc-if></span><sc-if value="{{ k.dPerlu }}"><b>Perlu diisi</b></sc-if><sc-if value="{{ k.dAda }}"><b>{{ k.dP }}<small>{{ k.dPS }}</small></b></sc-if></div></div>'
         '</div></sc-if></sc-for></div>')


def buat(uk):
    chips = HP.ambil(r'<div style="display: flex; flex-wrap: wrap; gap: 8px;" role="group" aria-label="Anggota"')
    tombol = HP.ambil(r'<a class="hf-btn hf-btn-sm" href="14-Harga-Aset')
    lokasi = HP.ambil(r'<div class="hf-select" style="position: relative; z-index: \{\{ zLok \}\}')
    catatan = HP.ambil(r'<a href="14-Harga-Aset-2h-Isi-Harga.dc.html" style="display: grid')
    catatan = re.sub(r' style="display: grid[^"]*"', ' class="wx-catatan"', catatan, count=1)
    catatan = ganti(catatan, '14-Harga-Aset-2h-Isi-Harga', '@@-Harga-Aset-Isi')
    ikon = re.search(r'<svg.*?</svg>', HP.ambil(r'<header style="display: grid; grid-template-columns: 40px'), re.S).group(0)
    saldo = HP.ambil(r'<button type="button" class="hf-card" aria-haspopup="dialog"')
    saldo = saldo.replace('padding: 12px 16px;', 'padding: 16px 24px;')
    kosong = ganti(HP.ambil(r'<section class="hf-card"[^>]*aria-label="Belum ada aset"'), 'hf-btn-primary hf-btn-block', 'hf-btn-primary').replace('style="padding: 24px 16px; gap: 12px; justify-items: center; text-align: center;"', '').replace('class="hf-card"', 'class="hf-card wx-kosong"')
    kaki = HP.ambil(r'<p style="margin: 0; text-align: center; font-size: 13px')
    ringkas = ('<sc-if value="{{ hasRows }}"><section class="hf-card" aria-label="Ringkasan aset" style="gap: 16px;"><div class="wx-2"><span class="hf-total-label">{{ count }} posisi</span><span class="amount-lg">{{ total }}</span><small style="font-size: 13px; line-height: 20px;">{{ totalU }}</small></div>'
               '<div class="wx-batang" role="img" aria-label="Pembagian menurut jenis aset"><sc-for list="{{ groups }}" as="g"><span style="flex: {{ g.fx }} 1 0; background: {{ g.wn }};"></span></sc-for></div>'
               '<div class="wx-ket"><sc-for list="{{ groups }}" as="g"><span><i style="background: {{ g.wn }};"></i>{{ g.k }} <b>{{ g.ps }}</b></span></sc-for></div></section></sc-if>')
    tabel = ('<sc-if value="{{ hasRows }}"><section class="hf-card wx-tabel" aria-label="Daftar aset"><div class="wx-th ka"><span class="wx-anak">Aset</span><span class="hanya-pc">Pemilik</span><span class="wx-r">Jumlah</span><span class="wx-r">Harga sekarang</span><span class="wx-porsi-j">Porsi<span class="hanya-pc"> di jenisnya</span></span><span class="wx-r">Nilai</span><span></span></div>'
             '<sc-for list="{{ groups }}" as="g"><section aria-label="{{ g.k }}"><header class="wx-kel ka2"><span class="wx-kel-n"><span style="background: {{ g.tint }}; color: {{ g.ink }};">' + ikon + '</span><span>{{ g.k }}<span class="wx-pil">{{ g.share }}</span></span></span><span class="wx-num">{{ g.v }}</span><span></span></header>'
             '<sc-for list="{{ g.rows }}" as="r"><button type="button" class="wx-brs wx-tr ka" aria-current="{{ r.kini }}" onClick="{{ r.on }}"><span class="wx-2 wx-anak"><span class="wx-brs-n">{{ r.a }}</span><small>{{ r.l }}<span class="hanya-tb"> · {{ r.wp }}</span></small></span>'
             '<span class="wx-milik hanya-pc"><span class="wx-av" aria-hidden="true"><sc-for list="{{ r.av }}" as="m"><span style="--mc: {{ m.c }};">{{ m.t }}</span></sc-for></span><span class="wx-sel">{{ r.wm }}</span></span><span class="wx-ang">{{ r.wq }}</span>'
             '<span class="wx-ang"><sc-if value="{{ r.perlu }}"><span class="hf-badge hf-badge-loss">Perlu diisi</span></sc-if><sc-if value="{{ r.ada }}"><span class="wx-2"><span>{{ r.wh }}<small>{{ r.ws }}</small></span><span class="{{ r.wdc }}">{{ r.wd }}</span></span></sc-if></span>'
             '<span class="wx-porsi"><sc-if value="{{ r.ada }}"><i aria-hidden="true"><b style="width: {{ r.bw }}; background: {{ g.wn }};"></b></i><span>{{ r.bp }}</span></sc-if></span>'
             '<span class="wx-2 wx-num">{{ r.wv }}<small>{{ r.u }}</small></span>' + svg(IKON['kanan'], 16, ' style="color: var(--ink-muted);"') + '</button></sc-for></section></sc-for></section></sc-if>')
    bilah = '<sc-if value="{{ hasRows }}"><div class="wx-bilah">%s%s</div></sc-if>' % (chips, lokasi)
    badan = kepala('Aset', '<sc-if value="{{ hasRows }}">%s</sc-if>' % tombol) + '\n' + '\n'.join([ringkas, '<sc-if value="{{ hasRows }}">%s</sc-if>' % catatan, bilah, tabel, '<sc-if value="{{ adaSaldo }}">%s</sc-if>' % saldo, '<sc-if value="{{ hasRows }}">%s</sc-if>' % kaki, '<sc-if value="{{ empty }}">%s</sc-if>' % kosong])
    layang = HP.setelah_nav()
    a, b, sh = elemen(layang, r'<section class="hf-sheet[^"]*"[^>]*aria-label="Rincian ')
    ambil = lambda pola: elemen(sh, pola)[2]
    pilih = ambil(r'<sc-if value="\{\{ dSaring \}\}"')
    milik = ganti(ambil(r'<div style="display: flex; flex-direction: column; gap: 8px;"><span class="label" style="color: var\(--ink-muted\);">\{\{ dJ'), ' gap: 8px;', '')
    atur = ganti(ambil(r'<a class="hf-btn hf-btn-outline hf-btn-block"'), 'hf-btn-outline', 'hf-btn-on-ink')
    dompet = ('<section class="wx-gantung wx-dompet hf-sheet hf-sheet-flush" role="dialog" aria-label="Rincian {{ dT }}"><div class="wx-dp"><span class="wx-dp-b" aria-hidden="true"></span>%s<div class="wx-panel wx-saku"><div class="wx-saku-i"><div class="wx-db">%s%s</div></div>%s</div></div></section>'
              % (KARTU % (re.sub('g.icon', 'k.dIk', ikon), tombol_tutup('dClose')), pilih, milik, atur))
    latar = '<div class="hf-scrim" onClick="{{ dClose }}"></div>'
    layang = ganti(layang[:a] + '@@DOMPET@@' + layang[b:], latar, '')
    layang = ganti(dialog(bening(layang, 'closeLok'), 520), '@@DOMPET@@', dompet)
    js = ganti(HP.js, 'perlu: r[5] === null, ada:', """wp: r[3], wm: r[3].replace('Milik ', ''), av: (r[6] || [r[3]]).map(m => ({ t: INI(m), c: 'var(--chart-' + (MEM.indexOf(m) + 1) + ')' })), wq: r[4], wh: HG[r[0]][1], ws: HG[r[0]][2], wd: PNH(HG[r[0]][3]), wdc: DCL(HG[r[0]][3]), wv: r[5] === null ? '—' : jt(r[5]), perlu: r[5] === null, ada:""")
    js = ganti(js, 'rs[0][5] === null ? null : sum(rs.map(x => x[5]))]);', 'rs[0][5] === null ? null : sum(rs.map(x => x[5])), rs.map(x => x[3])]);')
    js = ganti(js, 'const sum = a =>', """const INI = m => /[ .]/.test(m) ? m.split(/[ .]+/).map(w => w[0]).join('').slice(0, 2).toUpperCase() : m.slice(0, 2), PNH = t => t.replace(/^\\+(?!0,0%)/, '↑ +').replace(/^−/, '↓ −'), DCL = t => 'hf-delta ' + (/^\\+/.test(t) ? 'hf-delta-up' : /^−/.test(t) ? 'hf-delta-down' : 'hf-delta-flat');
    const sum = a =>""")
    js = ganti(js, "'% dari total'; });", "'% dari total'; });\n    groups.forEach((g, i) => { g.fx = Math.max(g.gv / all * 100, 1.2).toFixed(1); g.ps = g.share.replace(' dari total', ''); g.wn = " + WARNA + "[i]; g.wt = ['var(--on-brand)', 'var(--on-gold)', 'var(--on-gold)', 'var(--surface-raised)'][i] || 'var(--on-gold)'; g.rows.forEach(r => { const p = r.ada && g.gv ? r.num / g.gv * 100 : 0; r.bw = Math.max(p, 2).toFixed(1) + '%'; r.bp = p && p < 1 ? '< 1%' : Math.round(p) + '%'; }); });")
    # Rincian mengikuti saringan yang sedang dipakai: hitungannya sama dengan board HP.
    js = ganti(js, 'const psn = p =>', 'groups.forEach(g => g.rows.forEach(r => { r.kini = String(r.a === dt); }));\n    const DG = dt ? groups.find(g => g.rows.some(r => r.a === dt)) : null;\n    const psn = p =>')
    # Klik aset lain saat dompet terbuka = ganti kartu, tanpa menutup dulu. "ke" menghitung kartu, "lama" = aset yang kartunya sedang masuk saku.
    js = ganti(js, 'renderVals0() {', 'renderVals0(dtP, semP) {')
    js = ganti(js, 'const st = this.state || {};\n    const MEM', 'const st = dtP ? Object.assign({}, this.state, { dt: dtP, semua: semP }) : this.state || {};\n    const MEM')
    js = ganti(js, 'on: () => this.setState({ dt: r[0], semua: false }), a: r[0]', "on: () => { if (r[0] !== dt) this.setState({ dt: r[0], semua: false, lama: dt, lamaSemua: !!st.semua, ke: (st.ke || 0) + 1 }); }, a: r[0]")
    js = ganti(js, 'return Object.assign({}, this.renderVals0(), {', """const st = this.state || {}, ke = st.ke || 0, b = this.renderVals0(), l = ke && st.lama ? this.renderVals0(st.lama, st.lamaSemua) : null;
    const kartu = Array.from({ length: ke + 1 }, (_, i) => i === ke && b.dOn ? { ...b, ada: true, lama: 'false', cls: 'is-baru lbr-' + i + (l ? ' is-ganti ke-' + ke % 2 : '') } : i === ke - 1 && l ? { ...l, ada: true, lama: 'true', cls: 'is-lama lbr-' + i } : { ada: false });
    return Object.assign({}, b, { kartu,""")
    js = ganti(js, 'dJ: DO.length === 1', "dIk: DG ? DG.icon : [], wn: DG ? DG.wn : '', wt: DG ? DG.wt : '', luar: e => { if (dt && !e.target.closest('.hf-sheet,.wx-brs')) this.setState({ dt: null }); }, dJ: DO.length === 1")
    js = ganti(js, "dC: H && H[3] ? H[3] +", "dC: H && H[3] ? PNH(H[3]) +")
    for berkas, judul, mulai in (('Aset', 'a · Aset · Utama', 'default'), ('Aset-Rincian', 'b · Aset · Rincian', 'rincian'), ('Aset-Pilih-Saldo', 'c · Aset · Pilih aset untuk saldo awal', 'pilih-saldo'), ('Aset-Kosong', 'd · Aset · Kosong', 'kosong'),
                                 ('Aset-Rincian-Satu', 'e · Aset · Rincian saat disaring ke Azlan', 'rincian-satu')):
        tulis(berkas, uk, '03.' + judul, HP.css, badan, layang, js, mulai, 'aset', kosong=mulai == 'kosong', luar=True)
