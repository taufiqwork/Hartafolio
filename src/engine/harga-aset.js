/**
 * Harga aset (board Harga aset A sampai G): satu daftar untuk semua aset keluarga, gabungan layar lama Harga terkini dan Kelola aset (disetujui Ticon 23 Des 2026).
 * JS murni, tanpa DOM. Aturan aset dan isi lembarnya dari HF.kelola; perubahan 24 jam, garis tren, dan status pembaruan dari HF.hargaTerkini.
 * Urutan: "Belum punya harga" paling atas, lalu jenis menurut urutan chip, di dalamnya yang dimiliki lebih dulu; "Aset tersembunyi" paling bawah.
 * Layar ini tidak menampilkan nilai harta, jadi urutannya bukan dari nilai terbesar (itu aturan tab Aset).
 */
(function (root) {
  'use strict';
  var JENIS = ['Emas', 'Perak', 'Crypto', 'Saham', 'Reksa dana', 'Mata uang', 'Properti']; // chip yang selalu tampil; "Lainnya" menyusul bila ada asetnya
  var AWAS = ['m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3', 'M12 9v4', 'M12 17h.01'];
  function F() { return root.HF.format; }

  /** Data nyata: daftar aset HF.kelola ditambah tren tiap aset otomatis ({ t, k, pts }) dan status pembaruan. seri dari apiHargaSeri, {} bila belum dimuat. */
  function fromState(state, seri) {
    var d = root.HF.kelola.fromState(state), H = root.HF.hargaTerkini, st = H.status(state), sejak = '', A = {};
    (state.aset || []).forEach(function (a) { A[a.aset_id] = a; });
    d.A.forEach(function (r) { if (r.auto && !r.tetap && r.h > 0) r.tr = H.trenAset(state, A[r.id], seri); });
    if (st.sejak) sejak = (!state.serverWaktu || st.sejak.slice(0, 10) === String(state.serverWaktu).slice(0, 10) ? '' : root.HF.kelola.tglPendek(st.sejak) + ', ') + H.jam(st.sejak);
    return Object.assign(d, { live: st.live, jam: st.jam, sejak: sejak });
  }

  /** Harga satu satuan: { p: 'Rp 1.452.000.000', per: ' /BTC' }. Belum pernah ada harga: tanda pisah. */
  function harga(r) {
    if (r.tetap) return { p: 'Rp 1', per: '' };
    if (!(r.h > 0)) return { p: '—', per: '' };
    return { p: F().rupiah(Math.round(r.h)), per: ' /' + (r.kelas === 'Mata uang' ? r.a : r.per.replace('per ', '').replace(' · US$', '')) };
  }

  /** Tren hanya untuk harga otomatis: aset yang baru dipindah ke Manual tidak membawa garis lamanya. */
  function tren(r) { return r.auto && !r.tetap && r.tr ? r.tr : null; }

  /** Isi satu baris. satu = hanya satu nilai di kanan (tanpa tren, dolar, dan perubahan): nilainya segaris dengan panah. */
  function baris(r, i, semua) {
    var isi = !r.auto && !r.tetap && !r.perlu, inf = r.info || {}, f = String(inf.f || ''), h = harga(r), tr = tren(r), us = r.perlu ? (r.lama ? 'terakhir ' + r.lama : '') : (r.u || '');
    return { i: i, n: r.a, s: isi ? 'Diisi sendiri' + (r.diisi ? ' · ' + r.diisi.replace('diisi ', '') : '') : (inf.nm || f.split(' · ')[0]) + ' · ' + root.HF.kelola.sumberPendek(f),
      isi: isi, cek: semua && r.own, perlu: r.perlu, p: h.p, per: h.per, us: us, tr: tr, satu: !tr && !us };
  }

  /**
   * Model tampilan. ui = { grp: jenis|'Semua', own: hanya yang dimiliki }. Mengembalikan chip, kelompok, baris Aset tersembunyi (hanya di Semua aset),
   * lalu salah satu dari status ("Harga otomatis diperbarui 14.32") atau lama (judul pemberitahuan); keduanya kosong bila tidak ada aset berharga otomatis di daftar.
   */
  function view(d, ui) {
    var grp = ui.grp || 'Semua', own = ui.own !== false, ada = function (k) { return d.A.some(function (r) { return r.kelas === k; }); };
    var jenis = JENIS.concat(ada('Lainnya') ? ['Lainnya'] : []), IKON = root.HF.aset.ICON;
    var L = d.A.map(function (r, i) { return { r: r, i: i }; }).filter(function (o) { return (grp === 'Semua' || o.r.kelas === grp) && (!own || o.r.own); })
      .sort(function (a, b) { return (b.r.own ? 1 : 0) - (a.r.own ? 1 : 0) || a.i - b.i; });
    function kelompok(t, isi, ket, paths, emas) { return { t: t, ket: ket, paths: paths, emas: emas, rows: isi.map(function (o) { return baris(o.r, o.i, !own); }) }; }
    var perlu = L.filter(function (o) { return o.r.perlu; }), G = [];
    if (perlu.length) G.push(kelompok('Belum punya harga', perlu, perlu.length + ' aset', AWAS, true));
    jenis.forEach(function (k) {
      var isi = L.filter(function (o) { return o.r.kelas === k && !o.r.perlu; });
      if (isi.length) G.push(kelompok(k, isi, isi.some(function (o) { return tren(o.r); }) ? 'Harga satuan · 24 jam' : 'Harga satuan', IKON[k], k === 'Emas' || k === 'Perak'));
    });
    var auto = L.some(function (o) { return o.r.auto && !o.r.tetap; });
    return { chips: ['Semua'].concat(jenis).map(function (l) { return { l: l, pressed: grp === l }; }), own: own, groups: G, sembunyi: own ? null : d.HID.length,
      kosong: L.length ? '' : (grp === 'Semua' ? 'Belum ada aset yang dimiliki.' : 'Belum ada aset di jenis ini.'), tua: !d.live,
      status: auto && d.live ? 'Harga otomatis diperbarui ' + d.jam : '', lama: auto && !d.live ? 'Harga belum diperbarui' + (d.sejak ? ' sejak ' + d.sejak : '') : '' };
  }

  /** Harga tiap aset untuk lembar rincian di tab Aset: { aset_id: { nm, p, per, k, ket, perlu } }. ket = perubahan 24 jam, "diisi 2 Nov", atau "nilai tetap". */
  function ringkas(d) {
    var o = {};
    d.A.forEach(function (r) {
      var h = harga(r), t = tren(r); if (t && t.t === '-') t = null;
      o[r.id] = { nm: (r.info && r.info.nm) || '', p: h.p, per: h.per, perlu: r.perlu, k: t ? t.k : 0, ket: r.tetap ? 'nilai tetap' : (t ? t.t + ' · 24 jam' : (r.perlu ? '' : r.diisi || '')) };
    });
    return o;
  }

  var api = { fromState: fromState, view: view, harga: harga, ringkas: ringkas, JENIS: JENIS };
  root.HF = root.HF || {};
  root.HF.hargaAset = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
