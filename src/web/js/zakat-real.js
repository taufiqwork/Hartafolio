/* Zakat mal dengan data nyata: menghubungkan layar (HF.zakatScreen) ke HF.zakatView dan server.
   Tampilan berubah dulu (salinan data diubah di perangkat), server menyusul; gagal = dikembalikan dan pesan tampil. */
(function (root) {
  'use strict';
  function kode() { var k = ''; while (k.length < 6) k += Math.floor(Math.random() * 36).toString(36); return k.toUpperCase(); }
  function stamp() { var n = new Date(), p = function (x) { return ('0' + x).slice(-2); }; return n.getFullYear() + '-' + p(n.getMonth() + 1) + '-' + p(n.getDate()) + ' ' + p(n.getHours()) + ':' + p(n.getMinutes()); }

  /** s = apiState(); dari = 'alat' | 'beranda'; hooks = { saldoAwal(), ubah(stateBaru) }. Mengembalikan objek untuk HF.zakatScreen.mount. */
  function real(s, dari, hooks) {
    var H = root.HF, state = s;
    var set = function (n) { state = n; if (hooks.ubah) hooks.ubah(n); };
    var vals = function (ui) { return H.zakatView.fromState(state, ui, { dari: dari }); };
    return {
      vals: vals,
      on: {
        saldoAwal: hooks.saldoAwal,
        pengingat: function (arr) {
          var v = H.zakatView.remText(arr), lama = state, P = Object.assign({}, state.pengaturan || {}); P.pengingat_zakat = v;
          set(Object.assign({}, state, { pengaturan: P }));
          return H.api.call('apiPengaturanUbah', 'pengingat_zakat', v).catch(function (e) { set(lama); throw e; });
        },
        bayar: function (ui) {
          var v = vals(ui), req = v.req;
          if (!req) return Promise.reject(new Error('Haul ini tidak sedang jatuh tempo.'));
          if (!(req.jumlah_idr > 0)) return Promise.reject(new Error('Isi jumlah yang dibayar.'));
          if (v.over) return Promise.reject(new Error('Saldo aset itu tidak cukup.'));
          var now = stamp(), trxId = H.schema.newTrxId(now.slice(0, 10), kode());
          var r = H.zakatBayar.buat(state, req, { hariIni: H.zakatView.hariIni(state), jam: now.slice(11), now: now, trxId: trxId });
          if (r.error) return Promise.reject(new Error(r.error));
          var lama = state;
          set(Object.assign({}, state, { zakatBayar: (state.zakatBayar || []).concat([r.bayar]), transaksi: r.trx ? (state.transaksi || []).concat([r.trx]) : state.transaksi }));
          ui.sheet = null; ui.toast = true; ui.msg = ''; ui.toastTxt = v.okTxt; ui.lastBayar = r.bayar.bayar_id; ui.src = undefined; ui.pick = undefined;
          ui.zM = v.zM; // tetap di anggota yang baru membayar (tanpa ini pilihan awal "paling mendesak" pindah ke anggota lain)
          H.zakatScreen.refresh();
          return H.api.call('apiZakatBayar', req, trxId).then(function (x) {
            var id = x && x.bayar ? x.bayar.bayar_id : r.bayar.bayar_id;
            if (id !== r.bayar.bayar_id) set(Object.assign({}, state, { zakatBayar: state.zakatBayar.map(function (b) { return b.bayar_id === r.bayar.bayar_id ? x.bayar : b; }) }));
            return { bayar_id: id };
          }).catch(function (e) { set(lama); ui.lastBayar = null; throw e; });
        },
        batal: function (id) {
          var lama = state, b = (state.zakatBayar || []).filter(function (x) { return x.bayar_id === id; })[0];
          set(Object.assign({}, state, {
            zakatBayar: (state.zakatBayar || []).map(function (x) { return x.bayar_id === id ? Object.assign({}, x, { status: 'dihapus' }) : x; }),
            transaksi: (state.transaksi || []).map(function (t) { return b && b.trx_id && t.trx_id === b.trx_id ? Object.assign({}, t, { status: 'dihapus' }) : t; })
          }));
          H.zakatScreen.refresh();
          return H.api.call('apiZakatBatal', id).catch(function (e) { set(lama); throw e; });
        }
      }
    };
  }
  root.HF = root.HF || {};
  root.HF.zakatLayar = { real: real };
})(typeof globalThis !== 'undefined' ? globalThis : this);
