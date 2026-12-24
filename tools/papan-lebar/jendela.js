/* Board yang digambar lebih tinggi dari layar: dialog, toast, dan isi laci dibuka di bagian halaman yang sedang dilihat, bukan di ujung board. Lacinya sendiri selalu dari tepi atas
   sampai tepi bawah board, sama seperti di layar sungguhan. Di aplikasi ini terjadi dengan sendirinya.
   --lt, --lh = letak dan tinggi bagian yang dilihat; --la, --lb = jarak isi laci dari tepi atas dan bawah board. */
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
    if (buka.some((s) => s.contains(e.target) || !s.matches('.wx-cetak,.wx-dompet'))) return;
    const H = a.offsetHeight, L = a.classList.contains('wd') ? 900 : 768;
    if (H <= L + 4) return;
    const k = a.getBoundingClientRect(), t = e.target.getBoundingClientRect(), s = k.height / H || 1, v = innerHeight / s, penuh = v >= H - 4, h = penuh ? L : v;
    const klik = ((e.clientY || t.top + t.height / 2) - k.top) / s, y = Math.round(Math.max(0, Math.min(H - h, penuh ? klik - h / 2 : -k.top / s)));
    const la0 = parseFloat(a.style.getPropertyValue('--la') || 0), la = penuh && klik < L ? 0 : y;
    if (buka.length && (penuh ? klik > la0 && klik < la0 + h : Math.abs(la - la0) < 40)) return;   // pindah ke baris lain di bagian yang sama: tempatnya tetap
    if (c && !e.target.closest('.wx-brs:not(.is-kini,[aria-current="true"])')) return;   // menutup, atau baris yang sama: tempatnya tetap
    const set = (n, x) => a.style.setProperty(n, Math.round(x) + 'px');
    if (c && la !== la0) {   // baris di bagian halaman lain: yang lama ditutup di tempatnya, yang baru dibuka di sana
      const w = document.createElement('div'), x = c.cloneNode(true); w.className = 'hf-keluar'; w.setAttribute('inert', '');
      w.style.cssText = 'position:absolute;inset:0;--la:' + la0 + 'px;--lb:' + (a.style.getPropertyValue('--lb') || '0px');
      x.classList.add('hf-pergi'); w.append(x); a.append(w); setTimeout(() => w.remove(), 900); c.hfJauh = true;
    }
    set('--lt', y); set('--lh', h); set('--la', la); set('--lb', penuh ? 0 : H - h - y);
  }, true);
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
    const b = c.querySelector('.wx-kartu.is-baru'), k = c.querySelector('.wx-saku'); if (!b || c.hfB === b) return;
    c.hfB = b; c.toggleAttribute('data-jauh', !!c.hfJauh); if (c.hfJauh) { k.style.display = 'none'; k.offsetHeight; k.style.display = ''; }
  }
}
