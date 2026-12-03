/* Catat transaksi: markup form (header, isi, footer). Hanya menghasilkan HTML dari vm (engine/catat.js); state dan klik ada di catat.js.
   Mengikuti board 04-Catat*.dc.html. Gaya: kelas ct-* di docs/design/bundle.css. Sheet ada di catat-sheets.js. */
(function (root) {
  'use strict';
  var S = root.HF.setupForm, esc = S.esc, svg = S.svg;
  var PLUS = svg(['M5 12h14', 'M12 5v14']);
  var CAL = svg(['M8 2v4', 'M16 2v4', 'M3 10h18'], 20).replace('</svg>', '<rect width="18" height="18" x="3" y="4" rx="2"></rect></svg>');
  var CAMERA = svg(['M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z'], 20).replace('</svg>', '<circle cx="12" cy="13" r="3"></circle></svg>');
  var IMG = svg(['m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21'], 24).replace('</svg>', '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"></rect><circle cx="9" cy="9" r="2"></circle></svg>');
  var CHEV = svg(['m9 18 6-6-6-6'], 18), CHEVUP = svg(['m18 15-6-6-6 6']);

  function chip(l, on, act, v) { return '<button class="hf-chip" type="button" aria-pressed="' + on + '" data-act="' + act + '" data-v="' + esc(v === undefined ? l : v) + '">' + esc(l) + '</button>'; }
  function add(act, label) { return '<button class="hf-chip hf-chip-add" type="button" data-act="' + act + '">' + PLUS + label + '</button>'; }
  /* err = pesan bila bagian ini belum dipilih (setelah Simpan diketuk): label, garis luar pilihan, dan pesan merah, seperti kolom isian yang salah. */
  function group(label, inner, id, err) {
    if (!err) return '<div class="ct-f"><span class="label ct-m"' + (id ? ' id="' + id + '"' : '') + '>' + esc(label) + '</span>' + inner + '</div>';
    return '<div class="ct-f" role="group" aria-invalid="true"><span class="label ct-m" style="color: var(--loss);"' + (id ? ' id="' + id + '"' : '') + '>' + esc(label) + '</span>' +
      inner.replace('<div class="ct-wrap">', '<div class="ct-wrap" style="outline: 1.5px solid var(--loss); outline-offset: 4px; border-radius: 12px;">') + '<span class="caption" role="alert" style="color: var(--loss);">' + esc(err) + '</span></div>';
  }
  function wrap(inner) { return '<div class="ct-wrap">' + inner + '</div>'; }
  function toggle(list, cols, act, cls) {
    return '<div class="hf-toggle ct-tg' + (cls || '') + '" role="group" style="grid-template-columns: repeat(' + cols + ', minmax(0, 1fr));">' + list.map(function (p) {
      return '<button type="button" aria-pressed="' + p.pressed + '" data-act="' + act + '" data-v="' + esc(p.key) + '"' + (p.off ? ' disabled' : '') + '>' + esc(p.l) + '</button>'; }).join('') + '</div>';
  }
  function pills(names, cur) { return names.map(function (n) { return { l: n, key: n, pressed: String(n === cur) }; }); }
  function mini(list, act) { // alih kecil (IDR USD USDT, Rp satuan)
    return '<div class="hf-toggle ct-ct" role="group">' + list.map(function (p) { return '<button type="button" aria-pressed="' + p.pressed + '" data-act="' + act + '" data-v="' + esc(p.key) + '">' + esc(p.l) + '</button>'; }).join('') + '</div>';
  }
  function num(id, label, val, act, extra) {
    return '<div class="ct-f"><label for="' + id + '" class="label ct-m">' + esc(label) + '</label><input class="hf-input hf-input-num" id="' + id + '" type="text" inputmode="decimal" value="' + esc(val) + '" data-in="' + act + '"' + (extra || '') + '></div>';
  }
  function dateBtn(id, label, text, hint) {
    return '<div class="ct-f"><span class="label ct-m" id="' + id + '">' + label + '</span><button class="hf-input hf-input-num" type="button" data-act="open-tgl" aria-labelledby="' + id + '"><span>' + esc(text) + '</span><span class="ct-m ct-ic">' + CAL + '</span></button>' +
      (hint ? '<span class="caption ct-m">' + hint + '</span>' : '') + '</div>';
  }
  function sumLine(a, b, cls, c) { return '<div class="ct-sum"><span><span class="ct-b">' + esc(a[0]) + '</span> <span class="ct-m">· ' + esc(a[1]) + '</span></span><span class="amount ct-amt ' + cls + '">' + esc(c) + '</span></div>'; }

  function header(vm) {
    return '<header class="ct-head"><h1 class="title ct-title">' + vm.title + '</h1><button type="button" class="ct-close" data-act="close" aria-label="Tutup">' + svg(['M18 6 6 18', 'm6 6 12 12'], 20) + '</button></header>';
  }

  function recorded(vm) {
    if (vm.rec && vm.rec.length) return '<section class="hf-card ct-rec" aria-label="Sudah dicatat"><span class="label ct-m ct-rec-h">Sudah dicatat · ' + vm.rec.length + ' aset</span>' + // Simpan & tambah aset lain (data nyata)
      vm.rec.map(function (r) { return '<div class="hf-detail ct-det"><div class="hf-detail-main"><span class="hf-detail-name">' + esc(r.n) + '</span><span class="hf-detail-meta">' + esc(r.m) + '</span></div><span class="hf-detail-amount">' + esc(r.q) + '</span></div>'; }).join('') + '</section>';
    return vm.showRecorded ? '<section class="hf-card ct-rec" aria-label="Sudah dicatat"><span class="label ct-m ct-rec-h">Sudah dicatat · 2 aset</span>' +
      '<div class="hf-detail ct-det"><div class="hf-detail-main"><span class="hf-detail-name">PAXG</span><span class="hf-detail-meta">Azlan · Binance</span></div><span class="hf-detail-amount">0,52 PAXG</span></div>' +
      '<div class="hf-detail ct-det"><div class="hf-detail-main"><span class="hf-detail-name">Emas fisik</span><span class="hf-detail-meta">Azlan · Brankas</span></div><span class="hf-detail-amount">8 gram</span></div></section>' : '';
  }

  function moveCards(vm) {
    var from = '<section class="hf-card ct-mv" aria-label="' + vm.fromTitle + '"><div class="ct-mv-h"><span class="hf-badge hf-badge-brand">' + vm.fromTitle + '</span><span class="caption ct-m ct-r">' + esc(vm.fromSum) + '</span></div>' +
      group(vm.ownerLabel, wrap(vm.anggota.map(function (n) { return chip(n, n === vm.fM, 'anggota'); }).join(''))) +
      group('Aset', wrap(vm.aset.map(function (n) { return chip(n, n === vm.fA, 'aset'); }).join('')), null, vm.asetMiss ? 'Pilih aset dulu.' : '') +
      group('Lokasi asal', wrap(vm.lokasi.map(function (n) { return chip(n, n === vm.fL, 'lokasi'); }).join('')), null, vm.lokMiss ? 'Pilih lokasi asal dulu.' : '') +
      '<span class="caption" style="color: ' + vm.balColor + ';">' + esc(vm.balTxt) + '</span></section>';
    var arrow = '<div class="ct-arrow"><span aria-hidden="true">' + svg(['M12 5v14', 'm19 12-7 7-7-7'], 20) + '</span></div>';
    var to = '<section class="hf-card ct-mv" aria-label="' + vm.toTitle + '"><div class="ct-mv-h"><span class="hf-badge hf-badge-gold">' + vm.toTitle + '</span><span class="caption ct-m ct-r">' + esc(vm.toSum) + '</span></div>' +
      (vm.isMoveMem ? group('Anggota penerima', wrap(vm.keAnggota.map(function (n) { return chip(n, n === vm.fR, 'ke-anggota'); }).join('')), null, vm.rMiss ? 'Pilih anggota penerima dulu.' : '') : '') +
      group(vm.keLokLabel, wrap(vm.keLokasi.map(function (n) { return chip(n, n === (vm.isMoveMem ? vm.fKa : vm.fK), 'ke-lokasi'); }).join('') + add('open-lok-to', 'Lokasi')), null, vm.krMiss ? 'Pilih lokasi tujuan dulu.' : '') + '</section>';
    return from + arrow + to;
  }

  function pick(vm) {
    return group('Anggota', wrap(vm.anggota.map(function (n) { return chip(n, n === vm.fM, 'anggota'); }).join(''))) +
      group('Aset · milik ' + vm.fM, wrap(vm.aset.map(function (n) { return chip(n, n === vm.fA, 'aset'); }).join('') + (vm.showCari ? add('open-aset', 'Aset lain') : '')), null, vm.asetMiss ? 'Pilih aset dulu.' : '') +
      group('Lokasi', wrap(vm.lokasi.map(function (n) { return chip(n, n === vm.fL, 'lokasi'); }).join('') + (vm.showPlusLok ? add('open-lok-from', 'Lokasi') : '')), null, vm.lokMiss ? 'Pilih lokasi dulu.' : '');
  }

  function tradeBlock(vm) {
    var payRow = '<div class="ct-f"><span class="label ct-m">' + vm.payLabel + '</span>' + wrap(vm.payPills.map(function (p) { return chip(p.l, p.pressed, 'pay', p.key); }).join('') +
      '<button class="hf-chip hf-chip-add" type="button" data-act="open-bayar">' + vm.payMoreL + '</button>') + '<span class="caption" style="color: ' + vm.payColor + ';">' + esc(vm.payNote) + '</span></div>';
    var curs = vm.curTabs.map(function (c) { return { l: c, key: c, pressed: String(vm.curSel === c) }; });
    var price = '<div class="ct-f"><div class="ct-lr ct-lt"><label for="hrg" class="label ct-m">' + vm.pLabel + '</label>' +
      (vm.curFree ? mini(curs, 'cur') : '<span class="hf-badge">dalam <span>' + vm.cur + '</span> · ikut alat bayar</span>') + '</div><input class="hf-input hf-input-num" id="hrg" type="text" inputmode="decimal" value="' + esc(vm.pv) + '" data-in="pv" style="border-color: ' + (vm.pMiss || vm.nErr.pv ? 'var(--loss)' : 'var(--line-strong)') + ';"></div>';
    var kurs = vm.showKurs ? '<div class="ct-f"><label for="kurs" class="label ct-m">Rp per 1 ' + vm.cur + '</label><div class="ct-kv"><input class="hf-input hf-input-num" id="kurs" type="text" inputmode="decimal" value="' + esc(vm.kv) + '" data-in="kv" style="flex: 1; padding: 0 ' + vm.kvPad + ' 0 12px;' + (vm.kMiss || vm.nErr.kv ? ' border-color: var(--loss);' : '') + '">' +
      (vm.kvManual ? '<button type="button" class="ct-kv-reset" data-act="reset-kv" aria-label="Kembali ke kurs otomatis" title="Kembali ke kurs otomatis">' + svg(['M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8', 'M3 3v5h5'], 18) + '</button>' : '') +
      '</div><span class="caption ct-m ct-live">' + (vm.kvLive ? '<span class="hf-live" aria-hidden="true"></span>' : '') + esc(vm.kursNote) + '</span>' + (vm.nErr.kv ? galat('kv', vm.nErr.kv) : '') + '</div>' : '';
    var fee = '<div class="ct-fee" style="grid-template-columns: ' + (vm.showKurs ? 'repeat(2, minmax(0, 1fr))' : '1fr') + ';"><div class="ct-f"><label for="biaya" class="label ct-m">Biaya (opsional)</label><input class="hf-input hf-input-num" id="biaya" type="text" inputmode="decimal" value="' + esc(vm.fee) + '" data-in="fee"><span class="caption ct-m">dalam ' + vm.cur + '</span></div>' + kurs + '</div>';
    return payRow + price + fee;
  }

  function moveFee(vm) {
    var u = vm.feeUnits.map(function (c) { return { l: c, key: c, pressed: String(vm.feeUnit === c) }; });
    return '<div class="ct-f"><div class="ct-lr ct-lt"><label for="biayaP" class="label ct-m">Biaya (opsional)</label>' + mini(u, 'fu') + '</div><input class="hf-input hf-input-num" id="biayaP" type="text" inputmode="decimal" value="' + esc(vm.fee) + '" data-in="fee"><span class="caption ct-m">' + vm.feeNote + '</span></div>';
  }
  function awalBlock(vm) {
    var curs = vm.curTabs.map(function (c) { return { l: c, key: c, pressed: String(vm.curSel === c) }; });
    if (vm.isKas) return dateBtn('tglA', 'Tanggal saldo', vm.tglAwal, 'Ubah bila sudah dimiliki sejak lama.'); // Rupiah: harganya selalu 1, tidak ada harga beli
    return '<div class="ct-f"><div class="ct-lr ct-lt"><label for="avg" class="label ct-m">Harga beli rata-rata (opsional)</label>' + mini(curs, 'cur') + '</div><input class="hf-input hf-input-num" id="avg" type="text" inputmode="decimal" value="' + esc(vm.avg) + '" placeholder="Kosongkan bila tidak tahu" data-in="avg"><span class="caption ct-m ct-note-i"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg><span>Per ' + esc(vm.unit) + ', dari catatan lama atau pernyataan pialang. Bila dikosongkan, untung-rugi aset ini tidak dihitung. Nilai aset tetap memakai harga hari ini.</span></span></div>' +
      dateBtn('tglA', 'Tanggal saldo', vm.tglAwal, 'Ubah bila sudah dimiliki sejak lama.');
  }

  function fotoRow(vm) {
    var f = vm.foto;
    if (f && f.ok) {
      return '<div class="ct-fo"><div class="ct-fo-r"><span class="ct-fo-th">' + (f.thumb ? '<img src="' + esc(f.thumb) + '" alt="">' : IMG) + '</span><span class="ct-fo-t"><span class="ct-fo-n">' + esc(f.nama) + '</span><span class="caption ct-m">Dikecilkan · ' + f.kb + ' KB · diunggah saat disimpan</span></span></div>' +
        '<div class="ct-fo-a"><button class="hf-btn hf-btn-ghost" type="button" data-act="open-foto">Ganti foto</button><button class="hf-btn hf-btn-ghost hf-btn-danger" type="button" data-act="del-foto">Hapus foto</button></div></div>';
    }
    var err = f && f.ok === false;
    return '<button type="button" class="ct-photo" data-act="open-foto"><span class="ct-photo-ic">' + CAMERA + '</span><span class="ct-photo-tx"><span class="ct-photo-t">Lampirkan foto</span><span class="caption" style="color: ' + (err ? 'var(--loss)' : 'var(--ink-muted)') + ';">' +
      (err ? 'Foto tidak bisa dipakai. Pilih JPG atau PNG, paling besar 10 MB.' : 'Nota, struk, atau tangkapan layar') + '</span></span><span class="ct-m ct-ic">' + CHEV + '</span></button>';
  }
  function proof(vm) {
    return '<section class="ct-f" aria-label="Bukti"><div class="ct-lr ct-base"><span class="label ct-m">Bukti</span><span class="caption ct-m">opsional</span></div><div class="hf-card ct-proof">' + fotoRow(vm) +
      '<label for="nota" class="ct-nota"><span class="ct-photo-t">No. referensi</span><input class="hf-input" id="nota" type="text" placeholder="No. nota, ID order, atau tx hash" data-in="nota" value="' + esc(vm.nota) + '"><span class="caption ct-m ct-n4">Dipakai agar import ulang tidak dobel.</span></label></div></section>' +
      '<button class="hf-btn hf-btn-ghost ct-more" type="button" data-act="toggle-pajak" aria-expanded="' + vm.pajakOn + '">' + (vm.pajakOn ? CHEVUP : PLUS) + 'Pajak, catatan</button>' + (vm.pajakOn ? taxFields(vm) : '');
  }
  function taxFields(vm) {
    return '<div class="ct-f"><label for="pajak" class="label ct-m">Pajak (opsional)</label><input class="hf-input hf-input-num" id="pajak" type="text" inputmode="decimal" value="' + esc(vm.pajakV) + '" placeholder="0" data-in="pajakV"><span class="caption ct-m">dalam ' + esc(vm.cur) + '. Bagian dari total dibayar.</span></div>' +
      '<div class="ct-f"><label for="catatan" class="label ct-m">Catatan (opsional)</label><textarea class="hf-input ct-note" id="catatan" rows="3" placeholder="Contoh: beli saat harga turun" data-in="catatanV">' + esc(vm.catatanV) + '</textarea><span class="caption ct-m">Hanya terlihat di Riwayat.</span></div>';
  }

  /* Galat penulisan angka: pesan merah di bawah kolom, dan tombol usulan perbaikan bila ada. */
  function galat(k, e) {
    return '<div class="ct-ne" role="alert"><span class="caption ct-err">' + esc(e.pesan) + '</span>' + (e.perbaiki ? '<button type="button" class="ct-fix" data-act="fix-num" data-f="' + k + '">Ubah jadi ' + esc(e.perbaiki) + '</button>' : '') + '</div>';
  }
  function withErrors(h, vm) {
    Object.keys(vm.nErr).filter(function (k) { return k !== 'kv'; }).forEach(function (k) {
      var re = new RegExp('(<input[^>]*data-in="' + k + '"[^>]*>)');
      h = h.replace(re, function (m) {
        var tag = /aria-invalid/.test(m) ? m : m.replace('data-in="' + k + '"', 'data-in="' + k + '" aria-invalid="true"');
        return tag + galat(k, vm.nErr[k]);
      });
    });
    return h;
  }

  function main(vm) {
    var h = '';
    if (vm.isUbah) h += '<div class="ct-lock"><div class="ct-lock-r"><span class="label ct-m">Jenis transaksi</span><span class="hf-badge hf-badge-brand ct-lock-b">' + esc(vm.jenisRo) + '</span></div><span class="caption ct-m">Terkunci karena terhubung ke catatan lain. Salah jenis? Hapus lalu catat ulang.</span></div>';
    if (vm.showJenis) h += toggle(['Beli', 'Jual', 'Masuk', 'Keluar', 'Pindah'].map(function (l) { return { l: l, key: l, pressed: String(vm.fJ === l) }; }), 5, 'jenis');
    if (vm.isMove) h += toggle([['lokasi', 'Antar lokasi'], ['anggota', 'Antar anggota']].map(function (x) { return { l: x[1], key: x[0], pressed: String(vm.fP === x[0]) }; }), 2, 'sub');
    h += '<p class="ct-hint" style="margin: ' + vm.hintMt + ' 0 0;">' + esc(vm.modeHint) + (vm.showSaldoLink ? ' <a class="ct-link" data-act="saldo-awal">Punya aset lama yang belum tercatat? Catat saldo awal.</a>' : '') + '</p>';
    if (vm.isUbah) h += '<div class="ct-ubah"><span class="ct-ubah-i">' + svg(['M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8', 'M21 3v5h-5'], 18) + '</span><span>' + esc(vm.ubahNote) + '</span></div>';
    h += recorded(vm);
    h += vm.isMove ? moveCards(vm) : pick(vm);
    if (vm.showAsal) h += group(vm.asalLabel, wrap(vm.asalList.map(function (n) { return chip(n, n === vm.fS, 'asal'); }).join('')));
    if (vm.showTgl) h += dateBtn('tglL', 'Tanggal', vm.tglTxt);
    h += '<div class="ct-f"><label for="jml" class="label ct-m">' + esc(vm.qLabel) + '</label><input class="hf-input hf-input-num" id="jml" type="text" inputmode="decimal" value="' + esc(vm.q) + '" data-in="qv" aria-invalid="' + (vm.qErr || vm.qMiss || !!vm.nErr.qv) + '" style="border-color: ' + (vm.qErr || vm.qMiss || vm.nErr.qv ? 'var(--loss)' : 'var(--line-strong)') + ';">' +
      (vm.showBalQ ? '<span class="caption" style="color: ' + vm.balColor + ';">' + esc(vm.balTxt) + '</span>' : '') + '</div>';
    if (vm.isTrade) h += tradeBlock(vm);
    if (vm.isMove) h += moveFee(vm);
    if (vm.awal) h += awalBlock(vm);
    return withErrors(h + proof(vm), vm);
  }

  function footer(vm) {
    var h = '';
    if (vm.isMoveMem) {
      h += '<div class="ct-impact" aria-label="Dampak ke saldo">' + sumLine([vm.fM, vm.fL], '', 'ct-loss', vm.minusTxt) + sumLine([vm.fR, vm.recNote], '', 'ct-brand', vm.plusTxt) +
        (vm.hasFee ? '<div class="ct-sum"><span class="ct-m">Biaya</span><span class="amount ct-amt ct-loss">−' + esc(vm.feeTxt) + '</span></div>' : '') + '<span class="caption ct-m">' + vm.famNote + '</span></div>';
    }
    if (vm.showTotal) h += '<div class="ct-tot"><span class="label ct-m">' + vm.totLabel + '</span><span class="amount ct-tot-v">' + esc(vm.totValue) + '</span></div>';
    if (vm.missOn) h += '<span class="caption" style="color: var(--loss);">' + esc(vm.missTxt) + '</span>';
    if (vm.saveErr) h += '<span class="caption" role="alert" style="color: var(--loss);">' + esc(vm.saveErr) + '</span>';
    h += '<button class="hf-btn hf-btn-primary hf-btn-block" type="button" data-act="save" aria-disabled="' + vm.invalid + '" style="opacity: ' + (vm.invalid ? '0.45' : '1') + '; pointer-events: ' + (vm.invalid ? 'none' : 'auto') + ';">' + vm.saveLabel + '</button>';
    if (vm.isUbah) h += '<button class="hf-btn hf-btn-ghost hf-btn-block hf-btn-danger" type="button" data-act="hapus-trx">Hapus transaksi</button>';
    if (vm.awal) h += '<button class="hf-btn hf-btn-ghost hf-btn-block" type="button" data-act="save-more">Simpan &amp; tambah aset lain</button>';
    return h;
  }

  root.HF = root.HF || {};
  root.HF.catatView = { header: header, main: main, footer: footer, chip: chip, toggle: toggle, pills: pills, group: group, wrap: wrap, add: add, PLUS: PLUS };
})(typeof globalThis !== 'undefined' ? globalThis : this);
