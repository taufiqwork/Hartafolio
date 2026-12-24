from inti import *
from isian import JS as ISIAN_JS, css, jadi_kertas, jadi_struk, tanya, tirai, total as jml_kaki

HP = Hp('18-Piutang')

# Angka dan tulisan tambahan untuk tabel dan rincian; semuanya dari data piutang yang sama
JS_BARIS = """bagi: (it => { const t = (it.qty - rem(it)) / it.qty, x = bOf(it), nx = it.sched.find(s => !s[2]), ke = it.sched.filter(s => s[2]).length; return { own: it.own, av: [AV(it.own)], ini: it.n.split(' ').pop().slice(0, 2), aset: it.a, sisa: 'sisa ' + nf(rem(it), UNIT[it.a]) + ' dari ' + nf(it.qty, UNIT[it.a]),
      p: Math.round(t * 100) + '%', cic: it.sched.length > 1 ? ke + ' dari ' + it.sched.length + ' cicilan' : t >= 1 ? 'Sekali bayar, lunas' : 'Sekali bayar', tempo: nx ? nx[0] : 'Selesai', b: x[0], bcls: 'wx-ubah ' + (x[0] === 'Lunas' ? 'is-naik' : x[0] === 'Terlambat' ? 'is-turun' : x[0] === 'Aktif' ? '' : 'is-tunggu'),
      cls: 'wx-arah-p' + (x[0] === 'Terlambat' ? ' is-telat' : '') }; })(it), """


def _tabel():
    return ('<sc-if value="{{ hasRows }}"><section class="hf-card wx-tabel" aria-label="Daftar piutang"><div class="wx-th kt"><span>Peminjam</span><span>Aset dipinjamkan</span><span class="wx-pt-p">Sudah kembali</span><span class="hanya-pc">Jatuh tempo berikutnya</span><span>Status</span><span class="wx-r">Nilai sisa</span><span></span></div>'
            '<sc-for list="{{ rows }}" as="r"><button type="button" class="wx-brs wx-tr kt" aria-current="{{ r.kini }}" onClick="{{ r.on }}"><span class="wx-milik"><span class="wx-pt-i" aria-hidden="true">{{ r.bagi.ini }}</span><span class="wx-2"><span class="wx-brs-n">{{ r.n }}</span><small>Dari {{ r.bagi.own }}</small></span></span>'
            '<span class="wx-2"><span class="wx-pt-a">{{ r.bagi.aset }}</span><small>{{ r.bagi.sisa }}</small></span>'
            '<span class="wx-2 wx-pt-p"><span class="wx-porsi {{ r.bagi.cls }}"><i><b style="width: {{ r.bagi.p }};"></b></i><span>{{ r.bagi.p }}</span></span><small>{{ r.bagi.cic }}</small></span>'
            '<span class="wx-sel hanya-pc">{{ r.bagi.tempo }}</span><span><span class="{{ r.bagi.bcls }}">{{ r.bagi.b }}</span></span><span class="wx-ang" style="font-weight: 600;">{{ r.v }}</span>' + svg(IKON['kanan'], 16, ' style="color: var(--ink-muted);"') + '</button></sc-for></section></sc-if>')


def _rincian(zakat):
    """Rincian peminjam: kepala, angka besar, dan dua angka pendamping memakai bentuk yang sama dengan rincian aset."""
    return '<sc-if value="{{ isDetail }}">%s</sc-if>' % gantung('nota', 'Rincian {{ d.n }}', 'backList', '<div class="wx-db">'
            '<div class="wx-rk"><span class="wx-rk-ik wx-pt-ik" aria-hidden="true">{{ d.ini }}</span><span class="wx-rk-t"><span class="heading">{{ d.n }}</span><span class="wx-muted">{{ d.dari }}</span></span></div>'
            '<div class="wx-rk-n"><span class="caption">{{ d.valLabel }}</span><span class="amount-lg">{{ d.val }}</span><span class="hf-tot-usd">{{ d.usd }}</span><small>{{ d.valCap }}</small></div>'
            '<div class="wx-pt-maju"><span class="wx-porsi {{ d.pcls }}"><i><b style="width: {{ d.p }};"></b></i><span>{{ d.p }}</span></span></div>'
            '<div class="wx-rk-2"><div><span class="caption">Sudah diterima</span><span>{{ d.got }}</span><small>{{ d.cic }}</small></div><div><span class="caption">Sisa</span><span>{{ d.left }}</span><span class="{{ d.ucls }}">{{ d.b }}</span></div></div>'
            '<sc-if value="{{ d.hasLate }}"><div class="wx-awas is-rugi"><span><b>{{ d.lateT }}</b>{{ d.lateD }}</span></div></sc-if>'
            '<section class="wx-pt-j" aria-label="Jadwal"><span class="heading">{{ d.schedT }}</span><div><sc-for list="{{ d.sched }}" as="s"><div class="wx-jad {{ s.jcls }}"><span class="wx-jad-t" aria-hidden="true">' + svg('<path d="M20 6 9 17l-5-5"></path>', 14) + '</span><span class="wx-2"><span class="wx-jad-d">{{ s.d }}</span><small>{{ s.q }}</small></span><span class="{{ s.ucls }}">{{ s.b }}</span></div></sc-for></div></section>'
            '<section class="wx-pt-r" aria-label="Rincian"><span class="heading">Rincian</span><div><sc-for list="{{ d.ringkas }}" as="f"><div class="wx-kv"><span>{{ f.k }}</span><span>{{ f.v }}</span></div></sc-for></div></section>' + zakat +
            '</div><sc-if value="{{ showCta }}"><div class="wx-df wx-pt-df"><button class="hf-btn hf-btn-primary hf-btn-block" type="button" onClick="{{ openPay }}">Catat cicilan diterima</button><button class="hf-btn hf-btn-ghost hf-btn-block" type="button" onClick="{{ openPlan }}">Ubah rencana pelunasan</button></div></sc-if>')


def buat(uk):
    t = HP.t
    catat = ganti(HP.ambil(r'<button class="hf-btn hf-btn-sm"[^>]*aria-label="Catat piutang baru"'), 'class="hf-btn hf-btn-sm"', 'class="hf-btn hf-btn-primary"')
    catat = catat.replace('style="flex: none;"', 'style="flex: none; min-height: 44px;"').replace('Catat</button>', 'Catat piutang</button>')
    total = HP.ambil(r'<section class="hf-card"[^>]*aria-label="Total piutang"')
    total = ganti(total, '<span style="font-size: 28px; line-height: 36px; font-weight: 700; font-variant-numeric: tabular-nums;">', '<span class="wx-bln-q">')
    a, b, telat = elemen(total, r'<sc-if value="\{\{ topLate \}\}"')
    total = total[:a] + total[b:]
    total = ganti(ganti(total, 'style="gap: 4px;" aria-label="Total piutang">', 'aria-label="Total piutang" style="gap: 0;"><div class="wx-pt-tot"><div>'), '</section>', '</div><sc-if value="{{ topLate }}"><div class="wx-awas is-rugi"><span><b>{{ topLateN }}</b>{{ topLateD }}</span></div></sc-if></div></section>')
    total = '<sc-if value="{{ adaAktif }}">%s</sc-if>' % total
    saring = HP.ambil(r'<div [^>]*aria-label="Status"')
    nihil = ganti(HP.ambil(r'<section class="hf-card"[^>]*aria-label="Belum ada piutang"'), 'hf-btn-primary hf-btn-block', 'hf-btn-primary')
    nihil = re.sub(r'class="hf-card" style="[^"]*"', 'class="hf-card wx-kosong"', nihil, count=1)
    ket = re.search(r'<p style="[^"]*">Piutang dicatat untuk aset yang dipinjamkan.*?</p>', t, re.S).group(0).replace('text-align: center;', '')
    zakat = re.search(r'<p style="[^"]*">\{\{ d.zakat \}\}</p>', t).group(0).replace('text-align: center;', '')
    if t.count('Catat cicilan diterima</button>') != 1 or t.count('Ubah rencana pelunasan</button>') != 1:
        raise SystemExit('tombol piutang di HP berubah')
    badan = kepala('Piutang', catat, ('Alat', 'Lainnya') if uk == 't' else None, '<sc-if value="{{ adaApaPun }}"><div class="wx-bilah">%s</div></sc-if>' % saring)
    badan += '\n%s\n%s\n<sc-if value="{{ isEmpty }}">%s</sc-if>\n%s' % (total, _tabel(), nihil, ket)
    # Catat piutang dan cicilan = struk (masuk Riwayat); ubah rencana = kertas jepit, di tempat surat piutangnya; kalender = lapis kedua
    form = ganti(dialog(HP.setelah_nav(), 560), '<div class="hf-scrim" onClick="{{ scrimClick }}"></div>', tirai('scrimClick'))
    a, b, f = elemen(form, r'<sc-if value="\{\{ formOn \}\}"')
    f = ganti(f, '{{ formOn }}', '{{ formStruk }}')
    fs = ganti(f, '<div style="display: flex; flex-direction: column; gap: 8px;"><span class="label" style="color: var(--ink-muted);">{{ f.l }}</span>', '<div class="wx-bt {{ f.kls }}"><span class="label" style="color: var(--ink-muted);">{{ f.l }}</span>')
    form = form[:a] + jadi_struk(fs, '{{ sTitle }}', kaki_kiri=jml_kaki('{{ fNilaiL }}', 'fNilai')) + jadi_kertas(ganti(f, '{{ formStruk }}', '{{ formNota }}'), '{{ sTitle }}') + form[b:]
    form = jadi_kertas(form, '{{ cal.title }}', 'cal.back', kelas='wx-lapis{{ dekat }}')
    layang = _rincian(zakat) + '\n' + form + tanya('{{ tKls }}')
    js = ganti(HP.js, 'class Component', AV_JS + ISIAN_JS + 'class Component')
    js = ganti(js, "isList: view === 'list', isDetail: view === 'detail', d,", "luar: e => { if (view === 'detail' && !sheetOn && !e.target.closest('.hf-sheet,.wx-brs,.hf-btn')) setS({ view: 'list' }); }, isList: true, isDetail: view === 'detail' && items.length > 0 && !sheetOn, ...BUANG(this, sheetOn, addM, () => setS({ sheet: null, pk: null, cal: null })), formStruk: sheetOn && sheet !== 'plan', formNota: sheet === 'plan', lapis: st.tanya ? 'tanya' : calS ? 'tgl' : '', dekat: sheet === 'plan' ? ' is-dekat' : '', tKls: sheet === 'plan' ? ' is-kecil' : '', fNilaiL: sheet === 'pay' ? 'Nilai diterima' : 'Nilai dipinjamkan', fNilai: sheet === 'pay' ? rp((parseFloat(String(F.got).replace(',', '.')) || 0) * PRICE[cur.a]) : rp(qn * PRICE[an]), adaAktif: open.length > 0, adaApaPun: items.length > 0, d,")
    js = ganti(js, 'scrimClick: () => calS ? setS({ cal: null }) : setS({ sheet: null, pk: null, cal: null })', 'scrimClick: () => calS ? setS({ cal: null }) : BUANG(this, true, addM, () => setS({ sheet: null, pk: null, cal: null })).bMinta()')
    js = ganti(js, 'sOk, sNotOk: !sOk, sSave,', "sOk, sNotOk: !sOk, sSave: sheet === 'plan' ? sSave : e => TERBANG(e, sSave),")
    js = ganti(js, 'sDesc, fields,', "sDesc, fields: fields.map(f => ({ ...f, kls: f.isStart ? 'b-tgl' : '' })),")
    js = ganti(js, "showCta: view === 'detail' && !done && !sheetOn", 'showCta: !done')
    js = ganti(js, "on: () => setS({ view: 'detail', sel: it.id })", JS_BARIS + "kini: String(view === 'detail' && it.id === sel), on: () => setS({ view: 'detail', sel: it.id })")
    js = ganti(js, "n: cur.n, valLabel:", "n: cur.n, ini: cur.n.split(' ').pop().slice(0, 2), dari: cur.a + ' · dari ' + cur.own, p: Math.round((cur.qty - rem(cur)) / cur.qty * 100) + '%', pcls: arrears(cur) > 0 ? 'is-telat' : '', got: nf(cur.qty - rem(cur), U), left: nf(rem(cur), U), cic: cur.sched.length > 1 ? cur.sched.filter(r => r[2]).length + ' dari ' + cur.sched.length + ' cicilan' : 'Sekali bayar',\n      ucls: 'wx-ubah ' + (b[0] === 'Lunas' ? 'is-naik' : b[0] === 'Terlambat' ? 'is-turun' : b[0] === 'Aktif' ? '' : 'is-tunggu'),\n      ringkas: [cur.note ? ['Catatan', cur.note] : null, ['Lokasi asal', cur.lok], ['Jumlah dipinjamkan', nf(cur.qty, U)], ['Tanggal dipinjamkan', cur.start], done ? null : arrears(cur) > 0 ? ['Denda', 'Tanpa denda'] : ['Pengingat', '3 hari sebelum jatuh tempo']].filter(Boolean).map(([k, v]) => ({ k, v })),\n      valLabel:")
    js = ganti(js, "sched: cur.sched.map((s, i) => ({ d: s[0],", "sched: cur.sched.map((s, i) => ({ jcls: s[2] ? 'is-terima' : late(s) ? 'is-telat' : i === nextI ? 'is-berikut' : '', ucls: 'wx-ubah ' + (s[2] ? 'is-naik' : late(s) ? 'is-turun' : i === nextI ? 'is-tunggu' : ''), d: s[0],")
    js = ganti(js, "topLate: open.some(x => arrears(x) > 0),", "topLate: open.some(x => arrears(x) > 0), topLateN: open.filter(x => arrears(x) > 0).length + ' peminjam terlambat', topLateD: 'Tunggakan ' + rp(sum(open.map(x => arrears(x) * PRICE[x.a]))) + '. Tanpa denda.',")
    for berkas, judul, mulai in (('Piutang', 'a · Piutang · Utama', 'daftar'), ('Piutang-Rincian', 'b · Piutang · Rincian peminjam', 'detail'), ('Piutang-Tambah', 'c · Piutang · Catat piutang', 'tambah-cicil'), ('Piutang-Cicilan', 'd · Piutang · Catat cicilan diterima', 'cicilan'), ('Piutang-Kosong', 'e · Piutang · Belum ada', 'kosong')):
        tulis(berkas, uk, '16.' + judul, HP.css, badan, layang, js, mulai, 'piutang', kosong=mulai == 'kosong', luar=True, css_tambah=css('piutang', uk))
