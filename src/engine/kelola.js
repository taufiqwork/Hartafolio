/**
 * Aturan aset keluarga dan isi lembarnya (Ubah, Hapus, Tambah, Aset tersembunyi, Saldo awal) di layar Harga aset. JS murni, tanpa DOM. Aturan
 * hapus/sembunyikan/harga di sini dipakai bersama oleh layar, tiruan dev, dan server (src/gas/AsetKelola.js), supaya tidak ada dua versi aturan.
 * Daftarnya (kelompok, baris, tren) disusun HF.hargaAset. Satu baris aset: { id, a: nama tampil, kelas, per: 'per gram', auto, b: teks harga, h: Rupiah per satuan|null,
 *   u: teks dolar, diisi: 'diisi 2 Nov'|'', own, sold: 'terjual habis Agu 2026'|'', perlu, n: jumlah transaksi, unit, kunci, canAuto, mata, simbol }.
 *   Data contoh (src/demo/harga-aset-demo.js) dan data nyata (fromState) sama bentuk.
 */
(function (root) {
  'use strict';
  var KELAS = ['Emas', 'Perak', 'Crypto', 'Saham', 'Reksa dana', 'Mata uang', 'Properti', 'Lainnya'];
  var BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  function F() { return root.HF.format; }
  function num(s) { return Number(String(s == null ? '' : s).replace(/\./g, '').replace(',', '.')); }
  function lab(a) { return a.sumber_harga === 'manual' ? a.nama : (a.bentuk === 'Fisik' ? a.nama + ' fisik' : a.simbol); }
  function tglPendek(d) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(d || '')); return m ? (+m[3]) + ' ' + BLN[+m[2] - 1] : ''; }
  function blnTahun(d) { var m = /^(\d{4})-(\d{2})/.exec(String(d || '')); return m ? BLN[+m[2] - 1] + ' ' + m[1] : ''; }
  function perLabel(a) {
    if (a.kelas === 'Mata uang') return a.nama;
    var u = a.kelas === 'Crypto' && a.satuan === 'koin' ? a.simbol : (a.satuan === 'koin' ? 'token' : a.satuan); // token emas/perak yang tadinya Crypto memakai 'token'
    return 'per ' + u + (a.mata_uang_harga === 'USD' && a.sumber_harga !== 'coingecko' ? ' · US$' : '');
  }
  function canAuto(a) { return ['coingecko', 'logam', 'saham', 'reksa', 'kurs', 'tetap'].indexOf(a.sumber_harga) >= 0; }
  function isKunci(a) { return a.kunci_manual === true || a.kunci_manual === 'TRUE' || a.kunci_manual === 'true'; }

  /** Teks harga untuk daftar: Rp penuh; aset berharga USD yang diisi manual tampil "US$ 33,10". */
  function hargaTeks(a, p, kurs, auto) {
    if (a.sumber_harga === 'tetap') return '';
    if (a.sumber_harga === 'kurs' && (a.kode_sumber || 'USD') === 'USD') return kurs > 0 ? F().rupiah(Math.round(kurs)) : '';
    if (!p || !(p.harga > 0)) return '';
    if (!auto && p.mata_uang === 'USD') return 'US$ ' + F().number(p.harga, 2);
    var idr = p.mata_uang === 'USD' || p.mata_uang === 'USDT' ? p.harga * (kurs || 0) : p.harga;
    return idr > 0 ? F().rupiah(Math.round(idr)) : '';
  }

  /** Aturan hapus: 'tolak' (masih dimiliki), 'sembunyikan' (sudah terjual habis tapi punya riwayat), 'hapus' (belum pernah dipakai). */
  function hapusKeputusan(r) { return r.own ? 'tolak' : (r.n > 0 ? 'sembunyikan' : 'hapus'); }

  /** Aturan Sumber harga + isi harga manual. Mengembalikan teks galat atau ''. */
  function cekUbah(r, o) {
    if (!String(o.nama || '').trim()) return 'Nama aset wajib diisi.';
    if (o.otomatis && !r.canAuto) return 'Aset ini tidak punya sumber harga otomatis.';
    if (!o.otomatis && !(num(o.harga) > 0) && !r.punyaHarga) return 'Isi harga per ' + r.unit + '.';
    if (r.jenisBisa && (o.kelas === 'Emas' || o.kelas === 'Perak') && !(num(o.gram) > 0)) return 'Isi setara gram per token.';
    return '';
  }

  /** Fakta per aset dari transaksi dan piutang: held (masih dimiliki), jml (jumlah transaksi apa pun statusnya), last (tanggal terakhir). */
  function stats(state) {
    var Lg = root.HF.ledger, allTrx = (state && state.transaksi) || [], trx = allTrx.filter(function (t) { return !t.status || t.status === 'aktif'; });
    var bal = Lg.balances(trx), held = {}, jml = {}, last = {}, qty = {}, mem = {};
    Object.keys(bal).forEach(function (k) {
      if (!(bal[k] > 0)) return;
      var q = Lg.parseKey(k); held[q.aset_id] = true; qty[q.aset_id] = (qty[q.aset_id] || 0) + bal[k]; (mem[q.aset_id] = mem[q.aset_id] || {})[q.anggota_id] = 1;
    });
    ((state && state.piutang) || []).forEach(function (p) { if (p.status !== 'lunas') held[p.aset_id] = true; });
    allTrx.forEach(function (t) {
      [t.aset_id, t.alat_bayar_aset_id].forEach(function (id) { if (id) { jml[id] = (jml[id] || 0) + 1; if (!last[id] || String(t.tanggal) > last[id]) last[id] = String(t.tanggal); } });
    });
    return { held: held, jml: jml, last: last, trx: trx, qty: qty, mem: mem };
  }

  /** Mata uang harga manual: dolar hanya untuk saham luar negeri; aset lain diisi dalam Rupiah. */
  function mataManual(a) { return a.sumber_harga === 'saham' && a.mata_uang_harga === 'USD' ? 'USD' : 'IDR'; }

  /** Galat bila aksi pada aset tidak boleh ('' = boleh). r = { a, own, n }, status = status aset di Sheet. */
  function cekStatus(r, status, aksi) {
    if (aksi === 'tampilkan') return status === 'tersembunyi' ? '' : r.a + ' tidak sedang tersembunyi.';
    if (status !== 'aktif') return r.a + ' tidak ada di daftar.';
    if (r.own) return r.a + ' masih dimiliki. Jual atau pindahkan dulu sampai saldonya nol.';
    if (aksi === 'hapus' && r.n > 0) return r.a + ' sudah punya riwayat, jadi tidak bisa dihapus. Sembunyikan saja.';
    return '';
  }

  /**
   * Data nyata. Aset tersembunyi dipisah; yang dihapus tidak tampil. Dimiliki = saldo > 0 di mana pun, atau piutang berjalan.
   * "Perlu diisi" = tidak ada harga yang bisa dipakai (sama dengan titik merah Aset).
   */
  function fromState(state) {
    var B = root.HF.beranda, V = root.HF.valuation, st = stats(state);
    var held = st.held, jml = st.jml, last = st.last, qty = st.qty, mem = st.mem, hp = B.hargaPerkiraan(state, st.trx);
    var harga = (state.harga && state.harga.terakhir) || {};
    function row(a) {
      var auto = canAuto(a) && !isKunci(a), p = harga[a.aset_id] || hp.prices[a.aset_id], h = V.hargaIdr(a, hp.prices, hp.kurs);
      var man = harga[a.aset_id] && harga[a.aset_id].status === 'manual' ? harga[a.aset_id] : null;
      var perlu = a.sumber_harga !== 'tetap' && h === null && !!held[a.aset_id]; // hanya aset yang dimiliki butuh harga; yang belum dimiliki cukup kosong
      return { id: a.aset_id, a: lab(a), nama: a.nama, info: root.HF.asetInfo.dariAset(a, lab(a)), kelas: a.kelas, per: perLabel(a), unit: a.satuan, auto: auto, canAuto: canAuto(a) && a.sumber_harga !== 'tetap', tetap: a.sumber_harga === 'tetap',
        b: perlu ? 'Perlu diisi' : hargaTeks(a, p, hp.kurs, auto), h: h, u: perlu || !(h > 0) || a.sumber_harga === 'tetap' ? '' : (!auto && p && p.mata_uang === 'USD' ? F().usd(p.harga, 2) : (root.HF.hargaTerkini ? root.HF.hargaTerkini.dolar(a, h, hp.kurs) : '')),
        lama: perlu && p && p.harga > 0 && p.mata_uang === 'USD' ? F().usd(p.harga, 2) : '', diisi: !auto && man ? 'diisi ' + tglPendek(man.waktu) : '', own: !!held[a.aset_id],
        sold: !held[a.aset_id] && last[a.aset_id] ? 'terjual habis ' + blnTahun(last[a.aset_id]) : '', perlu: perlu, n: jml[a.aset_id] || 0, simbol: a.simbol,
        saldo: held[a.aset_id] ? (qty[a.aset_id] ? F().number(Math.round(qty[a.aset_id] * 1e8) / 1e8) + ' ' + (a.satuan === 'koin' || a.satuan === 'nominal' ? a.simbol : a.satuan) + ' · ' + Object.keys(mem[a.aset_id] || {}).length + ' anggota' : 'masih ada') : '',
        upd: p && p.waktu && p.status !== 'manual' ? String(p.waktu).slice(11, 16).replace(':', '.') : '',
        hargaIsi: man ? (man.mata_uang === 'USD' ? F().number(man.harga, 2) : F().number(man.harga)) : (mataManual(a) === 'IDR' && h > 0 ? F().number(Math.round(h)) : ''),
        hidNote: 'Terjual habis ' + blnTahun(last[a.aset_id]) + ' · ' + (jml[a.aset_id] || 0) + ' transaksi' + (auto ? '' : ' · harga manual'),
        mata: a.mata_uang_harga || 'IDR', mataMan: mataManual(a), punyaHarga: !!(p && p.harga > 0), kunci: isKunci(a), kelasAset: a.kelas,
        jenisBisa: a.sumber_harga === 'coingecko', gramTeks: a.gram_per_unit > 0 ? String(+a.gram_per_unit).replace('.', ',') : '' };
    }
    var aktif = (state.aset || []).filter(function (a) { return !a.status || a.status === 'aktif'; }).map(row);
    var tersembunyi = (state.aset || []).filter(function (a) { return a.status === 'tersembunyi'; }).map(row);
    var ada = {}; (state.aset || []).forEach(function (a) { if (a.status !== 'dihapus') ada[a.aset_id] = true; });
    var kat = root.HF.catalog.katalog().filter(function (c) { return !ada[c.aset_id]; }).map(function (c) {
      var i = root.HF.asetInfo.dariAset(c, c.simbol); return { n: c.simbol, nm: c.nama, f: i.f, c: c.kelas, id: c.aset_id, key: root.HF.populer.kunci(c), auto: true, per: perLabel(c) };
    });
    return { real: true, A: aktif, HID: tersembunyi, KAT: kat, kurs: hp.kurs, aset: state.aset || [] };
  }

  /** Nama aset di daftar yang cocok dengan pencarian, untuk catatan "X dan Y sudah ada di daftar." */
  function sudahAda(d, q, kelas) {
    var s = String(q || '').trim().toLowerCase();
    if (!s) return [];
    return d.A.filter(function (r) { return (!kelas || kelas === 'Semua' || r.kelas === kelas) && ((r.a + ' ' + (r.simbol || '') + ' ' + (r.nama || '')).toLowerCase().indexOf(s) >= 0); }).map(function (r) { return r.a; }).slice(0, 3);
  }

  /**
   * Model pilihan Tambah aset (board 14-Aset-2e dan 2q sampai 2t). Tanpa pencarian: katalog yang belum di daftar lalu daftar populer per jenis.
   * Dengan pencarian: daftar tetap (saham, mata uang, logam) ditambah hasil jaringan di ui.hasil (crypto dan saham), disaring menurut jenis.
   * ui.fix = model beku (hanya untuk perbandingan board). Tanpa d.aset (data contoh lama) hanya katalog.
   */
  function picker(d, ui) {
    if (ui.fix) return ui.fix.lainDari ? Object.assign({}, ui.fix, { lain: root.HF.populer.lainChip(ui.fix.q, ui.fix.cat, ui.fix.lainDari) }) : ui.fix;
    var P = root.HF.populer, kelas = ui.pk || 'Semua', q = String(ui.q || '').trim(), secs = [], notice = null, lain = null, note = d.aset ? 'Ketik nama atau kode untuk mencari semua aset di sumber harga. Tidak ada? Tambahkan dengan harga sendiri.' : 'Tidak ada di daftar? Tambahkan dengan harga sendiri.'; // tanpa d.aset = data contoh board 2e
    var seen = {};
    function uniq(items) { return items.filter(function (i) { var k = i.key || i.id; if (seen[k]) return false; seen[k] = 1; return true; }); }
    if (q) {
      var ada = d.aset ? P.fromAset(d.aset, true) : {}, baru = function (i) { return !P.sudah(ada, i.key); };
      var semua = {}, all = (ui.hasil || []).concat(P.cariTetap(q, 'Semua', d.aset || [])).filter(function (i) { if (!baru(i) || semua[i.key]) return false; semua[i.key] = 1; return true; }); // hasil jaringan (dengan peringkat) menang atas daftar tetap yang sama
      var items = uniq(P.urutTiruan(all.filter(function (i) { return kelas === 'Semua' || i.c === kelas; }))); // token saham tiruan di bawah
      lain = ui.mencari ? null : P.lainChip(q, kelas, all);
      if (items.length) secs.push({ t: 'Hasil pencarian · harga otomatis', items: P.tandai(items, d.aset) });
      if (ui.mencari && !items.length) notice = { t: 'Mencari di sumber harga...' };
      else if (ui.cariGagal && !items.length) notice = { t: 'Pencarian belum tersambung ke sumber harga. Periksa internet, lalu coba lagi.', act: 'Coba lagi' };
      var sa = sudahAda(d, q, kelas);
      note = (sa.length ? sa.join(' dan ') + ' sudah ada di daftar. ' : (kelas === 'Saham' && items.length ? 'Saham Bursa Efek Indonesia dan bursa Amerika. ' : '')) + 'Tidak ada yang cocok? Tambahkan dengan harga sendiri.';
    } else {
      var kat = katalog(d, '', kelas).map(function (k) { return k.key ? k : Object.assign({}, k, { key: 'katalog:' + k.id }); });
      kat = uniq(kat);
      if (kat.length) secs.push({ t: 'Katalog harga otomatis', items: kat });
      if (d.aset) P.daftar(kelas, d.aset, ui.urut).forEach(function (s) { var it = uniq(s.items); if (it.length) secs.push({ t: s.t, items: it }); });
    }
    return { ph: 'Nama atau kode aset', q: ui.q || '', chips: P.KELAS_CHIP, cat: kelas, sections: secs, notice: notice, lain: lain, note: note, link: 'Tambah aset baru' };
  }

  function katalog(d, q, kelas) {
    var s = String(q || '').trim().toLowerCase();
    return d.KAT.filter(function (k) { return (!kelas || kelas === 'Semua' || k.c === kelas) && (!s || (k.n + ' ' + (k.nm || '')).toLowerCase().indexOf(s) >= 0); });
  }

  /**
   * Kolom yang berubah dari isian Nama ({} = tidak diganti). Aset berharga otomatis memakai kode sebagai nama tampil, jadi yang diganti kodenya;
   * nama lengkapnya ("iShares Silver Trust") tetap. Aset fisik menyimpan nama tanpa akhiran " fisik" (daftar menambahkannya sendiri).
   */
  function namaPatch(a, isi) {
    var n = String(isi || '').replace(/\s+/g, ' ').trim();
    if (n === lab(a)) return {};
    if (a.sumber_harga === 'manual') return { nama: n };
    return a.bentuk === 'Fisik' ? { nama: n.replace(/\s+fisik$/i, '') } : { simbol: n };
  }

  /** Sumber harga tanpa kata depan: "Crypto · harga CoinGecko" menjadi "CoinGecko". */
  function sumberPendek(f) { return String(f || '').split(' · ').pop().replace(/^(harga|kurs) /, ''); }
  function logam(k) { return k === 'Emas' || k === 'Perak'; }
  /** Catatan di bawah Jenis aset: hanya bila pilihannya mengubah hitungan zakat (menjadi atau berhenti menjadi emas/perak). */
  function catatanJenis(baru, lama) {
    if (baru === lama || (!logam(baru) && !logam(lama))) return '';
    return 'Sebagai ' + baru.toLowerCase() + (logam(baru) ? ', aset ini ikut' : ', aset ini tidak lagi') + ' dihitung zakat mulai hitungan berikutnya. Zakat yang sudah dibayar tidak berubah.';
  }

  /** Isi lembar (board Harga aset E, F, G, K, L dan 14·2e sampai 2y). ui = { sheet, sel, opt, nama, harga, pk, q, hid, added }. null bila tak ada lembar atau lembar form manual. */
  function sheet(d, ui) {
    var id = ui.sheet, r = d.A[ui.sel || 0] || {};
    if (!id || id === 'manual') return null;
    if (id === 'tambah') return { title: 'Tambah aset', picker: picker(d, ui) };
    if (id === 'saldo' || id === 'saldo-manual') { var ad = ui.added || {};
      return { title: ad.n + ' ditambahkan', desc: 'Belum dimiliki siapa pun. Catat jumlah yang sudah ada sekarang?', lines: [['Harga', ad.harga], ['Di daftar', ad.c + ' · belum dimiliki']],
        primary: { l: 'Catat saldo awal', act: 'saldo-awal' }, secondary: { l: 'Nanti saja', act: 'nanti' } }; }
    if (id === 'tersembunyi') { var o = ui.hid || 0, h = d.HID[o];
      return { title: 'Aset tersembunyi', desc: 'Aset terjual habis yang disembunyikan. Riwayatnya tetap dihitung.', opts: d.HID.map(function (x) { return { l: x.a, d: x.kelas + ' · ' + x.hidNote }; }), optDef: o,
        primary: { l: 'Tampilkan ' + (h ? h.a : '') + ' lagi', act: 'tampilkan' }, secondary: { l: 'Tutup', act: 'tutup' } }; }
    if (id === 'hapus') {
      var k = hapusKeputusan(r);
      if (k === 'tolak') return { title: r.a + ' belum bisa dihapus', desc: r.a + ' masih dimiliki. Menghapus atau menyembunyikannya akan membuat total harta salah. Jual atau pindahkan dulu sampai saldonya nol.',
        lines: [['Saldo', r.saldo || 'masih ada'], ['Riwayat', r.n ? r.n + ' transaksi' : 'ada']], primary: { l: 'Mengerti', act: 'ubah' } };
      if (k === 'sembunyikan') return { title: r.a + ' tidak bisa dihapus', desc: r.a + ' ' + (r.sold || 'sudah terjual habis') + ', tapi riwayatnya dipakai untuk nilai bulan-bulan yang sudah tercatat. Sembunyikan saja: aset hilang dari daftar dan pilihan Catat, riwayatnya tetap.',
        primary: { l: 'Sembunyikan dari daftar', act: 'sembunyikan' }, secondary: { l: 'Batal', act: 'ubah' } };
      return { title: 'Hapus ' + r.a + '?', desc: r.a + ' belum dimiliki siapa pun dan tidak punya riwayat, jadi aman dihapus. Bisa ditambahkan lagi kapan saja dari katalog.',
        primary: { l: 'Hapus aset', danger: true, act: 'hapus' }, secondary: { l: 'Batal', act: 'ubah' } };
    }
    /* ubah */
    var unit = r.per.replace('per ', ''), opts = r.canAuto ? [{ l: 'Otomatis', d: 'Harga pasar, diperbarui otomatis' }, { l: 'Manual', d: 'Anda isi sendiri harganya' }]
      : (r.tetap ? [{ l: 'Otomatis', d: 'Nilainya selalu 1 Rupiah' }] : [{ l: 'Manual', d: 'Aset ini tidak punya sumber harga otomatis' }]);
    var def = r.canAuto ? (r.auto ? 0 : 1) : 0, opt = ui.opt === undefined || ui.opt === null ? def : ui.opt, manual = opts[opt].l === 'Manual', usd = /US\$/.test(unit) || r.mataMan === 'USD';
    var u = unit.replace(' · US$', ''), nama = ui.nama === undefined || ui.nama === null ? r.a : ui.nama;
    var hint = r.canAuto ? 'Dipakai sampai Anda menyalakan harga otomatis lagi. Harga pasar tidak dipakai selama mode manual.' : (r.perluNote || 'Aset ini tidak punya harga otomatis.' + (r.diisi ? ' Terakhir ' + r.diisi + '.' : ''));
    if (r.canAuto && r.perluNote) hint = r.perluNote;
    var price = manual ? { l: 'Harga manual per ' + u + (usd ? ' (US$)' : ' (Rp)'), v: ui.harga === undefined || ui.harga === null ? (r.hargaIsi || '') : ui.harga, input: true, hint: hint }
      : (r.tetap ? { l: 'Harga otomatis sekarang', v: 'Rp 1', input: false, hint: '' }
        : { l: 'Harga otomatis sekarang', v: !r.auto ? 'Diambil setelah disimpan' : (r.b ? r.b + ' per ' + u : 'Belum ada harga'), input: false, // manual yang baru dipindah ke Otomatis: harga pasarnya belum diketahui
          hint: 'Harga perkiraan dari ' + sumberPendek(r.info && (r.info.fA || r.info.f)) + (r.auto && r.upd ? ', diperbarui ' + r.upd : '') + '. Harga saat dijual bisa sedikit berbeda.' });
    var gfi = manual && r.perlu;
    var fields = [{ l: 'Nama', v: nama, input: true, key: 'nama' }, { l: 'Jenis', v: r.kelas }, { l: 'Satuan', v: unit, hint: 'Jenis dan satuan tidak bisa diubah setelah aset dipakai.' }];
    if (r.jenisBisa) { // token crypto: jenis bisa diubah (Crypto, Emas, Perak); berlaku untuk hitungan zakat berikutnya
      var kl = ui.kelas || r.kelasAset || r.kelas;
      fields = [fields[0], { l: 'Jenis aset', v: kl, seg: ['Crypto', 'Emas', 'Perak'], key: 'kelas', hint: catatanJenis(kl, r.kelasAset || r.kelas) }];
      if (kl !== 'Crypto') fields.push({ l: 'Berat per 1 token (gram)', v: ui.gram === undefined || ui.gram === null ? (r.gramTeks || '') : ui.gram, input: true, key: 'gram', hint: 'Isi berat emas atau perak dalam 1 token, mis. 1 PAXG = 31,1035 gram. Dipakai untuk hitung zakat.' });
      fields.push({ l: 'Satuan', v: unit, hint: 'Satuan tidak bisa diubah setelah aset dipakai.' });
    }
    var inf = r.info, desc = inf ? (inf.nm ? inf.nm + '\n' : '') + (manual ? inf.fM : (inf.fA || inf.f)) : ''; // nama lengkap, lalu jenis dan sumber harga yang sedang dipilih (board 04.aa)
    return { title: 'Ubah ' + r.a, desc: desc, fields: fields, awal: r.own ? '' : (r.sold ? r.sold.charAt(0).toUpperCase() + r.sold.slice(1) + '.' : 'Belum dimiliki, jadi belum tampil di Aset.'),
      fields2: [price], optLabel: 'Sumber harga', opts: opts, optDef: opt,
      primary: { l: gfi ? 'Simpan harga' : 'Simpan', act: 'simpan-ubah' }, secondary: { l: 'Hapus aset', danger: true, act: 'hapus-buka' } };
  }

  /**
   * Perubahan lokal seketika (sebelum server menjawab); salinan baru dikembalikan, data asli tidak diubah. Setelah server menjawab,
   * layar memuat ulang dari Sheet sehingga hasil akhir selalu dari server. aksi: ubah | sembunyikan | tampilkan | hapus | katalog | manual.
   */
  function patch(d, aksi, p, hariIni) {
    var n = Object.assign({}, d, { A: d.A.map(function (r) { return Object.assign({}, r); }), HID: d.HID.map(function (r) { return Object.assign({}, r); }), KAT: d.KAT.slice() });
    if (aksi === 'ubah') {
      var r = n.A[p.i], usd = r.mataMan === 'USD';
      r.a = String(p.nama || r.a).trim() || r.a; r.auto = !!p.otomatis; r.kunci = !p.otomatis;
      if (r.jenisBisa && p.kelas) { r.kelas = p.kelas; r.kelasAset = p.kelas; if (p.gram) r.gramTeks = String(p.gram); }
      if (r.info && r.info.f) r.info = Object.assign({}, r.info, { f: r.auto ? (r.info.fA || r.info.f) : r.info.fM });
      if (!p.otomatis && num(p.harga) > 0) { r.b = usd ? 'US$ ' + F().number(num(p.harga), 2) : F().rupiah(Math.round(num(p.harga))); r.diisi = 'diisi ' + tglPendek(hariIni); r.perlu = false; r.punyaHarga = true; r.hargaIsi = p.harga; r.h = usd ? (d.kurs > 0 ? num(p.harga) * d.kurs : null) : num(p.harga);
        r.u = usd ? F().usd(num(p.harga), 2) : (r.a !== 'USD' && root.HF.hargaTerkini ? root.HF.hargaTerkini.dolar({}, r.h, d.kurs) : ''); }
      if (r.perlu && !r.auto && !(num(p.harga) > 0)) r.perlu = true;
    } else if (aksi === 'sembunyikan') {
      var h = n.A.splice(p.i, 1)[0]; h.hidNote = 'Terjual habis ' + (h.sold ? h.sold.replace('terjual habis ', '') : '') + ' · ' + h.n + ' transaksi' + (h.auto ? '' : ' · harga manual'); n.HID.push(h);
    } else if (aksi === 'tampilkan') {
      n.A.push(n.HID.splice(p.i, 1)[0]);
    } else if (aksi === 'hapus') {
      n.A.splice(p.i, 1);
    } else if (aksi === 'katalog') {
      var k = n.KAT.filter(function (x) { return x.id === p.id; })[0];
      if (k) { n.KAT = n.KAT.filter(function (x) { return x.id !== p.id; }); n.A.push({ id: k.id, a: k.n, info: { nm: k.nm, f: k.f, fM: k.f }, kelas: k.c, per: k.per || 'per unit', auto: true, canAuto: true, b: '', h: null, u: '', diisi: '', own: false, sold: '', perlu: false, n: 0, unit: (k.per || 'per unit').replace('per ', ''), mataMan: 'IDR', punyaHarga: false, hargaIsi: '' }); }
    } else if (aksi === 'manual') {
      n.A.push({ id: 'baru-' + n.A.length, a: p.nama, info: { nm: '', f: p.kelas + ' · harga manual', fM: p.kelas + ' · harga manual' }, kelas: p.kelas, per: 'per ' + p.satuan, auto: false, canAuto: false, b: F().rupiah(Math.round(num(p.harga))), h: num(p.harga), u: root.HF.hargaTerkini ? root.HF.hargaTerkini.dolar({}, num(p.harga), d.kurs) : '', diisi: 'diisi ' + tglPendek(hariIni), own: false, sold: '', perlu: false, n: 0, unit: p.satuan, mataMan: 'IDR', punyaHarga: num(p.harga) > 0, hargaIsi: p.harga });
    }
    return n;
  }

  var api = { picker: picker, patch: patch, sheet: sheet, KELAS: KELAS, stats: stats, mataManual: mataManual, cekStatus: cekStatus, fromState: fromState, sumberPendek: sumberPendek, catatanJenis: catatanJenis, hapusKeputusan: hapusKeputusan, cekUbah: cekUbah, katalog: katalog,
    namaPatch: namaPatch, tglPendek: tglPendek, blnTahun: blnTahun, num: num, lab: lab, canAuto: canAuto, perLabel: perLabel };
  root.HF = root.HF || {};
  root.HF.kelola = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
