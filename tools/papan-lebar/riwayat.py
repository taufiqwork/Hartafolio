from inti import *

HP = Hp('05-Riwayat')


def buat(uk):
    t = HP.t
    cari = re.sub(r'<label for="cari"', '<label for="cari" class="wx-cari"', HP.ambil(r'<label for="cari"'))
    chips = HP.ambil(r'<sc-for list="\{\{ chips \}\}"')
    bilah = '<sc-if value="{{ hasAny }}"><div class="wx-bilah">%s<div class="wx-chips" role="group" aria-label="Saring">%s</div></div></sc-if>' % (cari, chips)
    ikon = re.search(r'<svg.*?</svg>', HP.ambil(r'<div class="hf-detail[^"]*"[^>]*tabindex="0"'), re.S).group(0)
    terhapus = HP.ambil(r'<button type="button" onClick="\{\{ openDel \}\}"')
    # Dikelompokkan per bulan; tanggal jadi blok besar di kiri, transaksi hari itu di kanannya.
    tabel = ('<sc-if value="{{ adaBaris }}"><section class="hf-card wx-tabel wx-riwayat" aria-label="Daftar transaksi"><div class="wx-th kr"><span>Tanggal</span><span></span><span>Transaksi</span><span>Anggota</span><span class="wx-r">Jumlah</span><span class="wx-r">Nilai saat itu</span><span></span></div>'
             '<sc-for list="{{ bulan }}" as="b"><section aria-label="{{ b.n }}"><header class="wx-kel"><span class="wx-kel-n"><span class="wx-kel-t">{{ b.n }}<span class="wx-pil">{{ b.jml }}</span></span></span></header>'
             '<sc-for list="{{ b.days }}" as="d"><div class="wx-hr" role="group" aria-label="{{ d.d }}"><span class="{{ d.cls }}" aria-hidden="true"><b>{{ d.tg }}</b><span>{{ d.hr }}</span></span><div class="wx-hr-isi"><sc-for list="{{ d.rows }}" as="r"><button type="button" class="wx-brs wx-tr kr2" aria-current="{{ r.kini }}" onClick="{{ r.open }}"><span class="wx-ik" style="background: {{ r.ibg }}; color: {{ r.ifg }};">' + ikon + '</span>'
             '<span class="wx-2"><span class="wx-brs-n">{{ r.j }} · {{ r.a }}</span><small>{{ r.loc }}<sc-if value="{{ r.imp }}"> <span class="wx-pil">import</span></sc-if></small></span><span class="wx-milik">' + avatar('r.av') + '<span class="wx-sel">{{ r.mem }}</span></span><span class="wx-num {{ r.arah }}">{{ r.q }}</span><span class="wx-ang wx-nil">{{ r.vw }}<small>{{ r.us }}</small></span>' + svg(IKON['kanan'], 16, ' style="color: var(--ink-muted);"') + '</button></sc-for></div></div></sc-for></section></sc-for></section></sc-if>')
    kosong = ganti(HP.ambil(r'<section class="hf-card"[^>]*aria-label="Belum ada transaksi"'), 'hf-btn-primary hf-btn-block', 'hf-btn-primary')
    kosong = re.sub(r'class="hf-card" style="[^"]*"', 'class="hf-card wx-kosong"', kosong, count=1)
    nihil = HP.ambil(r'<sc-if value="\{\{ noMatch \}\}"')
    daftar = kepala('Riwayat', '', None, bilah) + '\n<sc-if value="{{ hasDel }}">%s</sc-if>\n%s\n%s\n<sc-if value="{{ kosong }}">%s</sc-if>\n<sc-if value="{{ adaBaris }}"><p class="caption" style="margin: 0; color: var(--ink-muted); text-align: center;">Pilih transaksi untuk ubah atau hapus.</p></sc-if>' % (terhapus, tabel, nihil, kosong)
    # daftar terhapus
    kembali = re.sub(r' style="[^"]*"', ' class="wx-back wx-back-b"', HP.ambil(r'<button type="button" onClick="\{\{ backList \}\}"'), count=1)
    hapus = ('<div class="wx-stick">%s<header class="wx-head"><h1 class="title wx-h1">Terhapus</h1></header><p class="wx-sub">Tidak dihitung dalam total. Pulihkan untuk mengembalikan.</p></div>%s'
             '<sc-if value="{{ hasDelRows }}"><section class="hf-card wx-tabel" aria-label="Transaksi terhapus"><div class="wx-th kh"><span></span><span>Transaksi</span><span>Anggota · lokasi</span><span class="wx-r">Jumlah</span><span class="wx-r">Nilai saat itu</span><span></span></div>'
             '<sc-for list="{{ delRows }}" as="r"><div class="wx-brs kh" style="cursor: default;"><span class="wx-ik" style="background: {{ r.ibg }}; color: {{ r.ifg }};">%s</span><span class="wx-2"><span class="wx-brs-n">{{ r.j }} · {{ r.a }}</span><small>{{ r.tg }}</small></span><span class="wx-sel">{{ r.o }}</span><span class="wx-ang" style="font-weight: 600;">{{ r.q }}</span><span class="wx-ang wx-nil">{{ r.vw }}<small>{{ r.us }}</small></span><button class="hf-btn hf-btn-sm hf-btn-ghost" type="button" onClick="{{ r.restore }}" style="justify-self: end;">Pulihkan</button></div></sc-for></section></sc-if>'
             % (kembali, HP.ambil(r'<sc-if value="\{\{ delEmpty \}\}"'), ikon))
    badan = '<sc-if value="{{ listView }}">\n%s\n</sc-if>\n<sc-if value="{{ delView }}">\n%s\n</sc-if>' % (daftar, hapus)
    # rincian = selembar struk yang keluar dari celah di garis bawah judul: tiga ruas (jumlah, perincian, tombol), tanpa kotak di belakangnya.
    # {{ k.* }} = satu struk; saat pindah transaksi, struk lama (is-lama) masih ada sampai tertelan celah bawah.
    lay = HP.setelah_nav()
    a, b, sh = elemen(lay, r'<section class="hf-sheet"[^>]*aria-label="Detail transaksi"')
    ik = re.search(r'<svg.*?</svg>', sh, re.S).group(0).replace('width="20" height="20"', 'width="26" height="26"')
    tbl = elemen(sh, r'<sc-for list="\{\{ shDet \}\}"')[2]
    tbl = ganti(tbl, '<div style="display: flex; justify-content: space-between; gap: 12px; padding: 10px 0; border-top: 1px solid var(--line); font-size: 14px; line-height: 20px;">', '<div class="wx-struk-b">')
    tbl = ganti(tbl, '<span style="font-weight: 600; text-align: right; font-variant-numeric: tabular-nums;">{{ d.v }}</span>', '<span class="wx-struk-v">' + avatar('d.av') + '{{ d.v }}</span>')
    struk = ('<section class="wx-gantung wx-cetak hf-sheet hf-sheet-flush" role="dialog" aria-label="Detail transaksi"><span class="wx-celah" aria-hidden="true"></span><sc-for list="{{ lembar }}" as="k"><sc-if value="{{ k.bawah }}"><span class="wx-celah is-bawah {{ k.celah }}" aria-hidden="true"></span></sc-if></sc-for><div class="wx-cetak-j"><sc-for list="{{ lembar }}" as="k"><sc-if value="{{ k.ada }}"><div class="wx-kertas {{ k.cls }}" aria-hidden="{{ k.lama }}">'
             '<div class="wx-ruas wx-ruas-a"><div class="wx-ruas-h"><span class="heading">Detail transaksi</span>%s</div><div class="wx-struk-k"><span class="wx-struk-ik" style="background: {{ shIbg }}; color: {{ shIfg }};" aria-hidden="true">%s</span><span class="wx-muted">{{ shTitle }}</span><span class="wx-struk-q">{{ shQ }}</span><span class="wx-struk-n">Nilai saat itu <b>{{ shNil }}</b></span></div></div>'
             '<div class="wx-ruas wx-ruas-b"><div class="wx-struk-d">%s</div></div>'
             '<div class="wx-ruas wx-ruas-c"><div class="wx-struk-t"><a class="hf-btn hf-btn-primary" href="04-Catat-2l-Ubah.dc.html">Ubah</a><button class="hf-btn hf-btn-danger" type="button" onClick="{{ doDelete }}">Hapus</button></div><span class="wx-struk-m" aria-hidden="true">%s<span>Harta<b>folio</b></span></span></div></div></sc-if></sc-for></div></section>'
             % (tombol_tutup('closeAll'), ik, tbl, LOGO.replace('width="32" height="32"', 'width="20" height="20"')))
    struk = re.sub(r'\{\{ (sh\w+) \}\}', r'{{ k.\1 }}', struk)
    lay = bening(lay[:a] + struk + lay[b:], 'closeAll')
    js = ganti(HP.js, 'v: RD(v), hasV: !!v', "v: RD(v), vw: v, us: RD(v).split(' · ')[1], hasV: !!v")
    # Klik transaksi lain saat struk terbuka = cetak yang baru, tanpa menutup dulu. "ke" = nomor lembar terakhir, "tua" = lembar lama yang masih tersambung di pita (lebih dari satu bila diklik cepat).
    js = ganti(js, 'renderVals0() {', 'renderVals0(idP) {')
    js = ganti(js, 'const sheetId = ', 'const sheetId = idP !== undefined ? idP : ')
    js = ganti(js, 'o.open = () => this.setState({ sheet: r.id, fOpen: null });', """o.open = () => { if (r.id !== sheetId) {
      const t = Date.now(), u = sheetId ? t - (st.waktu || 0) : 9999, n = (st.ke || 0) + 1, T = st.tua || [];   // 920 ms = selesai tercetak, 1320 ms = selesai tertelan
      const tua = !sheetId ? [] : [{ i: n - 1, id: sheetId }].concat(u < 920 ? T : u < 1320 ? T.map(x => ({ ...x, jatuh: true })) : []).slice(0, 4);
      this.setState({ sheet: r.id, fOpen: null, ke: n, waktu: t, tua, tetap: tua.length > 1 });
    } };""")
    js = ganti(js, 'scrim: !!fOpen || !!cur,', "scrim: !!fOpen, luar: e => { if (cur && !e.target.closest('.hf-sheet,.wx-brs')) this.setState({ sheet: null }); },")
    js = ganti(js, 'return Object.assign({}, this.renderVals0(), {', """const st = this.state || {}, ke = st.ke || 0, b = this.renderVals0(), tua = b.sh && st.tua || [];
    const lembar = Array.from({ length: ke + 1 }, (_, i) => {   // lbr-N: nama tiap kertas berbeda, supaya gerak bersama tidak mengira kertas baru adalah kertas lama yang pindah tempat
      if (i === ke && b.sh) return { ...b, ada: true, bawah: tua.length > 0, celah: st.tetap ? 'is-tetap' : '', lama: 'false', cls: 'is-baru lbr-' + i + (tua.length ? ' is-ganti' : '') };
      const x = tua.find(x => x.i === i); return x ? { ...this.renderVals0(x.id), ada: true, lama: 'true', cls: 'is-lama lbr-' + i + (x.jatuh ? ' is-jatuh' : '') } : { ada: false };
    });
    return Object.assign({}, b, { lembar,""")
    js = ganti(js, 'const o = Object.assign({}, r);', 'const o = Object.assign({ kini: String(r.id === sheetId) }, r);')
    js = ganti(js, 'class Component', AV_JS + "const BLN = { Mei: ['Mei', 4], Sep: ['September', 8], Okt: ['Oktober', 9], Nov: ['November', 10] };\nclass Component")
    js = ganti(js, "loc: rest.join(' · ').replace(' → ', ' → '),", "loc: rest.join(' · ').replace(' → ', ' → '), av: mem.split(' → ').map(AV), arah: q[0] === '+' ? 'is-tambah' : '',")
    js = ganti(js, 'const days = kosong ? [] : DAYS.map(d => ({ d: d.d, rows:', "const days = kosong ? [] : DAYS.map(d => ({ d: d.d, mo: d.mo, tg: d.full.split(' ')[0], hr: d.d.startsWith('Hari ini') ? 'Hari ini' : ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'][new Date(+d.full.split(' ')[2], BLN[d.full.split(' ')[1]][1], +d.full.split(' ')[0]).getDay()], cls: 'wx-tgl' + (d.d.startsWith('Hari ini') ? ' is-kini' : ''), rows:")
    js = ganti(js, 'const base = {', "const bulan = [...new Set(days.map(d => d.mo))].map(m => { const D = days.filter(d => d.mo === m); return { n: BLN[m.split(' ')[0]][0] + ' ' + m.split(' ')[1], jml: D.reduce((x, d) => x + d.rows.length, 0) + ' transaksi', days: D }; });\n    const base = { bulan, adaBaris: !kosong && days.length > 0,")
    js = ganti(js, 'base.shDet = (base.shDet || []).map(x => Object.assign({ isLink', "base.shNil = ((base.shDet || []).find(x => x.k === 'Nilai saat itu') || { v: '' }).v;\n    base.shDet = (base.shDet || []).filter(x => x.k !== 'Nilai saat itu').map(x => Object.assign({ av: ['Anggota', 'Dari anggota', 'Ke anggota', 'Pemberi', 'Diterima oleh'].includes(x.k) ? [AV(x.v)] : [], isLink")
    for berkas, judul, mulai in (('Riwayat', 'a · Riwayat · Utama', 'default'), ('Riwayat-Filter', 'b · Riwayat · Saringan terbuka', 'filter'), ('Riwayat-Detail', 'c · Riwayat · Rincian transaksi', 'detail'), ('Riwayat-Terhapus', 'd · Riwayat · Daftar terhapus', 'daftar-terhapus')):
        tulis(berkas, uk, '06.' + judul, HP.css, badan, lay, js, mulai, 'riwayat', luar=True)
