/* Alat › Pembaruan aplikasi (board 20-Pembaruan*): versi terpasang, versi baru, dan langkah memperbarui di editor Apps Script.
   Nilai dari HF.pembaruan.vals(m.cfg()); berkas ini hanya HTML dan klik. m = { cfg() -> keadaan, cek?() }. */
(function (root) {
  'use strict';
  var tok = 0, esc = root.HF.setupForm.esc, M, elRef = null;
  var BACK = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"></path></svg>';

  function html() {
    var v = root.HF.pembaruan.vals(M.cfg());
    var h = '<div class="hf-head"><a href="#/alat" data-back style="align-self: flex-start; display: inline-flex; align-items: center; gap: 4px; min-height: 44px; font-size: 15px; font-weight: 600; text-decoration: none; line-height: 22px;">' + BACK + 'Alat</a><h1 class="title" style="margin: 0;">Pembaruan aplikasi</h1></div>' +
      '<main class="hf-scroll" style="flex: 1; min-height: 0; overflow-y: auto; padding: 16px 16px ' + v.mainPb + '; display: flex; flex-direction: column; gap: 16px;">' +
      '<p style="margin: 0; font-size: 14px; line-height: 20px; color: var(--ink-muted);">Perbaikan dan fitur baru dirilis dari satu tempat. Data di Google Sheet Anda tidak ikut berubah.</p>' +
      (v.notice ? '<div role="status" style="font-size: 14px; line-height: 20px; padding: 12px 16px; border-radius: 12px; background: ' + v.notice.bg + '; color: var(--ink);">' + esc(v.notice.t) + '</div>' : '') +
      (v.busy ? '<section class="hf-card" style="gap: 12px;" aria-label="Memeriksa versi"><span class="heading">Memeriksa versi terbaru…</span><div class="hf-progress" style="height: 4px; border-radius: 999px; background: var(--surface-sunken); overflow: hidden;" role="progressbar" aria-label="Memeriksa versi" aria-valuenow="60" aria-valuemin="0" aria-valuemax="100"><span style="display: block; width: 60%; height: 100%; background: var(--brand);"></span></div></section>' : '') +
      v.groups.map(function (g) {
        return '<section style="display: flex; flex-direction: column; gap: 8px;" aria-label="' + esc(g.t) + '"><span class="label" style="color: var(--ink-muted);">' + esc(g.t) + '</span><div class="hf-card" style="padding: 0 16px; gap: 0;">' + g.rows.map(function (r) {
          return '<div style="border-top: ' + r.bt + ';"><div class="hf-detail" style="align-items: center; grid-template-columns: minmax(0, 1fr) auto; min-height: 56px; box-sizing: border-box; border: 0;"><span style="display: flex; flex-direction: column; min-width: 0;"><span style="font-size: 15px; line-height: 22px; font-weight: 500;">' + esc(r.a) + '</span>' +
            (r.sub ? '<span class="caption" style="color: var(--ink-muted);">' + esc(r.sub) + '</span>' : '') + '</span>' + (r.b ? '<span class="' + r.bcls + '">' + esc(r.b) + '</span>' : '') + '</div></div>';
        }).join('') + '</div></section>';
      }).join('') +
      (v.steps.length ? '<section class="hf-card" style="gap: 12px;" aria-label="Cara memperbarui"><div style="display: flex; flex-direction: column; gap: 4px;"><span class="heading">Cara memperbarui</span><span style="font-size: 13px; line-height: 20px; color: var(--ink-muted);">Sekitar 1 menit. Paling mudah dari komputer.</span></div>' +
        '<ol style="margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 12px;">' + v.steps.map(function (t, i) {
          return '<li style="display: grid; grid-template-columns: 24px minmax(0, 1fr); gap: 12px; font-size: 14px; line-height: 20px;"><span style="width: 24px; height: 24px; border-radius: 999px; display: grid; place-items: center; background: var(--brand-soft); color: var(--brand); font-size: 13px; font-weight: 700;">' + (i + 1) + '</span><span>' + esc(t) + '</span></li>';
        }).join('') + '</ol></section>' : '') +
      (v.cap ? '<span class="caption" style="color: var(--ink-muted);">' + esc(v.cap) + '</span>' : '') + '</main>';
    if (v.hasFooter) h += '<footer style="flex: none; padding: 12px 16px calc(var(--safe-bottom) + 12px); display: flex; flex-direction: column; gap: 8px; background: var(--surface-raised); border-top: 1px solid var(--line);">' +
      (v.cta.href ? '<a class="hf-btn hf-btn-primary hf-btn-block" href="' + esc(v.cta.href) + '" target="_blank" rel="noopener">' + esc(v.cta.l) + '</a>' : '<button class="hf-btn hf-btn-primary hf-btn-block" type="button" data-act="cek">' + esc(v.cta.l) + '</button>') + '</footer>';
    return h;
  }
  function paint() { if (!root.HF.listen.mine(elRef, tok)) return; root.HF.morph(elRef, html()); }
  function mount(el, m) {
    M = m; elRef = el;
    el.innerHTML = html();
    root.HF.listen.reset(el); tok = root.HF.listen.own(el);
    root.HF.listen.on(el, 'click', function (e) { var t = e.target.closest('[data-act]'); if (t && el.contains(t) && t.getAttribute('data-act') === 'cek' && M.cek) M.cek(); });
  }
  root.HF = root.HF || {};
  root.HF.pembaruanScreen = { mount: mount, refresh: paint };
})(typeof globalThis !== 'undefined' ? globalThis : this);
