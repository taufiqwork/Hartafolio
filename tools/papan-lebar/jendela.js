/* Board yang digambar lebih tinggi dari layar: dialog, laci, dan toast dibuka di bagian halaman yang sedang dilihat, bukan di ujung board. Di aplikasi ini terjadi dengan sendirinya. */
if (!document.hfJendela) {
  document.hfJendela = 1;
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('.wx');
    if (!a || [...a.querySelectorAll('.hf-sheet')].some((s) => !s.closest('.hf-keluar'))) return;
    const H = a.offsetHeight, L = a.classList.contains('wd') ? 900 : 768;
    if (H <= L + 4) return;
    const k = a.getBoundingClientRect(), t = e.target.getBoundingClientRect(), s = k.height / H || 1, v = innerHeight / s, penuh = v >= H - 4, h = penuh ? L : v;
    const y = penuh ? ((e.clientY || t.top + t.height / 2) - k.top) / s - h / 2 : -k.top / s;
    a.style.setProperty('--lt', Math.round(Math.max(0, Math.min(H - h, y))) + 'px');
    a.style.setProperty('--lh', Math.round(h) + 'px');
    a.dataset.jendela = '';
  }, true);
}
