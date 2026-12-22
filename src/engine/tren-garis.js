/**
 * Garis tren kartu total Beranda (JS murni): letak titik bulanan dan kurva halusnya, dalam persen kotak grafik (0 sampai 100).
 * Angkanya sama dengan board Main*.dc.html. Kurvanya monoton: tidak pernah naik melewati atau turun di bawah nilai bulan yang sebenarnya.
 * Layar memakai yDi untuk menggerakkan titik besar tepat di atas garis (src/web/js/tren-geser.js).
 */
(function (root) {
  'use strict';
  var X0 = 4, X1 = 94, YT = 12, YB = 86, JARAK_LABEL = 27; // label bulan pertama/terakhir disembunyikan bila lebih dekat dari ini ke bulan terpilih
  function f2(n) { return n.toFixed(2); }

  /** vals = nilai tiap bulan, terlama dulu, minimal 2. Hasil: { x:[], y:[], line, area, yDi(x) }. */
  function buat(vals) {
    var N = vals.length - 1, step = (X1 - X0) / N, lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    var x = vals.map(function (_, i) { return X0 + i * step; });
    var y = vals.map(function (v) { return hi > lo ? YB - (v - lo) / (hi - lo) * (YB - YT) : (YT + YB) / 2; }); // semua sama: garis datar di tengah
    var sl = x.slice(1).map(function (b, i) { return (y[i + 1] - y[i]) / (b - x[i]); });
    var tg = x.map(function (_, i) { return i === 0 ? sl[0] : i === N ? sl[N - 1] : sl[i - 1] * sl[i] <= 0 ? 0 : 2 * sl[i - 1] * sl[i] / (sl[i - 1] + sl[i]); });
    var line = 'M' + f2(x[0]) + ' ' + f2(y[0]);
    for (var i = 0; i < N; i++) { var h = (x[i + 1] - x[i]) / 3; line += ' C' + [x[i] + h, y[i] + tg[i] * h, x[i + 1] - h, y[i + 1] - tg[i + 1] * h, x[i + 1], y[i + 1]].map(f2).join(' '); }
    function yDi(p) {
      var k = Math.max(0, Math.min(N - 1, Math.floor((p - X0) / step))), h = (x[k + 1] - x[k]) / 3, t = (p - x[k]) / (x[k + 1] - x[k]), u = 1 - t;
      return u * u * u * y[k] + 3 * u * u * t * (y[k] + tg[k] * h) + 3 * u * t * t * (y[k + 1] - tg[k + 1] * h) + t * t * t * y[k + 1];
    }
    return { x: x, y: y, line: line, area: line + ' L' + f2(x[N]) + ' 100 L' + f2(x[0]) + ' 100 Z', yDi: yDi };
  }
  /** Bulan terdekat dari letak jari (persen lebar grafik). */
  function terdekat(g, p) { var N = g.x.length - 1; return Math.max(0, Math.min(N, Math.round((p - X0) / ((X1 - X0) / N)))); }
  /** Kelas label bulan i saat bulan sel terpilih: '' tampil, 'is-on' menyala, 'is-off' tersembunyi. */
  function kelas(g, i, sel) { return i === sel ? 'is-on' : (i === 0 || i === g.x.length - 1) && Math.abs(g.x[i] - g.x[sel]) > JARAK_LABEL ? '' : 'is-off'; }

  var api = { buat: buat, terdekat: terdekat, kelas: kelas, X0: X0, X1: X1 };
  root.HF = root.HF || {};
  root.HF.trenGaris = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
