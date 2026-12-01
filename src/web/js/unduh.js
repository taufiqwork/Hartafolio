/* Unduh file (Blob dari HF.berkasKlien, atau base64 dari server) di browser: Blob + tautan download. Buka dan Bagikan memakai Blob yang sama. */
(function (root) {
  'use strict';
  var terakhir = {};
  function blob(r) { var bin = root.atob(r.data), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Blob([u], { type: r.mime || 'application/octet-stream' }); }
  /** r = { file, mime, blob } atau { file, mime, data (base64) }. Mengembalikan r dengan url objek untuk Buka file. */
  function simpan(r) {
    var b = r.blob || blob(r), url = root.URL.createObjectURL(b), a = root.document.createElement('a');
    a.href = url; a.download = r.file; a.rel = 'noopener'; root.document.body.appendChild(a); a.click(); a.remove();
    terakhir[r.file] = b;
    return Object.assign({}, r, { url: url, data: undefined, blob: undefined });
  }
  /* Buka file dan Bagikan. Di Apps Script halaman berjalan di iframe: tautan blob dibuka sebagai unduhan lagi dan navigator.share
     ditolak, jadi file dititipkan dulu ke folder "Hartafolio Ekspor" di Google Drive pengguna (apiBerkasSimpan, izin sempit
     drive.file), lalu halaman Drive-nya dibuka (Drive punya tombol Buka dengan dan Bagikan). Hanya di dev (tanpa Google) tetap memakai blob. */
  function pesan(t) {
    var el = root.document.createElement('div'); el.className = 'hf-toast'; el.setAttribute('role', 'status'); el.style.cssText = 'position: fixed; left: 16px; right: 16px; bottom: 24px; z-index: 120;'; el.textContent = t;
    root.document.body.appendChild(el); setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 5000);
  }
  function base64(blob) {
    return new Promise(function (ok, gagal) {
      var fr = new root.FileReader(); fr.onerror = function () { gagal(new Error('File tidak terbaca.')); };
      fr.onload = function () { ok(String(fr.result).split(',')[1] || ''); }; fr.readAsDataURL(blob);
    });
  }
  /** Tautan Drive untuk file r (diunggah sekali, lalu diingat). */
  function drive(r) {
    if (!r) return Promise.reject(new Error('File belum ada.'));
    if (r.driveUrl) return Promise.resolve(r.driveUrl);
    if (root.HF.api.isDev) return Promise.resolve(r.url);
    var b = terakhir[r.file]; if (!b) return Promise.reject(new Error('File sudah tidak ada di perangkat. Buat ulang.'));
    return base64(b).then(function (d) { return root.HF.api.call('apiBerkasSimpan', d, r.file, r.mime || b.type); }).then(function (x) { r.driveUrl = x.url; return x.url; });
  }
  function jendela() { try { return root.open('', '_blank'); } catch (e) { return null; } } // dibuka saat diketuk (masih dianggap tindakan pengguna), diarahkan setelah unggahan selesai
  function arahkan(w, url) { if (w && !w.closed) { w.location.href = url; return true; } try { root.open(url, '_blank'); return true; } catch (e) { return false; } }
  function buka(r) {
    var w = root.HF.api.isDev ? null : jendela();
    return drive(r).then(function (url) { if (!arahkan(w, url)) pesan('Peramban menahan jendela baru. Izinkan pop-up untuk halaman ini, lalu ketuk lagi.'); })
      .catch(function (e) { if (w && !w.closed) w.close(); pesan((e && e.message) || 'File belum bisa dibuka. Coba lagi.'); });
  }
  function bagikan(r) {
    var nav = root.navigator, w = root.HF.api.isDev ? null : jendela(); // jendela cadangan dibuka saat diketuk; ditutup lagi bila lembar Bagikan sistem berhasil
    return drive(r).then(function (url) {
      var buka = function () { if (!arahkan(w, url)) pesan('Peramban menahan jendela baru. Izinkan pop-up untuk halaman ini, lalu ketuk lagi.'); };
      if (!(nav && nav.share)) return buka();
      return nav.share({ title: r.file, url: url }).then(function () { if (w && !w.closed) w.close(); }, function (e) { if (e && e.name === 'AbortError') { if (w && !w.closed) w.close(); return; } buka(); }); // ditolak di iframe: halaman Drive
    }).catch(function (e) { if (w && !w.closed) w.close(); pesan((e && e.message) || 'File belum bisa dibagikan. Coba lagi.'); });
  }
  root.HF = root.HF || {};
  root.HF.unduh = { simpan: simpan, buka: buka, bagikan: bagikan };
})(typeof globalThis !== 'undefined' ? globalThis : this);
