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
  function buka(r) { if (r && r.url) root.open(r.url, '_blank'); }
  function bagikan(r) {
    var b = r && terakhir[r.file]; if (!b || !root.navigator.share) return buka(r);
    var f = new File([b], r.file, { type: b.type });
    var d = root.navigator.canShare && root.navigator.canShare({ files: [f] }) ? { files: [f], title: r.file } : { title: r.file, url: r.url };
    root.navigator.share(d).catch(function () { /* dibatalkan pengguna */ });
  }
  root.HF = root.HF || {};
  root.HF.unduh = { simpan: simpan, buka: buka, bagikan: bagikan };
})(typeof globalThis !== 'undefined' ? globalThis : this);
