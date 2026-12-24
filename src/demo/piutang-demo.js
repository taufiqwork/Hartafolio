/**
 * DATA CONTOH (demo) untuk Piutang, disalin dari logika board 18-Piutang* (renderVals). Dipakai dengan `?demo=<keadaan>#/piutang`.
 * Keadaan = prop `mulai` board. Bisa dihapus bersama src/demo/. Bentuk keluaran sama dengan HF.piutangView.fromState
 * (lihat src/web/screens/piutang.js); `save()` mengembalikan perubahan keadaan seperti tombol simpan di board.
 */
(function (root) {
  'use strict';
  function vals(m, st) {
    st = st || {};
    var GOLD = 2380000, SILV = 46600, USDT = 16420;
    var rp = function (v) { return 'Rp ' + String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
    var nf = function (v, u) { return String(+v.toFixed(u === 'BTC' ? 4 : 3)).replace('.', ',') + (u === 'g' ? ' g' : ' ' + u); };
    var PRICE = { 'Emas fisik': GOLD, 'Perak fisik': SILV, 'USDT': USDT, 'PAXG': 72658500, 'BTC': 1683050000 };
    var UNIT = { 'Emas fisik': 'g', 'Perak fisik': 'g', 'USDT': 'USDT', 'PAXG': 'PAXG', 'BTC': 'BTC' };
    var ZAKAT = { 'Emas fisik': 1, 'Perak fisik': 1, 'PAXG': 1 };
    var MEM = ['Azlan', 'Al Ghafiqi', 'M. Yahya', 'Yumna'];
    var OWN = { 'Azlan': [['Emas fisik', 'Brankas', 8], ['Perak fisik', 'Brankas', 612], ['USDT', 'Binance', 312.4], ['USDT', 'Bybit', 150], ['PAXG', 'Binance', 0.52], ['BTC', 'Bybit', 0.0219]], 'Al Ghafiqi': [['USDT', 'Binance', 140], ['PAXG', 'Binance', 0.105], ['BTC', 'Bybit', 0.0019]], 'M. Yahya': [['PAXG', 'Binance', 0.102], ['BTC', 'Bybit', 0.0013]], 'Yumna': [['USDT', 'Binance', 24], ['PAXG', 'Binance', 0.011], ['BTC', 'Bybit', 0.0001]] };
    var LOK = ['Brankas', 'Binance', 'Bybit', 'Pluang'];
    var seed = function () { return [
      { id: 'rina', own: 'Azlan', lok: 'Brankas', n: 'Bu Rina', note: '', a: 'Perak fisik', qty: 90, start: '20 Agu 2026', sched: [['20 Sep 2026', 30, 0, 56], ['20 Okt 2026', 30, 0, 26], ['20 Nov 2026', 30, 0, 0]], due: 5 },
      { id: 'rahman', own: 'Azlan', lok: 'Brankas', n: 'Pak Rahman', note: 'Tetangga, untuk modal usaha', a: 'Emas fisik', qty: 5, start: '3 Okt 2026', sched: [['3 Nov 2026', 1, 1], ['3 Des 2026', 1, 0], ['3 Jan 2027', 1, 0], ['3 Feb 2027', 1, 0], ['3 Mar 2027', 1, 0]], due: 18 },
      { id: 'sari', own: 'Azlan', lok: 'Brankas', n: 'Bu Sari', note: '', a: 'Perak fisik', qty: 100, start: '20 Sep 2026', sched: [['20 Okt 2026', 50, 1], ['20 Nov 2026', 50, 0]], due: 5 },
      { id: 'hendra', own: 'Azlan', lok: 'Binance', n: 'Pak Hendra', note: 'Rekan kerja', a: 'USDT', qty: 200, start: '1 Nov 2026', sched: [['1 Des 2026', 200, 0]], due: 16 },
      { id: 'dedi', own: 'Azlan', lok: 'Brankas', n: 'Mas Dedi', note: 'Saudara jauh', a: 'Emas fisik', qty: 2, start: '1 Sep 2026', sched: [['3 Nov 2026', 2, 1]], due: 0, closed: true }
    ]; };
    var base = seed(); if (m === 'cicilan-tersimpan') base[0].sched[1][2] = 1;
    var items = st.items || (m === 'kosong' ? [] : m === 'lunas' ? base.filter(function (x) { return x.closed; }) : base);
    var view = st.view || (['detail', 'cicilan', 'cicilan-tersimpan', 'terlambat', 'ubah-rencana', 'ubah-rencana-terlambat'].indexOf(m) >= 0 ? 'detail' : 'list');
    var sel = st.sel || (['terlambat', 'ubah-rencana-terlambat'].indexOf(m) >= 0 ? 'rina' : 'rahman');
    var sheet = st.sheet === undefined ? ({ 'tambah': 'add', 'tambah-cicil': 'add', 'tambah-mulai': 'add', 'tambah-tanggal': 'add', 'tambah-pemilik': 'add', 'cicilan': 'pay', 'ubah-rencana': 'plan', 'ubah-rencana-terlambat': 'plan' })[m] || null : st.sheet;
    var filter = st.filter || (m === 'lunas' ? 'lunas' : 'aktif');
    var addM = ['tambah', 'tambah-cicil', 'tambah-mulai', 'tambah-tanggal', 'tambah-pemilik'].indexOf(m) >= 0;
    var F = Object.assign({ nama: addM ? 'Pak Rahman' : '', note: ['tambah-mulai', 'tambah-tanggal'].indexOf(m) >= 0 ? 'Tetangga, untuk modal usaha' : '', st: m === 'tambah-mulai' ? 3 : m === 'tambah-tanggal' ? 'x' : 0, std: [2027, 0, 20], pm: m === 'ubah-rencana-terlambat' ? 'sekali' : 'cicil', pn: m === 'ubah-rencana' ? '4' : '2', pst: m === 'ubah-rencana' ? 1 : 0, pstd: [2027, 0, 20], pnote: m === 'ubah-rencana' ? 'Tetangga, untuk modal usaha' : '', a: 0, qty: addM ? '5' : '', mode: ['tambah-cicil', 'tambah-mulai', 'tambah-tanggal'].indexOf(m) >= 0 ? 'cicil' : 'sekali', n: m === 'tambah-mulai' || m === 'tambah-tanggal' ? '3' : '5', lok: null, own: 0, got: '1' }, st.F || {});
    var toast = st.toast === undefined ? (m === 'cicilan-tersimpan' ? 'Cicilan 1 g dicatat · Sisa piutang 3 g' : null) : st.toast;
    var rem = function (it) { return it.qty - it.sched.filter(function (s) { return s[2]; }).reduce(function (x, s) { return x + s[1]; }, 0); };
    var val = function (it) { return rem(it) * PRICE[it.a]; };
    var late = function (r) { return (!r[2] && r[3]) || 0; };
    var arrears = function (it) { return it.sched.reduce(function (x, r) { return x + (late(r) ? r[1] : 0); }, 0); };
    var lateN = function (it) { return it.sched.filter(late).length; };
    var MN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    var TODAY = [2026, 10, 11];
    var dim = function (y, mo) { return new Date(y, mo + 1, 0).getDate(); };
    var plusM = function (sd, i) { var t = sd[1] + i, y = sd[0] + Math.floor(t / 12), mo = ((t % 12) + 12) % 12; return [y, mo, Math.min(sd[2], dim(y, mo))]; };
    var fmtD = function (a) { return a[2] + ' ' + MN[a[1]] + ' ' + a[0]; };
    var CH = [['Bulan depan', 1], ['3 bulan lagi', 3], ['6 bulan lagi', 6], ['1 tahun lagi', 12]];
    var startOf = function (key) { return F[key] === 'x' ? F[key + 'd'] : plusM([2026, 10, 15], CH[F[key]][1]); };
    var closedOf = function (x) { return x.closed || rem(x) <= 0.0001; };
    var open = items.filter(function (x) { return !closedOf(x); });
    var bOf = function (it) { return closedOf(it) ? ['Lunas', 'hf-badge hf-badge-brand'] : arrears(it) > 0 ? ['Terlambat', 'hf-badge hf-badge-loss'] : it.due <= 7 ? ['Jatuh tempo ' + it.due + ' hari', 'hf-badge hf-badge-gold'] : ['Aktif', 'hf-badge']; };
    var pk = st.pk === undefined ? (m === 'tambah-pemilik' ? 'own' : null) : st.pk;
    var shown = items.filter(function (x) { return filter === 'lunas' ? closedOf(x) : !closedOf(x); });
    var rows = shown.map(function (it) { var b = bOf(it); return { id: it.id, n: it.n, sub: 'Dari ' + it.own + ' · ' + it.a + ' · sisa ' + nf(rem(it), UNIT[it.a]) + (arrears(it) > 0 ? ' · tunggakan ' + nf(arrears(it), UNIT[it.a]) : ''), v: rp(val(it)), b: b[0], bcls: b[1] }; });
    var cur = items.filter(function (x) { return x.id === sel; })[0] || items[0] || seed()[0];
    var U = UNIT[cur.a], nextI = -1; cur.sched.some(function (s, i) { if (!s[2]) { nextI = i; return true; } return false; });
    var done = cur.closed || nextI < 0, b = bOf(cur);
    var facts = [['Peminjam', cur.n], ['Pemberi pinjaman', cur.own], cur.note ? ['Catatan', cur.note] : null, ['Aset dipinjamkan', cur.a + ' · ' + cur.lok], ['Jumlah dipinjamkan', nf(cur.qty, U) + ' · ' + cur.start], ['Rencana pelunasan', cur.sched.filter(function (r) { return !r[2]; }).length > 1 || cur.sched.length > 1 ? cur.sched.length + ' cicilan · mulai ' + cur.sched[0][0] : 'Sekali bayar · ' + cur.sched[0][0]], ['Sudah diterima', nf(cur.qty - rem(cur), U)], ['Sisa', nf(rem(cur), U)], arrears(cur) > 0 ? ['Tunggakan', nf(arrears(cur), U)] : null].filter(Boolean).map(function (x) { return { k: x[0], v: x[1] }; });
    var d = {
      n: cur.n, valLabel: done ? 'Sudah lunas' : 'Nilai sisa hari ini', val: done ? rp(cur.qty * PRICE[cur.a]) : rp(val(cur)), usd: root.HF.format.dolar(done ? cur.qty * PRICE[cur.a] : val(cur), 16420),
      valCap: done ? 'Seluruh ' + nf(cur.qty, U) + ' sudah kembali.' : nf(rem(cur), U) + ' × ' + rp(PRICE[cur.a]) + (U === 'g' ? ' per gram' : '') + '. Mengikuti harga terbaru, dinilai ulang saat dicicil atau dilunasi.',
      b: b[0], bcls: b[1], bNote: done ? '' : arrears(cur) > 0 ? 'Tanpa denda' : 'Pengingat 3 hari sebelum jatuh tempo', facts: facts,
      hasLate: arrears(cur) > 0 && !done, lateT: 'Tunggakan ' + nf(arrears(cur), U) + ' · ' + rp(arrears(cur) * PRICE[cur.a]), lateD: lateN(cur) + ' cicilan lewat jatuh tempo, ' + (lateN(cur) > 1 ? 'dan cicilan berikutnya ikut terlambat bila belum dibayar. ' : '') + 'Tidak ada denda. Pembayaran yang masuk melunasi cicilan paling lama lebih dulu.',
      schedT: cur.sched.length > 1 ? 'Jadwal cicilan' : 'Jatuh tempo',
      sched: cur.sched.map(function (s, i) { return { d: s[0], q: nf(s[1], U), b: s[2] ? 'Diterima' : late(s) ? 'Terlambat ' + s[3] + ' hari' : (i === nextI ? 'Berikutnya' : 'Menunggu'), bcls: s[2] ? 'hf-badge hf-badge-brand' : late(s) ? 'hf-badge hf-badge-loss' : (i === nextI ? 'hf-badge hf-badge-gold' : 'hf-badge') }; }),
      zakat: !ZAKAT[cur.a] ? cur.a + ' tidak dihitung zakat mal, jadi piutang ini tidak memengaruhi zakat.' : 'Selama dipinjamkan, ' + cur.a + ' ini tidak dihitung zakat dan mengurangi harta zakat ' + cur.own + '. Setelah diterima kembali, otomatis dihitung lagi.'
    };
    var own = MEM[F.own] || MEM[0], HOLD = OWN[own];
    var ai = Math.min(F.a, HOLD.length - 1), an = HOLD[ai][0], al = HOLD[ai][1], au = UNIT[an], qn = parseFloat(String(F.qty).replace(',', '.')) || 0, nc = Math.max(1, parseInt(F.n, 10) || 1);
    var bal = HOLD[ai][2], over = qn > bal;
    var selField = function (key, l, ph, vtxt, opts, hint) { return { kind: 'sel', key: key, l: l, sv: vtxt || ph, has: !!vtxt, open: pk === key, opts: opts, hint: hint || '' }; };
    var inField = function (key, l, v, ph, im, cls, hint) { return { kind: 'in', key: key, l: l, v: v, ph: ph, im: im, cls: cls, hint: hint || '' }; };
    var startField = function (key, l, hint) {
      var v = F[key], sd = startOf(key);
      var chips = CH.map(function (c, i) { return { l: c[0], cal: false, pressed: v === i, i: i }; });
      chips.push({ l: v === 'x' ? fmtD(sd) : 'Pilih tanggal', cal: true, pressed: v === 'x', i: 'x' });
      return { kind: 'start', key: key, l: l, chips: chips, hint: hint };
    };
    var seg = function (key, l, val2) { return { kind: 'seg', key: key, l: l, segs: [['sekali', 'Sekali bayar'], ['cicil', 'Cicilan']].map(function (x) { return { k: x[0], l: x[1], pressed: val2 === x[0] }; }), hint: '' }; };
    var form = null, save = null;
    if (sheet === 'add') {
      var sd = startOf('st');
      var fields = [inField('nama', 'Nama peminjam', F.nama, 'Contoh: Pak Rahman', 'text', 'hf-input'),
        selField('own', 'Pemberi pinjaman (pemilik aset)', 'Pilih anggota', own, MEM.map(function (x) { return { l: x, sub: OWN[x].length + ' aset bisa dipinjamkan', sel: own === x }; }), 'Aset anggota ini yang keluar, dan cicilannya kembali ke anggota ini.'),
        selField('a', 'Aset milik ' + own, 'Pilih aset', an + ' · ' + al, HOLD.map(function (h, i) { return { l: h[0] + ' · ' + h[1], sub: 'Saldo ' + nf(h[2], UNIT[h[0]]), sel: ai === i }; })),
        inField('qty', 'Jumlah (' + au + ')', F.qty, 'Contoh: 5', 'decimal', 'hf-input hf-input-num', over ? 'Melebihi saldo ' + own + ' di ' + al + ': ' + nf(bal, au) + '.' : 'Saldo ' + an + ' milik ' + own + ' di ' + al + ': ' + nf(bal, au) + '.'),
        seg('mode', 'Cara pelunasan', F.mode)];
      if (F.mode === 'cicil') fields.push(inField('n', 'Jumlah cicilan (bulanan)', F.n, 'Contoh: 5', 'numeric', 'hf-input hf-input-num', qn ? 'Tiap cicilan ' + nf(qn / nc, au) + ', jatuh tempo tiap bulan.' : 'Jumlah per cicilan dihitung otomatis.'));
      fields.push(startField('st', F.mode === 'cicil' ? 'Mulai melunasi' : 'Jatuh tempo', F.mode === 'cicil' ? 'Cicilan pertama jatuh tempo ' + fmtD(sd) + ', lalu tiap bulan di tanggal yang sama.' : 'Tanggal peminjam membayar sekaligus: ' + fmtD(sd) + '.'));
      fields.push(inField('note', 'Catatan (opsional)', F.note, 'Contoh: tetangga, untuk modal usaha', 'text', 'hf-input', 'Hanya untuk Anda. Tidak memengaruhi hitungan.'));
      form = { title: 'Catat piutang', desc: 'Aset milik anggota yang dipinjamkan ke orang lain. Ditagih dalam aset yang sama dan kembali ke anggota itu.', primary: 'Simpan piutang', ok: !!F.nama.trim() && qn > 0 && !over, fields: fields,
        after: ['1. ' + an + ' milik ' + own + ' di ' + al + ' berkurang ' + nf(qn, au) + ' (' + nf(bal, au) + ' → ' + nf(Math.max(0, bal - qn), au) + ').', '2. Piutang ' + nf(qn, au) + ' tercatat, dinilai ' + rp(qn * PRICE[an]) + ' dengan harga hari ini. Total harta tidak berubah.', (!ZAKAT[an] ? '3. ' + an + ' tidak dihitung zakat mal.' : '3. ' + nf(qn, au) + ' tidak dihitung dalam zakat ' + own + ' selama dipinjamkan.'), '4. Pengingat 3 hari sebelum tiap jatuh tempo.', '5. Jatuh tempo pertama ' + fmtD(sd) + (F.mode === 'cicil' ? ', lalu tiap bulan.' : '.')] };
      save = function () {
        var k = F.mode === 'cicil' ? Math.min(nc, 8) : 1, sch = [];
        for (var i = 0; i < k; i++) sch.push([fmtD(plusM(sd, i)), +(qn / k).toFixed(3), 0, 0]);
        var it = { id: 'baru', own: own, lok: al, n: F.nama.trim(), note: F.note.trim(), a: an, qty: qn, start: '11 Nov 2026', sched: sch, due: 30 };
        return { items: [it].concat(items.filter(function (x) { return x.id !== 'baru'; })), sheet: null, pk: null, F: null, toast: 'Piutang ' + it.n + ' ' + nf(qn, au) + ' dari aset ' + own + ' tercatat', filter: 'aktif' };
      };
    } else if (sheet === 'pay') {
      var s = cur.sched[nextI < 0 ? 0 : nextI], gq = parseFloat(String(F.got).replace(',', '.')) || 0, def = s[1];
      var li = F.lok == null ? Math.max(0, LOK.indexOf(cur.lok)) : F.lok, toL = LOK[li];
      var aft = ['1. ' + cur.a + ' milik ' + cur.own + ' di ' + toL + ' bertambah ' + nf(gq, U) + '.', '2. Sisa piutang ' + nf(Math.max(0, rem(cur) - gq), U) + ' (' + rp(Math.max(0, rem(cur) - gq) * PRICE[cur.a]) + ' dengan harga hari ini).', '3. Tercatat di Riwayat sebagai "Cicilan diterima", dinilai ' + rp(PRICE[cur.a]) + (U === 'g' ? ' per gram' : '') + ', tanpa biaya.', (U === 'g' ? '4. ' + nf(gq, U) + ' kembali dihitung untuk zakat mal.' : '4. Pengingat berikutnya diatur otomatis.')];
      if (arrears(cur) > 0) aft.push((aft.length + 1) + '. Dipakai melunasi cicilan paling lama dulu. Tunggakan jadi ' + nf(Math.max(0, arrears(cur) - gq), U) + '. Tidak ada denda.');
      form = { title: 'Catat cicilan diterima', desc: cur.n + ' · jadwal ' + s[0] + ' · ' + nf(def, U) + ' · kembali ke aset ' + cur.own, primary: 'Catat cicilan', ok: gq > 0 && gq <= rem(cur) + 0.0001, after: aft,
        fields: [inField('got', 'Jumlah diterima (' + U + ')', F.got, String(def), 'decimal', 'hf-input hf-input-num', 'Sesuai jadwal ' + nf(def, U) + '. Ubah bila jumlahnya berbeda.'),
          selField('lok', 'Masuk ke lokasi', 'Pilih lokasi', toL, LOK.map(function (x, i) { return { l: x, sub: '', sel: li === i }; }))] };
      save = function () {
        var left = gq, sch = cur.sched.map(function (r) { return r.slice(); });
        for (var i = 0; i < sch.length && left > 0.0001; i++) { if (!sch[i][2]) { if (left >= sch[i][1] - 0.0001) { left -= sch[i][1]; sch[i][2] = 1; } else { sch[i][1] = +(sch[i][1] - left).toFixed(3); sch.splice(i, 0, [sch[i][0], +left.toFixed(3), 1, 0]); left = 0; } } }
        var nrem = Math.max(0, rem(cur) - gq);
        return { items: items.map(function (x) { return x.id === cur.id ? Object.assign({}, x, { sched: sch }) : x; }), sheet: null, pk: null, F: null, toast: nrem <= 0.0001 ? 'Lunas · ' + cur.n + ' sudah membayar semua' : 'Cicilan ' + nf(gq, U) + ' dicatat · Sisa piutang ' + nf(nrem, U) };
      };
    } else if (sheet === 'plan') {
      var got = cur.qty - rem(cur), r0 = rem(cur), pn = Math.max(1, Math.min(8, parseInt(F.pn, 10) || 1)), k = F.pm === 'cicil' ? pn : 1, psd = startOf('pst');
      var pf = [seg('pm', 'Cara pelunasan', F.pm)];
      if (F.pm === 'cicil') pf.push(inField('pn', 'Jumlah cicilan sisa (bulanan)', F.pn, 'Contoh: 4', 'numeric', 'hf-input hf-input-num', 'Tiap cicilan ' + nf(r0 / k, U) + '.'));
      pf.push(startField('pst', F.pm === 'cicil' ? 'Mulai melunasi' : 'Jatuh tempo', F.pm === 'cicil' ? 'Cicilan pertama jatuh tempo ' + fmtD(psd) + ', lalu tiap bulan di tanggal yang sama.' : 'Tanggal peminjam membayar sekaligus: ' + fmtD(psd) + '.'));
      pf.push(inField('pnote', 'Catatan (opsional)', F.pnote, 'Contoh: tetangga', 'text', 'hf-input', ''));
      var pa = ['1. Sisa ' + nf(r0, U) + ' dijadwalkan ulang: ' + (k > 1 ? k + ' cicilan @ ' + nf(r0 / k, U) + ', mulai ' + fmtD(psd) + '.' : 'sekali bayar pada ' + fmtD(psd) + '.'), '2. ' + nf(got, U) + ' yang sudah diterima dan Riwayat tidak berubah.'];
      if (arrears(cur) > 0) pa.push('3. Tunggakan ' + nf(arrears(cur), U) + ' ikut dijadwalkan ulang dan status terlambat hilang. Tidak ada denda.');
      pa.push((pa.length + 1) + '. Perubahan tercatat di riwayat piutang ini.');
      form = { title: 'Ubah rencana pelunasan', desc: cur.n + ' · yang sudah diterima ' + nf(got, U) + ' tidak berubah. Perubahan hanya untuk sisa ' + nf(r0, U) + '.', primary: 'Simpan perubahan', ok: r0 > 0.0001, fields: pf, after: pa };
      save = function () {
        var paid = cur.sched.filter(function (r) { return r[2]; }), nw = [];
        for (var i = 0; i < k; i++) nw.push([fmtD(plusM(psd, i)), +(r0 / k).toFixed(3), 0, 0]);
        return { items: items.map(function (x) { return x.id === cur.id ? Object.assign({}, x, { sched: paid.concat(nw), note: F.pnote.trim() }) : x; }), sheet: null, pk: null, F: null, toast: 'Rencana pelunasan diubah · sisa ' + nf(r0, U) + ', ' + (k > 1 ? k + ' cicilan' : 'sekali bayar') };
      };
    }
    var calS = st.cal === undefined ? (m === 'tambah-tanggal' ? { key: 'st', y: 2027, m: 0, pick: [2027, 0, 20] } : null) : st.cal;
    var sum = function (a) { return a.reduce(function (x, y) { return x + y; }, 0); };
    return {
      back: ['Alat', '#/alat'], view: view, d: d, sel: sel, sheet: sheet, F: F, pk: pk, filter: filter, items: items,
      total: rp(sum(open.map(val))), totUsd: root.HF.format.dolar(sum(open.map(val)), 16420), totCap: 'Dinilai dengan harga aset hari ini, jadi ikut naik turun. Tetap masuk total harta, tidak dihitung zakat.', activeN: open.length,
      filters: [['aktif', 'Aktif'], ['lunas', 'Lunas']].map(function (x) { return { k: x[0], l: x[1], pressed: filter === x[0] }; }), rows: rows,
      emptyCta: filter === 'aktif', emptyT: filter === 'aktif' ? 'Belum ada piutang' : 'Belum ada yang lunas', emptyD: filter === 'aktif' ? 'Catat aset yang Anda pinjamkan ke orang lain, lalu terima cicilannya di sini.' : 'Piutang yang sudah dibayar penuh muncul di sini.',
      showCta: view === 'detail' && !done && !sheet, form: form, save: save,
      planInit: { pm: cur.sched.filter(function (r) { return !r[2]; }).length > 1 ? 'cicil' : 'sekali', pn: String(Math.max(1, cur.sched.filter(function (r) { return !r[2]; }).length)), pst: 0, pnote: cur.note || '' },
      payInit: { got: String(cur.sched[nextI < 0 ? 0 : nextI][1]).replace('.', ','), lok: 0 },
      cal: calS ? root.HF.piutangView.cal(calS, calS.key === 'st' ? F.mode === 'cicil' : F.pm === 'cicil', TODAY) : null, calS: calS,
      calStart: function (key) { var sd2 = startOf(key); return { key: key, y: sd2[0], m: sd2[1], pick: F[key] === 'x' ? sd2 : null }; },
      topLate: open.some(function (x) { return arrears(x) > 0; }), topLateT: open.filter(function (x) { return arrears(x) > 0; }).length + ' peminjam terlambat · tunggakan ' + rp(sum(open.map(function (x) { return arrears(x) * PRICE[x.a]; }))) + '. Tanpa denda.',
      toast: toast || ''
    };
  }
  root.HF = root.HF || {};
  root.HF.piutangDemo = { vals: vals };
})(typeof globalThis !== 'undefined' ? globalThis : this);
