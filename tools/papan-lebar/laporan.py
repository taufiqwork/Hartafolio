from inti import *

HP = Hp('07-Laporan')
BL = Hp('07-Laporan-3-Bulan')

# Gaya cincin ada di helmet board Beranda; dipinjam supaya cincinnya sama persis.
DONUT_CSS = '\n'.join(b for b in Hp('Main').css.split('\n') if 'hf-donut' in b or 'hfTumbuh' in b)

# ---------- diagram batang ----------
# DIAG(data, dipilih, tulisan, tinggi, satuan, saatKetuk, teksSumbu): data = [[label, nilai, keterangan]].
# Naik dan turun memakai skala yang sama, garis bantu di angka bulat.
DIAG_JS = """const DIAG = (data, sel, tulis, H, U, tap, sumbu) => {
  const atas = Math.max(...data.map(d => d[1]), 0), turun = Math.max(...data.map(d => -d[1]), 0), max = Math.max(atas, turun) || 1, k = H / max;
  const m = max * U / 2, p = Math.pow(10, Math.floor(Math.log10(m))), langkah = [1, 2, 5].map(x => x * p).filter(x => x <= m * 1.05).pop() || p;
  const bawah = turun ? Math.round(turun * k) + 28 : 0, garis = [];
  for (let v = 0; v <= max * U + 1e-9; v += langkah) garis.push({ b: 'calc(var(--kaki) + ' + (bawah + v / U * k).toFixed(1) + 'px)', l: sumbu(v), cls: 'wx-diag-g' + (v ? '' : ' is-nol') });
  return { garis, atas: Math.round(atas * k) + 44 + 'px', bawah: bawah + 'px', kol: data.map(([l, v, sub], i) => ({ i, l, sub: sub || '', hasSub: !!sub, pressed: String(i === sel), aria: l + ' ' + tulis(v), tap: () => tap(i), naik: v >= 0, turun: v < 0, t: tulis(v), up: (v > 0 ? Math.round(v * k) : 0) + 'px', down: (v < 0 ? Math.round(-v * k) : 0) + 'px' })) };
};
"""


def diagram(d, label):
    return ('<div class="wx-diag" role="group" aria-label="%s" style="--atas: {{ %s.atas }}; --bawah: {{ %s.bawah }};"><sc-for list="{{ %s.garis }}" as="g"><span class="{{ g.cls }}" style="bottom: {{ g.b }};" aria-hidden="true"><i>{{ g.l }}</i></span></sc-for>'
            '<sc-for list="{{ %s.kol }}" as="b"><button type="button" class="hf-barcol wx-kol" aria-pressed="{{ b.pressed }}" aria-label="{{ b.aria }}" onClick="{{ b.tap }}" style="--i: {{ b.i }};">'
            '<span class="wx-kol-a"><sc-if value="{{ b.naik }}"><span class="wx-kol-n">{{ b.t }}</span></sc-if><span class="hf-bar" style="height: {{ b.up }};"></span></span>'
            '<span class="wx-kol-b"><span class="hf-bar hf-bar-neg" style="height: {{ b.down }};"></span><sc-if value="{{ b.turun }}"><span class="wx-kol-n is-turun">{{ b.t }}</span></sc-if></span>'
            '<span class="wx-kol-l">{{ b.l }}<sc-if value="{{ b.hasSub }}"><small>{{ b.sub }}</small></sc-if></span></button></sc-for></div>' % (label, d, d, d, d))


def blok_bulan(isi='m'):
    return '<span class="{{ %s.tgl }}"><b>{{ %s.bl }}</b><span>{{ %s.th }}</span></span>' % (isi, isi, isi)


def buat(uk):
    ekspor = HP.ambil(r'<button class="hf-btn hf-btn-sm"[^>]*onClick="\{\{ openExport \}\}"')
    periode = re.sub(r'class="hf-toggle"', 'class="hf-toggle wx-saklar"', HP.ambil(r'<div class="hf-toggle"[^>]*aria-label="Periode"'), count=1)
    anggota = HP.ambil(r'<div class="hf-select" style="position: relative; z-index: \{\{ memZ')
    usd = HP.ambil(r'<button class="hf-chip"[^>]*onClick="\{\{ toggleUsd \}\}"')
    grafik = ('<section class="hf-card wx-lap d7" aria-label="Perubahan nilai"><div class="wx-lap-k"><div><span class="label wx-muted">{{ headLabel }}</span><div class="wx-lap-n"><span class="wx-lap-q">{{ headValue }}</span><span class="{{ headPctCls }}">{{ headPct }}</span></div></div>' + periode + '</div>' + diagram('diag', '{{ chartLabel }}') +
              '<div class="wx-lap-f"><span class="caption">{{ chartCaption }}</span><span class="wx-lap-j">{{ jmlLabel }}<b>{{ jmlNilai }}</b></span></div></section>')
    jenis = ('<section class="hf-card d5 wx-jenis" aria-label="Per jenis aset"><div class="wx-jenis-k"><span class="label wx-muted">Jenis aset</span><span class="label wx-muted wx-r">Nilai</span><span class="label wx-muted wx-r">Perubahan</span></div>'
             '<div class="wx-batang" aria-hidden="true"><sc-for list="{{ rows }}" as="r"><span style="width: {{ r.p }}; background: {{ r.c }};"></span></sc-for></div>'
             '<sc-for list="{{ rows }}" as="r"><div class="hf-detail wx-jenis-b"><span class="wx-2"><span class="wx-jenis-n"><span class="hf-swatch" style="background: {{ r.c }};"></span>{{ r.k }}</span><small>{{ r.p }} dari total</small></span><span class="hf-detail-amount">{{ r.v }}</span><span class="{{ r.cls }}">{{ r.ch }}</span></div></sc-for></section>')
    bulan = ('<section class="hf-card wx-tabel" aria-label="Riwayat bulanan"><div class="wx-kartu-judul"><span class="heading">Riwayat bulanan</span><span class="caption" style="color: var(--ink-muted);">Dicatat otomatis tiap tanggal 1. Pilih bulan untuk rincian.</span></div>'
             '<div class="wx-th kb"><span>Bulan</span><span></span><span></span><span class="wx-r">Perubahan</span><span class="wx-r">Total</span><span></span></div>'
             '<div class="wx-brs kb" style="cursor: default;"><span class="wx-tgl is-kini"><b>Nov</b><span>2026</span></span><span class="wx-sel">berjalan · dicatat 1 Des</span><span></span><span></span><span class="wx-ang" style="color: var(--ink-muted);">{{ kiniV }}</span><span></span></div>'
             '<sc-for list="{{ months }}" as="m"><a class="wx-brs wx-tr kb" href="{{ m.href }}">' + blok_bulan() + '<span class="wx-sel">{{ m.rec }}</span><span class="wx-arah" aria-hidden="true"><b class="{{ m.arah }}" style="width: {{ m.lb }};"></b></span><span class="wx-r"><span class="{{ m.cls }}">{{ m.c }}</span></span><span class="wx-ang" style="font-weight: 600;">{{ m.v }}</span>' + svg(IKON['kanan'], 16, ' style="color: var(--ink-muted);"') + '</a></sc-for></section>')
    kosong = ganti(HP.ambil(r'<section class="hf-card"[^>]*aria-label="Belum ada laporan"'), 'hf-btn-primary hf-btn-block', 'hf-btn-primary')
    kosong = re.sub(r'class="hf-card" style="[^"]*"', 'class="hf-card wx-kosong"', kosong, count=1)
    # Jangkauan pilihan terlihat dari tempatnya: anggota dan USD berlaku untuk ketiga kartu (di judul halaman), Bulanan | Triwulan hanya untuk diagram (di dalam kartunya).
    badan = kepala('Laporan', '<sc-if value="{{ hasData }}">%s%s%s</sc-if>' % (anggota, usd, ekspor), None, '') + '\n<sc-if value="{{ hasData }}"><div class="wx-g wx-rata">\n%s\n%s\n%s\n</div></sc-if>\n<sc-if value="{{ kosong }}">%s</sc-if>' % (grafik, jenis, bulan, kosong)
    layang = dialog(bening(HP.setelah_nav(), 'closeAll'), 520)
    js = ganti(HP.js, 'class Component', DIAG_JS + 'class Component')
    # Deret nilai per akhir bulan (NILAI, persen, selisih) dari board HP. Layar lebar memuat empat triwulan, bukan dua.
    js = ganti(js, "const quarterly = [['Q3', selisih(NILAI[1], NILAI[4]), '', NILAI[1]], ['Q4', selisih(NILAI[4], NILAI[6]), '', NILAI[4]]];",
               "const quarterly = [...(aM ? [] : [['Q1', 3.1, 'Jan–Mar', 156.6], ['Q2', 1.1, 'Apr–Jun', 159.7]]), ['Q3', selisih(NILAI[1], NILAI[4]), 'Jul–Sep', NILAI[1]], ['Q4', selisih(NILAI[4], NILAI[6]), 'Okt–Des', NILAI[4]]];")
    js = ganti(js, "'Perubahan nilai per triwulan, Q3 dan Q4'", "'Perubahan nilai per triwulan, ' + data[0][0] + ' sampai Q4 2026'")
    js = ganti(js, "headPctCls: 'hf-delta ' + (!pilih[1] ? 'hf-delta-flat' : pilih[1] > 0 ? 'hf-delta-up' : 'hf-delta-down'),", "headPctCls: 'wx-ubah ' + (!pilih[1] ? '' : pilih[1] > 0 ? 'is-naik' : 'is-turun'),")
    js = ganti(js, 'k: c, v: money(val(c)), ch: CH[c][0], cls: cls[CH[c][1]],', "k: c, v: money(val(c)), p: Math.round(val(c) / cats.reduce((a, x) => a + val(x), 0) * 100) + '%', ch: CH[c][0], cls: 'wx-ubah ' + ({ up: 'is-naik', down: 'is-turun' }[CH[c][1]] || ''),")
    i = js.index('    const MONTHS = ['); j = js.index('\n', i)
    js = js[:i] + """    const besar = Math.max(...persen.slice(0, 6).map(p => Math.abs(p || 0)), 0.1);
    const MONTHS = [5, 4, 3, 2, 1, 0].map(i => { const p = persen[i], r = p === null ? null : Math.round(p * 10) / 10, imp = i === 0; return { bl: BLN[i], th: '2026', tgl: 'wx-tgl', rec: imp ? 'Dari file import' + (aM ? ', tanpa rincian anggota' : '') : 'Tercatat 1 ' + BLN[i + 1], v: NILAI[i] === null ? '—' : money(NILAI[i]), arah: r >= 0 ? 'is-naik' : 'is-turun', lb: Math.abs(r || 0) / besar * 50 + '%', c: imp ? 'import' : r === null ? '—' : r === 0 ? '0%' : (r > 0 ? '+' : '−') + Math.abs(r).toFixed(1).replace('.', ',') + '%', cls: 'wx-ubah ' + (!r ? '' : r > 0 ? 'is-naik' : 'is-turun'), href: '@@-Laporan-Bulan.dc.html' }; });""" + js[j:]
    js = ganti(js, "n: data.length, bars, rows, kiniV: money(NILAI[6]), jmlLabel: per === 'bulan' ? data.length + ' bulan terakhir' : 'Q3 dan Q4', jmlNilai: delta(rawSum),", "rows, kiniV: money(NILAI[6]), jmlLabel: per === 'bulan' ? data.length + ' bulan terakhir' : aM ? 'Q3 dan Q4' : 'Selama 2026', jmlNilai: delta(rawSum), diag: DIAG(data, bsel, fmt, 140, usd ? PER_JT : 1, i => this.setState({ bsel: i }), v => { const n = +v.toFixed(2); return n % 1 ? String(n).replace('.', ',') : dot(n); }),")
    for berkas, judul, mulai in (('Laporan', 'a · Laporan · Utama', 'default'), ('Laporan-Triwulan', 'b · Laporan · Triwulan', 'triwulan'), ('Laporan-Export', 'c · Laporan · Export', 'export')):
        tulis(berkas, uk, '08.' + judul, HP.css, badan, layang, js, mulai, 'laporan')

    # rincian satu bulan: nilai dan perbandingan bulan di atas, anggota dan jenis aset di bawahnya
    atas = ('<section class="hf-card d12 t12 wx-bln" aria-label="Snapshot {{ cur.m }}"><div class="wx-bln-k"><span class="label wx-muted">Total keluarga</span><span class="wx-bln-q">{{ cur.v }}</span><span class="hf-tot-usd">{{ cur.lain }}</span><div class="wx-bln-p"><sc-if value="{{ cur.hasDelta }}"><span class="{{ cur.dCls }}">{{ cur.naik }}</span></sc-if></div><div class="wx-bln-s"><sc-if value="{{ cur.hasDelta }}"><div><span>{{ cur.lalu }}</span><b>{{ cur.lalV }}</b></div><div><span>Perubahan</span><b>{{ cur.beda }}</b></div></sc-if><div><span>{{ cur.asal }}</span><b>{{ cur.asalV }}</b></div></div></div>'
            '<div class="wx-bln-d"><span class="label wx-muted">{{ diagL }}</span>' + diagram('diag', 'Perubahan tiap bulan') + '</div></section>')
    imp = '<sc-if value="{{ cur.imp }}">%s</sc-if>' % ganti(BL.ambil(r'<p style="margin: 0; padding: 12px 16px; border-radius: 12px'), '<p style="', '<p class="d12 t12" style="')
    milik = ('<section class="hf-card d6 t6 wx-bagian" aria-label="Per anggota"><span class="heading">Per anggota</span><sc-for list="{{ owners }}" as="o"><div class="wx-bagian-b"><span class="wx-av" aria-hidden="true"><span style="--mc: {{ o.c }};">{{ o.i }}</span></span><span class="wx-bagian-t"><span><b>{{ o.n }}</b><span class="hf-detail-amount">{{ o.v }}</span></span><span class="wx-porsi"><i><b style="width: {{ o.p }}; background: {{ o.c }};"></b></i><span>{{ o.p }}</span></span></span></div></sc-for></section>')
    jenis = ('<section class="hf-card d6 t6 wx-bagian" aria-label="Per kategori aset"><span class="heading">Per kategori aset</span><div class="wx-bagian-d"><div class="hf-donut"><svg viewBox="0 0 200 200" aria-hidden="true"><sc-for list="{{ assets }}" as="a"><circle class="{{ a.s }}" cx="100" cy="100" r="86" stroke-dasharray="{{ a.da }}" stroke-dashoffset="{{ a.off }}" style="stroke-width: 24;"></circle></sc-for></svg><div class="hf-donut-center"><span>{{ juara.k }}</span><span>{{ juara.p }}</span></div></div>'
             '<div><sc-for list="{{ assets }}" as="a"><div class="hf-detail wx-jenis-b"><span class="wx-jenis-n"><span class="hf-swatch" style="background: {{ a.c }};"></span>{{ a.k }}</span><span class="hf-detail-amount">{{ a.v }}</span><span class="hf-share">{{ a.p }}</span></div></sc-for></div></div></section>')
    badan = kepala('{{ cur.title }}', '', ('Laporan', 'Laporan'), '', re.sub(r'<[^>]+>', '', BL.ambil(r'<p style="margin: 0; font-size: 14px'))) + '\n<sc-if value="{{ hasCur }}"><div class="wx-g wx-rata">\n%s\n%s\n<sc-if value="{{ cur.full }}">%s</sc-if>\n<sc-if value="{{ cur.full }}">%s</sc-if>\n</div></sc-if>' % (atas, imp, milik, jenis)
    js = ganti(BL.js, 'class Component', AV_JS + DIAG_JS + 'class Component')
    js = ganti(js, "{ 'Okt 2026': 'Oktober 2026', 'Mei 2026': 'Mei 2026' }[c[0]] || c[0]", "PJG[c[0].split(' ')[0]] + ' 2026'")
    js = ganti(js, '    const CLOSED = [', "    const PJG = { Mei: 'Mei', Jun: 'Juni', Jul: 'Juli', Agu: 'Agustus', Sep: 'September', Okt: 'Oktober' };\n    const CLOSED = [")
    js = ganti(js, "' dari ' + c[4],", "' dari ' + c[4], naik: c[2] === null ? '' : (c[2] >= 0 ? '↑ ' : '↓ ') + pc(c[2]) + ' dari bulan sebelumnya', lalu: c[4] ? PJG[c[4]] + ' 2026' : '', lalV: c[4] ? fmt(CLOSED.find(x => x[0].startsWith(c[4]))[1]) : '', beda: c[4] ? (c[2] >= 0 ? '+' : '−') + fmt(Math.abs(c[1] - CLOSED.find(x => x[0].startsWith(c[4]))[1])) : '', asal: c[3].replace(/ \\d.*/, ''), asalV: c[3].split(' ').slice(1).join(' ') || 'dari file', dCls: 'wx-ubah ' + (c[2] >= 0 ? 'is-naik' : 'is-turun'),")
    js = ganti(js, '    return {\n      theme:', """    owners.forEach(o => { const a = AV(o.n); o.i = a.t; o.c = a.c; });
    let acc = 0; const C = 2 * Math.PI * 86;
    assets.forEach((a, i) => { const L = parseInt(a.p) / 100 * C, dash = Math.max(L - 32, 0.01); a.s = 's' + (i + 1); a.c = 'var(--chart-' + (i + 1) + ')'; a.da = dash.toFixed(1) + ' ' + (C - dash).toFixed(1); a.off = (-acc).toFixed(1); acc += L; });
    // bulan yang bisa dibandingkan: semua yang punya bulan sebelumnya, terlama di kiri
    const urut = CLOSED.filter(x => x[2] !== null).reverse(), naik = urut.map((x, i) => [x[0].split(' ')[0], Math.round((x[1] - CLOSED[CLOSED.indexOf(x) + 1][1]) * 10) / 10]);
    return {
      juara: assets[0], diagL: 'Perubahan tiap bulan (' + (usd ? 'USD' : 'juta Rp') + ')', diag: DIAG(naik, urut.indexOf(c), v => (v > 0 ? '+' : '−') + (usd ? Math.round(Math.abs(v) * 1e6 / 16420) : Math.abs(v).toFixed(1).replace('.', ',')), 112, usd ? 1e6 / 16420 : 1, i => this.setState({ pick: urut[i][0] }), v => String(v)),
      theme:""")
    for berkas, judul, mulai in (('Laporan-Bulan', 'd · Laporan · Rincian satu bulan', 'default'), ('Laporan-Bulan-USD', 'e · Laporan · Rincian satu bulan, dalam USD', 'usd')):
        tulis(berkas, uk, '08.' + judul, BL.css + '\n' + HP.css + '\n' + DONUT_CSS, badan, '', js, mulai, 'laporan')
