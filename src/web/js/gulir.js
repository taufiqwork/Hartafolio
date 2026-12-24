/* Batang gulir mengambang: satu sumber untuk aplikasi dan board mockup (tools/gerak_papan.py menyalinnya ke tiap board; jangan diubah di board).
   HP dan trackpad sudah memakai batang gulir yang mengambang, jadi di sana berkas ini tidak berbuat apa-apa. Peramban yang batang gulirnya memakan lebar (tetikus, Windows)
   disembunyikan batang bawaannya, lalu digambar batang tipis di atas isi: muncul saat digulir atau penunjuk lewat, bisa ditarik, hilang sendiri. Lebar isi tidak pernah berubah. */
(function (root) {
  'use strict';
  var doc = root.document, akar = doc && doc.documentElement;
  if (!doc || doc.hfGulir || !akar || !akar.addEventListener || !root.getComputedStyle) return;
  doc.hfGulir = true;
  var batang = null, isi = null, jeda = 0, tarik = null, TEPI = 4, MIN = 32;

  function makanTempat() {
    var d = doc.createElement('div'); d.className = 'hf-gulir-ukur'; doc.body.appendChild(d);
    var w = d.offsetWidth - d.clientWidth; doc.body.removeChild(d); return w > 0;
  }
  function periksa() { if (doc.body) akar.classList.toggle('hf-gulir', makanTempat()); }
  function aktif() { return akar.classList.contains('hf-gulir'); }
  function halaman(el) { return el === doc.scrollingElement; }
  function bisa(el) { return el.scrollHeight > el.clientHeight + 1 && (halaman(el) || /auto|scroll/.test(root.getComputedStyle(el).overflowY)); }
  function wadah(el) { for (var n = el; n && n.nodeType === 1; n = n.parentElement) if (n !== akar && n !== doc.body && bisa(n)) return n; return bisa(doc.scrollingElement) ? doc.scrollingElement : null; }

  function letak() {
    if (!isi || !batang) return;
    // digambar di dalam bingkai bertema supaya warnanya ikut tema gelap dan terang; bingkai board bisa diperkecil kanvas
    var app = doc.getElementById('app'), bingkai = halaman(isi) || app && app.contains(isi) ? doc.body : isi.closest('[data-theme]') || doc.body, tetap = bingkai === doc.body;
    if (batang.parentNode !== bingkai) bingkai.appendChild(batang);
    var r = halaman(isi) ? { left: 0, top: 0, right: akar.clientWidth, bottom: root.innerHeight } : isi.getBoundingClientRect(), b = tetap ? { left: 0, top: 0, width: 1 } : bingkai.getBoundingClientRect(), s = tetap ? 1 : b.width / bingkai.offsetWidth || 1;
    var t = (r.bottom - r.top) / s - TEPI * 2, h = Math.max(MIN, t * isi.clientHeight / isi.scrollHeight), y = (t - h) * isi.scrollTop / (isi.scrollHeight - isi.clientHeight || 1);
    batang.style.cssText = 'position:' + (tetap ? 'fixed' : 'absolute') + ';left:' + ((r.right - b.left) / s - 14) + 'px;top:' + ((r.top - b.top) / s + TEPI + y) + 'px;height:' + h + 'px';
    batang.jalur = (t - h) * s;
  }
  /** Lembar yang ditutup dipindah ke lapisan .hf-keluar (gerak.js) untuk bergerak keluar: batangnya hilang bersama lembarnya, tidak menunggu jeda. */
  function pergi(el) { return !el.isConnected || !!(el.closest && el.closest('.hf-keluar')); }
  function sembunyi() { if (batang && !tarik) { batang.classList.remove('is-tampil'); isi = null; } }
  function tunda() { clearTimeout(jeda); jeda = setTimeout(sembunyi, 1000); }
  function tampil(el) {
    if (!el || tarik || pergi(el)) return;
    if (!batang) buat();
    isi = el; letak(); batang.classList.add('is-tampil'); tunda();
  }
  function buat() {
    new root.MutationObserver(function () { if (isi && !halaman(isi) && pergi(isi)) { tarik = null; clearTimeout(jeda); sembunyi(); } }).observe(doc.body, { childList: true, subtree: true });
    batang = doc.createElement('div'); batang.className = 'hf-gulir-t'; batang.setAttribute('aria-hidden', 'true');
    batang.addEventListener('pointerdown', function (e) { if (!isi) return; tarik = { y: e.clientY, s: isi.scrollTop }; batang.setPointerCapture(e.pointerId); batang.classList.add('is-tarik'); e.preventDefault(); e.stopPropagation(); });
    batang.addEventListener('pointermove', function (e) { if (tarik && batang.jalur > 0) isi.scrollTop = tarik.s + (e.clientY - tarik.y) / batang.jalur * (isi.scrollHeight - isi.clientHeight); });
    ['pointerup', 'pointercancel'].forEach(function (n) { batang.addEventListener(n, function () { tarik = null; batang.classList.remove('is-tarik'); tunda(); }); });
    batang.addEventListener('click', function (e) { e.stopPropagation(); });
  }
  doc.addEventListener('scroll', function (e) { if (!aktif()) return; var el = e.target === doc ? doc.scrollingElement : e.target; if (tarik) letak(); else if (el && bisa(el)) tampil(el); }, true);
  doc.addEventListener('pointermove', function (e) { if (!aktif() || tarik || e.pointerType !== 'mouse' || !e.target.closest) return; if (e.target === batang) { tunda(); return; } var el = wadah(e.target); if (el) tampil(el); else sembunyi(); }, true);
  root.addEventListener('resize', periksa); root.addEventListener('focus', periksa); // tetikus baru dipasang: macOS mengganti jenis batang gulirnya
  if (doc.body) periksa(); else doc.addEventListener('DOMContentLoaded', periksa);
})(typeof window !== 'undefined' ? window : globalThis);
