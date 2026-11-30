/* Piutang dengan data nyata: menghubungkan layar (HF.piutangScreen) ke HF.piutangView, HF.piutangCatat, dan server.
   Tampilan berubah dulu (salinan data diubah di perangkat), server menyusul; gagal = dikembalikan dan pesan tampil. */
(function (root) {
  'use strict';
  function kode() { var k = ''; while (k.length < 6) k += Math.floor(Math.random() * 36).toString(36); return k.toUpperCase(); }
  function stamp() { var n = new Date(), p = function (x) { return ('0' + x).slice(-2); }; return n.getFullYear() + '-' + p(n.getMonth() + 1) + '-' + p(n.getDate()) + ' ' + p(n.getHours()) + ':' + p(n.getMinutes()); }

  /** s = apiState(); dari = 'alat' | 'beranda'; hooks = { ubah(stateBaru) }. Mengembalikan objek untuk HF.piutangScreen.mount. */
  function real(s, dari, hooks) {
    var H = root.HF, state = s;
    var set = function (n) { state = n; if (hooks && hooks.ubah) hooks.ubah(n); };
    var vals = function (ui) { return H.piutangView.fromState(state, ui, { dari: dari }); };
    function simpan(jenis, req, ui) {
      var v = vals(ui), now = stamp(), o = { hariIni: H.piutangView.hariIni(state), jam: now.slice(11), now: now, trxId: H.schema.newTrxId(now.slice(0, 10), kode()) }, C = H.piutangCatat, r, baru, call;
      if (!req) return Promise.reject(new Error('Lengkapi isian dulu.'));
      if (jenis === 'add') {
        r = C.tambah(state, req, o); if (r.error) return Promise.reject(new Error(r.error));
        baru = Object.assign({}, state, { piutang: (state.piutang || []).concat([r.piutang]), transaksi: (state.transaksi || []).concat([r.trx]) });
        call = function () { return H.api.call('apiPiutangTambah', req, o.trxId); };
      } else if (jenis === 'pay') {
        r = C.terima(state, req.piutang_id, req.jumlah, req.lokasi_id, o); if (r.error) return Promise.reject(new Error(r.error));
        baru = Object.assign({}, state, { transaksi: (state.transaksi || []).concat([r.trx]), piutang: r.patch ? state.piutang.map(function (p) { return p.piutang_id === req.piutang_id ? Object.assign({}, p, r.patch) : p; }) : state.piutang });
        call = function () { return H.api.call('apiPiutangTerima', req.piutang_id, req.jumlah, req.lokasi_id, o.trxId); };
      } else {
        r = C.rencana(state, req.piutang_id, req, o); if (r.error) return Promise.reject(new Error(r.error));
        baru = Object.assign({}, state, { piutang: state.piutang.map(function (p) { return p.piutang_id === req.piutang_id ? Object.assign({}, p, r.patch) : p; }) });
        call = function () { return H.api.call('apiPiutangRencana', req.piutang_id, req); };
      }
      var lama = state, toast = v.okToast;
      set(baru);
      if (jenis === 'add') { ui.filter = 'aktif'; ui.view = 'list'; }
      ui.sheet = null; ui.F = null; ui.pk = null; ui.cal = null; ui.toast = toast; ui.toastLink = true; H.piutangScreen.refresh();
      return call().then(function (x) {
        if (jenis === 'add' && x && x.piutang && x.piutang.piutang_id !== r.piutang.piutang_id) set(Object.assign({}, state, { piutang: state.piutang.map(function (p) { return p.piutang_id === r.piutang.piutang_id ? x.piutang : p; }) }));
        return { toast: toast };
      }).catch(function (e) { set(lama); throw e; });
    }
    return { vals: vals, on: { save: simpan } };
  }
  root.HF = root.HF || {};
  root.HF.piutangLayar = { real: real };
})(typeof globalThis !== 'undefined' ? globalThis : this);
