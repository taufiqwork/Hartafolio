/* Board yang digambar lebih tinggi dari layar: dialog, toast, dan isi laci dibuka di bagian halaman yang sedang dilihat, bukan di ujung board. Lacinya sendiri selalu dari tepi atas
   sampai tepi bawah board, sama seperti di layar sungguhan. Di aplikasi ini terjadi dengan sendirinya.
   --lt, --lh = letak dan tinggi bagian yang dilihat; --la, --lb = jarak isi laci dari tepi atas dan bawah board. */
if (!document.hfJendela) {
  document.hfJendela = 1;
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('.wx');
    if (!a || [...a.querySelectorAll('.hf-sheet')].some((s) => !s.closest('.hf-keluar'))) return;
    const H = a.offsetHeight, L = a.classList.contains('wd') ? 900 : 768;
    if (H <= L + 4) return;
    const k = a.getBoundingClientRect(), t = e.target.getBoundingClientRect(), s = k.height / H || 1, v = innerHeight / s, penuh = v >= H - 4, h = penuh ? L : v;
    const klik = ((e.clientY || t.top + t.height / 2) - k.top) / s, y = Math.round(Math.max(0, Math.min(H - h, penuh ? klik - h / 2 : -k.top / s)));
    const set = (n, x) => a.style.setProperty(n, Math.round(x) + 'px');
    set('--lt', y); set('--lh', h); set('--la', penuh && klik < L ? 0 : y); set('--lb', penuh ? 0 : H - h - y);
  }, true);
}
