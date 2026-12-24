/**
 * DATA CONTOH (demo) untuk Zakat mal, disalin dari logika board 08-Zakat* (renderVals). Dipakai dengan `?demo=<keadaan>#/zakat`.
 * Keadaan = prop `mulai` board. `dari=beranda` mengganti tautan kembali (board 2s; 2g, 2h, 2j juga dibuka dari Beranda).
 * Bisa dihapus bersama src/demo/. Bentuk keluaran sama dengan HF.zakatView.fromState (lihat src/web/screens/zakat.js).
 */
(function (root) {
  'use strict';
  var BERANDA = ['mendekati', 'terlambat', 'bayar', 'bayar-usd'];

  /** st = keadaan layar (zM, view, sheet, src, pick, rem, paid, toast); kosong = bawaan board untuk `mulai`. */
  function vals(mulai, st, dari) {
    st = st || {};
    var MEM = ['Azlan', 'Al Ghafiqi', 'M. Yahya', 'Yumna'];
    var kosong = mulai === 'kosong';
    var low = mulai === 'pilih-aset-bawah' || mulai === 'bayar-aset-bawah' || mulai === 'dibayar-aset-bawah';
    var regain = mulai === 'nishob-tercapai';
    var paid = st.paid === undefined ? (['dibayar', 'riwayat', 'dibayar-toast', 'dibayar-aset-toast', 'dibayar-aset-bawah'].indexOf(mulai) >= 0) : !!st.paid;
    var ph0 = mulai === 'terlambat' ? 'late' : ((['jatuh-tempo', 'bayar', 'bayar-usd', 'dibayar-toast', 'bayar-aset', 'pilih-aset', 'dibayar-aset-toast'].indexOf(mulai) >= 0 || low) ? 'due' : ((mulai === 'mendekati' || mulai === 'pengingat') ? 'soon' : 'run'));
    var phase = paid ? 'paid' : ph0;
    var src = st.src === undefined ? ((['bayar-aset', 'pilih-aset', 'dibayar-aset-toast'].indexOf(mulai) >= 0 || low) ? 'aset' : 'luar') : st.src;
    var pk = low ? 604 : (regain ? 597 : 612);
    var dc = function (n) { return String(n).replace('.', ','); };
    var rp = function (n) { return 'Rp ' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
    var cutG = +(pk * 0.025).toFixed(1), cutRp = Math.round(cutG * 46600);
    var KURS = 16420, usd = function (v) { return root.HF.format.dolar(v, KURS); }, u2 = function (v) { return (v / KURS).toFixed(2).replace('.', ','); };
    var AS = [['Perak fisik · Brankas', dc(pk) + ' g', dc(cutG) + ' g'], ['Emas fisik · Brankas', '8 g', '0,30 g'], ['PAXG · Binance', '0,52 oz', '0,0096 oz'], ['IDR · Brankas', 'Rp 4,3 jt', rp(cutRp)], ['USDT · Binance', '50 USDT', u2(cutRp) + ' USDT']];
    var pick = st.pick === undefined ? 0 : st.pick, A = AS[pick];
    // Jumlah dibayar: diketik dalam IDR atau USD; aset dolar langsung memakai USD.
    var cur = st.cur || (mulai === 'bayar-usd' || (src === 'aset' && pick === 4) ? 'USD' : 'IDR'), tulis = function (v, c) { return !(v > 0) ? '' : c === 'USD' ? u2(v) : rp(v).replace('Rp ', ''); };
    var payIdr = st.amt != null ? root.HF.angka.nilai(st.amt) * (cur === 'USD' ? KURS : 1) : cutRp;
    var afterG = +(pk - cutG).toFixed(1);
    var perakAfter = (paid && src === 'aset' && pick === 0) ? afterG : pk, belowAfter = perakAfter < 595, perakTxt = dc(perakAfter);
    var view = st.view || (mulai === 'riwayat' ? 'hist' : 'main');
    var sheet = st.sheet === undefined ? (mulai === 'info' ? 'info' : (mulai === 'pengingat' ? 'rem' : ((mulai === 'bayar' || mulai === 'bayar-usd' || mulai === 'bayar-aset' || mulai === 'bayar-aset-bawah') ? 'bayar' : ((mulai === 'pilih-aset' || mulai === 'pilih-aset-bawah') ? 'pilih' : null)))) : st.sheet;
    var remOn = st.rem || [true, true, true, true, true];
    var REM = ['30 hari sebelum jatuh tempo', '7 hari sebelum jatuh tempo', '1 hari sebelum jatuh tempo', 'Pada hari jatuh tempo', 'Tiap hari setelah jatuh tempo, sampai dibayar'];
    var hRange = { due: '20 Nov 2025 – 9 Nov 2026', late: '10 Nov 2025 – 30 Okt 2026' };
    var hAzlan = phase === 'late' ? { start: '10 Nov 2025', day: 354, due: '30 Okt 2026', reset: '', done: true } : (phase === 'due' ? { start: '20 Nov 2025', day: 354, due: '9 Nov 2026', reset: '', done: true } : (phase === 'soon' ? { start: '3 Des 2025', day: 342, due: '22 Nov 2026', reset: '' } : (regain ? { start: '3 Des 2026', day: 1, due: '± 22 Nov 2027', reset: '' } : (paid ? (belowAfter ? undefined : { start: '9 Nov 2026', day: 1, due: '± 29 Okt 2027', reset: '' }) : { start: '20 Agu 2026', day: 76, due: '± 9 Agu 2027', reset: 'Terakhir diulang 2 Agu: sempat turun ke 580 g.' }))));
    var ZK = {
      'Azlan': [['Emas', 38.3, 85, 'fisik 8 · digital 30,3 g'], ['Perak', perakAfter, 595, 'fisik ' + perakTxt + ' g · digital 0 g', hAzlan]],
      'Al Ghafiqi': [['Emas', 4.3, 85, 'digital 4,3 g'], ['Perak', 0, 595, 'tidak ada']],
      'M. Yahya': [['Emas', 4.2, 85, 'digital 4,2 g'], ['Perak', 4, 595, 'fisik 4 g']],
      'Yumna': [['Emas', 0.5, 85, 'digital 0,5 g'], ['Perak', 0, 595, 'tidak ada']]
    };
    var zM = st.zM || (mulai === 'belum-nisab' ? 'M. Yahya' : 'Azlan');
    var gf = function (v) { return String(v).replace('.', ',') + ' g'; };
    var cards = kosong ? [] : ZK[zM].map(function (z) {
      var k = z[0], g = z[1], n = z[2], parts = z[3], h = z[4];
      var near = !!h && !h.done && g < n * 1.05;
      var hint = !h && g > 0 ? 'Kurang ' + gf(+(n - g).toFixed(1)) + ' lagi. Haul mulai otomatis saat nishob tercapai.' : '';
      return { k: k, n: n + ' g', g: gf(g), parts: parts, w: Math.min(100, g / n * 100).toFixed(0) + '%', aria: gf(g) + ' dari nishob ' + n + ' g',
        run: !!h, hw: h ? (h.day / 354 * 100).toFixed(0) + '%' : '0%', day: h ? h.day : 0, dates: h ? 'Mulai ' + h.start + ' · selesai ' + h.due : '',
        status: h ? (h.done ? 'Haul selesai' : 'Haul berjalan') : (g >= n ? 'Mencapai nishob' : (g > 0 ? 'Belum nishob' : 'Tidak ada')),
        statusCls: h ? 'hf-badge hf-badge-gold' : 'hf-badge', warn: near, warnText: near ? 'Hanya ' + gf(+(g - n).toFixed(1)) + ' di atas nishob. Bila turun di bawah nishob, hitungan haul diulang. ' + h.reset : '', hint: hint };
    });
    var az = zM === 'Azlan', canPay = az && (phase === 'due' || phase === 'late');
    var P = '2,5% × ' + dc(pk) + ' g = ' + dc(cutG) + ' g perak × Rp 46.600 per gram (harga otomatis).';
    var dueAmt = canPay ? rp(cutRp) : (az && phase === 'soon' ? '± ' + rp(cutRp) : 'Rp 0');
    var dueLabel = az && phase === 'soon' ? 'Perkiraan zakat mal ' + zM : 'Zakat mal ' + zM;
    var dueNote = !az ? 'Belum ada haul yang selesai.' : ({ due: P + ' Haul selesai hari ini, 9 Nov 2026.', late: P + ' Haul selesai 30 Okt 2026. Bila dibayar hari ini, haul berikutnya dihitung dari 9 Nov 2026.', soon: 'Dihitung dengan harga hari ini, dinilai ulang saat jatuh tempo 22 Nov 2026.', paid: 'Terakhir dibayar 9 Nov 2026: ' + rp(cutRp) + ' (zakat perak). ' + (belowAfter ? 'Haul berikutnya belum berjalan: perak ' + dc(perakAfter) + ' g, di bawah nishob 595 g. Haul mulai saat nishob tercapai lagi.' : 'Haul berikutnya selesai ± 29 Okt 2027.'), run: regain ? 'Belum ada haul yang selesai. Haul perak dimulai lagi 3 Des 2026, saat perak mencapai nishob 595 g, dan selesai ± 22 Nov 2027.' : 'Belum ada haul yang selesai. Haul perak selesai ± 9 Agu 2027.' })[phase];
    var bd = !az ? null : ({ due: ['Jatuh tempo hari ini', 'hf-badge hf-badge-gold'], late: ['Terlambat 10 hari', 'hf-badge hf-badge-loss'], soon: ['13 hari lagi', 'hf-badge hf-badge-gold'] })[phase];
    var running = !az || !hAzlan ? [] : (phase === 'due' || phase === 'late') ? [] : [{ a: 'Perak · Azlan', m: 'Mulai ' + hAzlan.start + ' · selesai ' + hAzlan.due, v: 'Hari ' + hAzlan.day, b: 'berjalan', bcls: 'hf-badge hf-badge-gold' }];
    var rng = hRange[ph0] || hRange.due;
    var done = az && (paid || phase === 'due' || phase === 'late') ? [{ a: 'Perak · Azlan', m: rng + (paid && ph0 === 'late' ? ' · dibayar 9 Nov 2026 (terlambat)' : ''), v: rp(cutRp), u: usd(cutRp), b: paid ? 'dibayar' : 'belum dibayar', bcls: paid ? 'hf-badge hf-badge-brand' : 'hf-badge hf-badge-loss' }] : [];
    var remN = remOn.filter(Boolean).length;
    var d = dari || (BERANDA.indexOf(mulai) >= 0 ? 'beranda' : 'alat');
    return {
      dari: d, members: MEM, zM: zM, kosong: kosong, view: view, sheet: sheet, src: src, pick: pick, paid: paid, rem: remOn,
      cards: cards, dueAmt: dueAmt, dueUsd: canPay ? usd(cutRp) : (az && phase === 'soon' ? '± ' + usd(cutRp) : ''), dueNote: dueNote, canPay: canPay, dueLabel: dueLabel, dueBadge: bd ? bd[0] : '', dueBadgeCls: bd ? bd[1] : '',
      payTitle: 'Zakat mal perak · Azlan · haul ' + rng, remSum: remN ? 'Aktif · ' + remN + ' pengingat' : 'Mati',
      hargaLabel: 'Harga acuan zakat · otomatis, 14.32', hargaText: 'Emas Rp 2.380.000/g · Perak Rp 46.600/g', hargaUsd: 'Emas ' + root.HF.format.usd(2380000 / KURS, 2) + '/g · Perak ' + root.HF.format.usd(46600 / KURS, 2) + '/g',
      nisabInfo: 'Batas wajib zakat: 85 g emas dan 595 g perak, dihitung terpisah. Emas dan perak digital (PAXG, XAUT, ETF) ikut dihitung dalam gram.',
      remCap: 'Muncul di Beranda untuk Pengelola. Jatuh tempo berikutnya 22 Nov 2026.', remOpts: REM.map(function (t, i) { return { t: t, on: !!remOn[i] }; }),
      remSample: 'Zakat perak Azlan jatuh tempo 7 hari lagi (22 Nov 2026). Perkiraan Rp 712.980.',
      srcOpts: [['luar', 'Dari luar Hartafolio', 'Uang tunai atau rekening Anda. Aset di aplikasi tidak berkurang.'], ['aset', 'Dari aset di Hartafolio', 'Mengurangi aset yang Anda pilih dan dicatat sebagai transaksi Zakat.']].map(function (o) { return { k: o[0], t: o[1], d: o[2], on: src === o[0] }; }),
      fromAset: src === 'aset', pickName: A[0], pickCut: A[2], pickBal: A[1], cur: cur, curs: ['IDR', 'USD'], payAmt: tulis(cutRp, cur), payLain: st.amt != null ? tulis(payIdr, cur === 'USD' ? 'IDR' : 'USD') : null,
      payEq: payIdr > 0 ? (cur === 'USD' ? 'Setara ' + rp(payIdr) + ' dengan kurs ' + rp(KURS) + '.' : 'Setara ' + usd(payIdr) + '.') : '',
      payCap: '2,5% × ' + dc(pk) + ' g = ' + dc(cutG) + ' g, dinilai Rp 46.600 per gram. Ubah bila Anda membayar jumlah lain.', payDate: 'Hari ini · 9 Nov 2026',
      nearWarn: src === 'aset' && pick === 0 && afterG >= 595, belowWarn: src === 'aset' && pick === 0 && afterG < 595,
      belowTxt: 'Sisa perak ' + dc(afterG) + ' g, ' + dc(+(595 - afterG).toFixed(1)) + ' g di bawah nishob (595 g). Setelah dibayar, haul baru belum mulai. Haul dihitung lagi sejak perak Azlan mencapai 595 g kembali.',
      nearTxt: 'Sisa perak ' + dc(afterG) + ' g, hanya ' + dc(+(afterG - 595).toFixed(1)) + ' g di atas nishob. Bila turun di bawah nishob, hitungan haul diulang.',
      pickCap: 'Aset Azlan. Jumlah yang berkurang dihitung dari ' + rp(cutRp) + ' pada harga hari ini.',
      pickOpts: AS.map(function (x, i) { return { n: x[0], cut: x[2], cap: i === 0 ? 'Saldo ' + x[1] + ' · sisa ' + dc(afterG) + ' g' + (afterG < 595 ? ', di bawah nishob' : '') : 'Saldo ' + x[1], low: i === 0 && afterG < 595, on: pick === i }; }),
      afterLines: src === 'aset' ? ['1. ' + A[0] + ' berkurang ' + A[2] + (pick === 0 ? ' (' + dc(pk) + ' → ' + dc(afterG) + ' g).' : '.'), '2. Transaksi "Zakat" tercatat di Riwayat, harga pasar saat bayar, tanpa biaya.', (pick === 0 && afterG < 595 ? '3. Haul perak Azlan ditutup sebagai dibayar. Haul baru BELUM mulai karena sisa perak di bawah nishob. Haul mulai saat perak Azlan mencapai 595 g lagi.' : '3. Haul perak Azlan ditutup sebagai dibayar. Haul baru mulai pada tanggal bayar, selesai ± 29 Okt 2027.'), '4. Pengingat berhenti.'] : ['1. Haul perak Azlan ditutup sebagai dibayar.', '2. Haul baru mulai pada tanggal bayar dan selesai ± 29 Okt 2027, termasuk bila pembayaran terlambat.', '3. Pengingat berhenti. Pembayaran tampil di Riwayat haul. Nilai aset Anda tidak berubah.'],
      toast: st.toast === undefined ? (mulai === 'dibayar-toast' || mulai === 'dibayar-aset-toast' || mulai === 'dibayar-aset-bawah') : !!st.toast,
      toastTxt: src === 'aset' ? 'Zakat dicatat · ' + A[0].split(' · ')[0] + ' berkurang ' + A[2] : 'Pembayaran zakat ' + (cur === 'USD' ? usd(cutRp) : rp(cutRp)) + ' dicatat',
      histGroups: [{ t: 'Berjalan', rows: kosong ? [] : running, emptyText: 'Tidak ada haul yang berjalan.' }, { t: 'Selesai', rows: done, emptyText: 'Belum ada haul yang selesai.' }]
    };
  }
  root.HF = root.HF || {};
  root.HF.zakatDemo = { vals: vals };
})(typeof globalThis !== 'undefined' ? globalThis : this);
