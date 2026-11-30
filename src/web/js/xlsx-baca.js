/* Pembaca .xlsx dan .csv kecil di browser (tanpa pustaka luar): .xlsx = zip berisi XML; isi zip dibuka dengan
   DecompressionStream('deflate-raw'). Hasil: { sheets: { nama: [[sel, ...], ...] }, urutan: [nama] }. Angka tetap angka;
   tanggal Excel (angka seri) di kolom pertama sheet Transaksi diubah jadi 'YYYY-MM-DD' oleh HF.impor. */
(function (root) {
  'use strict';
  function u16(b, o) { return b[o] | (b[o + 1] << 8); }
  function u32(b, o) { return (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0; }
  function teks(bytes) { return new TextDecoder('utf-8').decode(bytes); }
  function inflate(data) {
    var ds = new root.DecompressionStream('deflate-raw'), w = ds.writable.getWriter();
    w.write(data); w.close();
    return new Response(ds.readable).arrayBuffer().then(function (ab) { return new Uint8Array(ab); });
  }
  /** Isi zip sebagai { nama: Promise<Uint8Array> } dari direktori pusat. */
  function unzip(buf) {
    var b = new Uint8Array(buf), eocd = -1;
    for (var i = b.length - 22; i >= Math.max(0, b.length - 65557); i--) if (u32(b, i) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error('bukan-zip');
    var n = u16(b, eocd + 10), p = u32(b, eocd + 16), out = {};
    for (var k = 0; k < n; k++) {
      if (u32(b, p) !== 0x02014b50) throw new Error('zip-rusak');
      var method = u16(b, p + 10), csize = u32(b, p + 20), nlen = u16(b, p + 28), xlen = u16(b, p + 30), clen = u16(b, p + 32), off = u32(b, p + 42);
      var name = teks(b.subarray(p + 46, p + 46 + nlen)), lo = off + 30 + u16(b, off + 26) + u16(b, off + 28), data = b.subarray(lo, lo + csize);
      out[name] = method === 0 ? Promise.resolve(data) : (method === 8 ? inflate(data) : Promise.reject(new Error('zip-metode')));
      p += 46 + nlen + xlen + clen;
    }
    return out;
  }
  function xml(s) { return new root.DOMParser().parseFromString(s, 'application/xml'); }
  function kolom(ref) { var m = /^([A-Z]+)/.exec(ref || ''), n = 0; if (!m) return -1; for (var i = 0; i < m[1].length; i++) n = n * 26 + (m[1].charCodeAt(i) - 64); return n - 1; }
  function tag(el, nama) { return el.getElementsByTagNameNS('*', nama); }

  function bacaXlsx(buf) {
    var z = unzip(buf), ambil = function (n) { return z[n] ? z[n].then(teks) : Promise.resolve(null); };
    return Promise.all([ambil('xl/workbook.xml'), ambil('xl/_rels/workbook.xml.rels'), ambil('xl/sharedStrings.xml')]).then(function (r) {
      if (!r[0]) throw new Error('bukan-xlsx');
      var wb = xml(r[0]), rels = r[1] ? xml(r[1]) : null, ss = [], target = {};
      if (r[2]) Array.prototype.forEach.call(tag(xml(r[2]), 'si'), function (si) { ss.push(Array.prototype.map.call(tag(si, 't'), function (t) { return t.textContent; }).join('')); });
      if (rels) Array.prototype.forEach.call(tag(rels, 'Relationship'), function (x) { target[x.getAttribute('Id')] = x.getAttribute('Target'); });
      var daftar = Array.prototype.map.call(tag(wb, 'sheet'), function (s) {
        var rid = s.getAttribute('r:id') || s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id'), t = String(target[rid] || '').replace(/^\/?xl\//, '').replace(/^\//, '');
        return { nama: s.getAttribute('name'), path: 'xl/' + t };
      });
      return Promise.all(daftar.map(function (d) { return ambil(d.path); })).then(function (isi) {
        var sheets = {}, urutan = [];
        daftar.forEach(function (d, i) {
          var rows = [];
          if (isi[i]) Array.prototype.forEach.call(tag(xml(isi[i]), 'row'), function (row) {
            var ri = (+row.getAttribute('r') || rows.length + 1) - 1, cells = [];
            Array.prototype.forEach.call(tag(row, 'c'), function (c) {
              var ci = kolom(c.getAttribute('r')); if (ci < 0) ci = cells.length;
              var t = c.getAttribute('t'), v = tag(c, 'v')[0], val = '';
              if (t === 's') val = ss[+(v ? v.textContent : 0)] || '';
              else if (t === 'inlineStr') val = Array.prototype.map.call(tag(c, 't'), function (x) { return x.textContent; }).join('');
              else if (t === 'str' || t === 'e') val = v ? v.textContent : '';
              else if (t === 'b') val = v ? v.textContent === '1' : '';
              else val = v ? (isNaN(+v.textContent) ? v.textContent : +v.textContent) : '';
              cells[ci] = val;
            });
            for (var k = 0; k < cells.length; k++) if (cells[k] === undefined) cells[k] = '';
            rows[ri] = cells;
          });
          for (var k = 0; k < rows.length; k++) if (!rows[k]) rows[k] = [];
          sheets[d.nama] = rows; urutan.push(d.nama);
        });
        return { sheets: sheets, urutan: urutan };
      });
    });
  }
  function bacaCsv(txt) {
    var rows = [], row = [], cell = '', q = false;
    for (var i = 0; i < txt.length; i++) {
      var ch = txt[i];
      if (q) { if (ch === '"' && txt[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch; }
      else if (ch === '"') q = true; else if (ch === ',' || ch === ';') { row.push(cell); cell = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && txt[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += ch;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return { sheets: { Transaksi: rows }, urutan: ['Transaksi'] };
  }
  /** file = File dari <input type=file>. Mengembalikan Promise<{ sheets, urutan }> atau galat bernama: tidak-terbaca, terlalu-besar. */
  function baca(file) {
    if (file.size > 5 * 1024 * 1024) return Promise.reject(Object.assign(new Error('terlalu-besar'), { kode: 'terlalu-besar' }));
    var nm = String(file.name || '').toLowerCase();
    return file.arrayBuffer().then(function (buf) {
      if (/\.csv$/.test(nm)) return bacaCsv(new TextDecoder('utf-8').decode(buf));
      if (!/\.xlsx$/.test(nm)) throw Object.assign(new Error('format'), { kode: 'format' });
      if (!root.DecompressionStream) throw Object.assign(new Error('browser'), { kode: 'browser' });
      return bacaXlsx(buf);
    }).catch(function (e) { throw Object.assign(e instanceof Error ? e : new Error(String(e)), { kode: e.kode || 'rusak' }); });
  }
  root.HF = root.HF || {};
  root.HF.xlsxBaca = { baca: baca, bacaXlsx: bacaXlsx, bacaCsv: bacaCsv, unzip: unzip };
})(typeof globalThis !== 'undefined' ? globalThis : this);
