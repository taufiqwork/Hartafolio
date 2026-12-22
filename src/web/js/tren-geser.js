/* Grafik kartu total Beranda: satu titik besar yang digeser atau diketuk per bulan (board Main*.dc.html, dipilih klien 22 Des 2026).
   html() menggambar, bind() memasang gerak. Pembaruan selalu di tempat: titik menelusuri garis (Web Animations), label emas berganti nilai,
   label bulan menyala. Total besar di kiri tidak pernah berubah. t = HF.beranda.view(...).tren. */
(function (root) {
  'use strict';
  var G = root.HF.trenGaris, F = root.HF.setupForm, esc = F.esc, CHEV = F.svg(['m9 18 6-6-6-6'], 14).replace('stroke-width="2"', 'stroke-width="2.5"');
  function pc(n) { return n.toFixed(2) + '%'; }

  function html(t) {
    var g = t.garis, n = t.titik.length - 1;
    return '<div class="br-tren"><a class="br-tren-tag" href="#/laporan" aria-label="' + esc(t.titik[n].label) + '"><span>' + esc(t.titik[n].tag) + '</span>' + CHEV + '</a>' +
      '<span class="br-tren-plot"><svg class="br-tren-kurva" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="brTren" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-opacity=".30"></stop><stop offset="1" stop-opacity="0"></stop></linearGradient></defs><path class="br-tren-area" d="' + g.area + '" fill="url(#brTren)"></path><path class="br-tren-garis" d="' + g.line + '"></path></svg>' +
      t.titik.map(function (p, i) { return '<span class="br-tren-tik" aria-hidden="true" style="left: ' + pc(g.x[i]) + '; top: ' + pc(g.y[i]) + ';"></span>'; }).join('') +
      '<span class="hf-spark-end" aria-hidden="true" style="left: ' + pc(g.x[n]) + '; top: ' + pc(g.y[n]) + ';"><span class="hf-spark-pulse"></span><span class="hf-spark-core"></span></span></span>' +
      '<span class="br-tren-bulan" aria-hidden="true">' + t.titik.map(function (p, i) { return '<span class="' + G.kelas(g, i, n) + '" style="left: ' + pc(g.x[i]) + ';">' + esc(p.bulan) + '</span>'; }).join('') + '</span>' +
      '<input class="br-tren-range" type="range" min="0" max="' + n + '" step="1" value="' + n + '" aria-label="Geser untuk melihat bulan lain" aria-valuetext="' + esc(t.titik[n].teks) + '">' +
      '<div class="br-tren-usap"></div></div>';
  }

  function bind(el, t) {
    var w = el.querySelector('.br-tren'); if (!w || !t) return;
    var g = t.garis, kini = t.titik.length - 1, jalan = null;
    var titik = w.querySelector('.hf-spark-end'), plot = w.querySelector('.br-tren-plot'), tag = w.querySelector('.br-tren-tag'), range = w.querySelector('.br-tren-range'), bulan = w.querySelectorAll('.br-tren-bulan > span');

    /* Kecepatan rata menurut panjang garis; mulai dari letak titik saat ini, jadi bisa disela di tengah jalan. */
    function telusuri(n, seret) {
      var b = plot.getBoundingClientRect(), dari = Math.max(G.X0, Math.min(G.X1, parseFloat(getComputedStyle(titik).left) / b.width * 100));
      var jauh = Math.abs(g.x[n] - dari) / 18, N = Math.max(8, Math.ceil(jauh * 12)), kf = [], len = 0;
      if (jalan) jalan.cancel();
      if (!titik.animate || root.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      for (var k = 0; k <= N; k++) {
        var x = dari + (g.x[n] - dari) * k / N, y = g.yDi(x), p = kf[k - 1];
        if (p) len += Math.hypot((x - p.x) * b.width, (y - p.y) * b.height);
        kf.push({ x: x, y: y, len: len });
      }
      jalan = titik.animate(kf.map(function (q) { return { left: q.x + '%', top: q.y + '%', offset: len ? q.len / len : undefined }; }),
        seret ? { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' } : { duration: 200 + 70 * jauh, easing: 'cubic-bezier(.35,.05,.2,1)' });
    }
    function pilih(n, seret) {
      if (n === kini) return;
      telusuri(n, seret); kini = n;
      var p = t.titik[n];
      titik.style.left = pc(g.x[n]); titik.style.top = pc(g.y[n]);
      tag.firstChild.textContent = p.tag; tag.setAttribute('aria-label', p.label);
      range.value = n; range.setAttribute('aria-valuetext', p.teks);
      [].forEach.call(bulan, function (s, i) { s.className = G.kelas(g, i, n); });
    }
    function ke(e) { var b = plot.getBoundingClientRect(); pilih(G.terdekat(g, (e.clientX - b.left) / b.width * 100), e.type === 'pointermove'); }
    var usap = w.querySelector('.br-tren-usap'); // elemen ini diganti bersama kartunya, jadi pendengarnya ikut hilang
    usap.addEventListener('pointerdown', function (e) { try { usap.setPointerCapture(e.pointerId); } catch (x) { /* pointer sudah lepas */ } ke(e); });
    usap.addEventListener('pointermove', function (e) { if (e.buttons || e.pointerType === 'touch') ke(e); });
    range.addEventListener('input', function () { pilih(+range.value); });
  }
  root.HF.trenGeser = { html: html, bind: bind };
})(typeof globalThis !== 'undefined' ? globalThis : this);
