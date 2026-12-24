/* Board yang digambar lebih tinggi dari layar: dialog dan toast dibuka di sekitar tempat yang diklik. --lt, --lh = letak dan tinggi bagian yang dilihat.
   Board yang punya rincian menggantung (.wx-gantung) selalu setinggi satu layar dan isinya digulir di dalam (ukur.mjs), sama seperti aplikasi: judul halamannya diam, jadi rinciannya selalu keluar dari tempat yang sama. */
if (!document.hfJendela) {
  document.hfJendela = 1;
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('.wx');
    if (!a) return;
    const buka = [...a.querySelectorAll('.hf-sheet')].filter((s) => !s.closest('.hf-keluar')), c = buka.find((s) => s.matches('.wx-cetak,.wx-dompet'));
    if (c) {   // letak tiap kertas saat diklik: pita berikutnya, atau gerak tutupnya, mulai dari sini, tidak melompat
      let tengah = false;
      c.querySelectorAll('.wx-kertas').forEach((n) => { const g = getComputedStyle(n); n.hfY = new DOMMatrix(g.transform).m42; n.style.setProperty('--y', n.hfY + 'px'); if (n.matches('.is-lama') && g.visibility === 'visible') tengah = true; });
      c.toggleAttribute('data-tengah', tengah);
      if (tengah) c.style.setProperty('--t', c.hfHs + 12 - c.querySelector('.is-baru').hfY + 'px');   // jarak sampai seluruh pita habis ditelan
    }
    if (buka.some((s) => s.contains(e.target) || !s.matches('.wx-gantung'))) return;
    const { H, L, h, penuh, atas, s } = ukur(a); if (H <= L + 4) return;
    const t = e.target.getBoundingClientRect(), klik = ((e.clientY || t.top + t.height / 2) - a.getBoundingClientRect().top) / s;
    taruh(a, { lt: penuh ? Math.max(0, Math.min(H - h, klik - h / 2)) : atas, lh: h });
  }, true);
  function ukur(a) {
    const H = a.offsetHeight, L = a.classList.contains('wd') ? 900 : 768, k = a.getBoundingClientRect(), s = k.height / H || 1, v = innerHeight / s, penuh = v >= H - 4, h = penuh ? L : v;
    return { H, L, h, s, penuh, atas: Math.max(0, Math.min(H - h, -k.top / s)) };
  }
  function taruh(a, o) { for (const n in o) a.style.setProperty('--' + n, Math.round(o[n]) + 'px'); }
  addEventListener('scroll', () => document.querySelectorAll('.wx').forEach((a) => {
    const { H, L, h, penuh, atas } = ukur(a); if (H > L + 4 && !penuh) taruh(a, { lt: atas, lh: h });
  }), { passive: true });
  /* Pindah transaksi: semua kertas maju sebagai satu pita. Letaknya diukur sebelum tergambar (arti --o, --d, --f, --hs, --hs0: lebar.css). */
  new MutationObserver(() => document.querySelectorAll('.wx-cetak:not(.hf-pergi)').forEach(pita)).observe(document.documentElement, { childList: true, subtree: true });
  function pita(c) {
    const b = c.querySelector('.wx-kertas.is-baru'); if (!b || c.hfB === b) return;
    c.hfB = b;
    const G = 8, tua = [...c.querySelectorAll('.wx-kertas.is-lama:not(.is-jatuh)')].reverse(), hb = b.offsetHeight, px = (n, k, v) => n.style.setProperty(k, v + 'px');
    const d = tua.length ? (tua[0].hfY || 0) - hb + G : -hb - 6; let o = hb - G;
    px(b, '--d', d); if (!tua.length) return;
    tua.forEach((n) => { n.style.display = 'none'; }); c.offsetHeight; tua.forEach((n) => { n.style.display = ''; });   // kertas yang sama bergerak lagi: animasinya diputar dari awal
    const lama = c.querySelector('.is-bawah.is-tetap') && c.hfHs || 0, hs = lama >= hb + 12 ? lama : Math.max(hb + 12, Math.min(Math.max(hb, tua[0].offsetHeight) + 44, c.offsetHeight - 14));   // celah bawah yang masih terbuka tidak pindah selama struk barunya muat
    px(c, '--hs0', lama || hs); px(c, '--hs', hs); c.hfHs = hs;
    tua.forEach((n, i) => { px(n, '--o', o); px(n, '--d', d); px(n, '--f', hs + 12 - hb + G); n.style.zIndex = 2 + i; o += n.offsetHeight - G; });
  }
}
