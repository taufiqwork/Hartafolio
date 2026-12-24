/* Board yang digambar lebih tinggi dari layar. Dialog dan toast dibuka di sekitar tempat yang diklik; rincian yang menggantung (.wx-gantung) selalu dari garis judul, dan garis judulnya ikut ke bagian yang dilihat.
   Papan dilihat utuh (di kanvas): halaman dibagi jadi beberapa layar tetap, jadi tempat rincian tidak mengikuti titik klik. Papan digulir di jendela: garis judul dan rinciannya menempel di jendela.
   Di aplikasi keduanya terjadi dengan sendirinya karena judul halaman selalu menempel di atas layar.
   --lt, --lh = letak dan tinggi bagian yang dilihat; --la, --lb = jarak garis judul dan ujung bawah jendela dari tepi atas dan bawah board. */
if (!document.hfJendela) {
  document.hfJendela = 1;
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('.wx');
    if (!a) return;
    const buka = [...a.querySelectorAll('.hf-sheet')].filter((s) => !s.closest('.hf-keluar')), c = buka.find((s) => s.matches('.wx-cetak,.wx-dompet'));
    if (c) {   // letak tiap kertas saat diklik: pita berikutnya, atau gerak tutupnya, mulai dari sini, tidak melompat
      c.hfJauh = false; let tengah = false;
      c.querySelectorAll('.wx-kertas').forEach((n) => { const g = getComputedStyle(n); n.hfY = new DOMMatrix(g.transform).m42; n.style.setProperty('--y', n.hfY + 'px'); if (n.matches('.is-lama') && g.visibility === 'visible') tengah = true; });
      c.toggleAttribute('data-tengah', tengah);
      if (tengah) c.style.setProperty('--t', c.hfHs + 12 - c.querySelector('.is-baru').hfY + 'px');   // jarak sampai seluruh pita habis ditelan
    }
    if (buka.some((s) => s.contains(e.target) || !s.matches('.wx-gantung'))) return;
    const { H, L, h, penuh, atas, s } = ukur(a); if (H <= L + 4) return;
    const t = e.target.getBoundingClientRect(), klik = ((e.clientY || t.top + t.height / 2) - a.getBoundingClientRect().top) / s, la0 = parseFloat(a.style.getPropertyValue('--la') || 0);
    const lt = penuh ? Math.max(0, Math.min(H - h, klik - h / 2)) : atas;
    taruh(a, { lt, lh: h });
    const g = buka.find((x) => x.matches('.wx-gantung')), n = Math.ceil(H / L), henti = Array.from({ length: n }, (_, k) => k * (H - L) / (n - 1));   // layar-layar tetap: atas, (tengah,) bawah
    if (g && !e.target.closest('.wx-brs:not(.is-kini,[aria-current="true"])')) return;   // menutup, atau baris yang sama: tempatnya tetap
    if (g && penuh && klik > la0 && klik < la0 + L) return;   // baris lain di layar yang sama
    const la = Math.round(penuh ? henti.find((x, k) => klik < x + L || klik < henti[k + 1] + JUDUL) ?? henti[n - 1] : atas);
    if (g && la !== la0) {   // baris di layar lain: yang lama ditutup di tempatnya, yang baru dibuka di sana
      const w = document.createElement('div'), x = g.cloneNode(true); w.className = 'hf-keluar'; w.setAttribute('inert', '');
      w.style.cssText = 'position:absolute;inset:0;--la:' + la0 + 'px;--lb:' + (a.style.getPropertyValue('--lb') || '0px');
      x.classList.add('hf-pergi'); w.append(x); a.append(w); setTimeout(() => w.remove(), 900); g.hfJauh = true;
      g.style.display = 'none'; g.offsetHeight; g.style.display = '';   // gerak bukanya diputar dari awal di tempat baru
    }
    taruh(a, { la, lb: H - h - la });
  }, true);
  const JUDUL = 160;   // tinggi judul halaman yang menutupi baris di bawahnya
  function ukur(a) {
    const H = a.offsetHeight, L = a.classList.contains('wd') ? 900 : 768, k = a.getBoundingClientRect(), s = k.height / H || 1, v = innerHeight / s, penuh = v >= H - 4, h = penuh ? L : v;
    return { H, L, h, s, penuh, atas: Math.max(0, Math.min(H - h, -k.top / s)) };
  }
  function taruh(a, o) { for (const n in o) a.style.setProperty('--' + n, Math.round(o[n]) + 'px'); }
  addEventListener('scroll', () => document.querySelectorAll('.wx').forEach((a) => {
    const { H, L, h, penuh, atas } = ukur(a); if (H > L + 4 && !penuh) taruh(a, { lt: atas, lh: h, la: atas, lb: H - h - atas });
  }), { passive: true });
  /* Pindah transaksi: semua kertas maju sebagai satu pita. Letaknya diukur sebelum tergambar (arti --o, --d, --f, --hs, --hs0: lebar.css). */
  new MutationObserver(() => { document.querySelectorAll('.wx-cetak:not(.hf-pergi)').forEach(pita); document.querySelectorAll('.wx-dompet:not(.hf-pergi)').forEach(dompet); }).observe(document.documentElement, { childList: true, subtree: true });
  function pita(c) {
    const b = c.querySelector('.wx-kertas.is-baru'); if (!b || c.hfB === b) return;
    c.hfB = b; c.toggleAttribute('data-jauh', !!c.hfJauh);
    const G = 8, tua = c.hfJauh ? [] : [...c.querySelectorAll('.wx-kertas.is-lama:not(.is-jatuh)')].reverse(), hb = b.offsetHeight, px = (n, k, v) => n.style.setProperty(k, v + 'px');
    const d = tua.length ? (tua[0].hfY || 0) - hb + G : -hb - 6; let o = hb - G;
    px(b, '--d', d); if (!tua.length) return;
    tua.forEach((n) => { n.style.display = 'none'; }); c.offsetHeight; tua.forEach((n) => { n.style.display = ''; });   // kertas yang sama bergerak lagi: animasinya diputar dari awal
    const lama = c.querySelector('.is-bawah.is-tetap') && c.hfHs || 0, hs = lama >= hb + 12 ? lama : Math.max(hb + 12, Math.min(Math.max(hb, tua[0].offsetHeight) + 44, c.offsetHeight - 14));   // celah bawah yang masih terbuka tidak pindah selama struk barunya muat
    px(c, '--hs0', lama || hs); px(c, '--hs', hs); c.hfHs = hs;
    tua.forEach((n, i) => { px(n, '--o', o); px(n, '--d', d); px(n, '--f', hs + 12 - hb + G); n.style.zIndex = 2 + i; o += n.offsetHeight - G; });
  }
  function dompet(c) {
    const b = c.querySelector('.wx-kartu.is-baru'); if (!b || c.hfB === b) return;
    c.hfB = b; c.toggleAttribute('data-jauh', !!c.hfJauh);
  }
}
