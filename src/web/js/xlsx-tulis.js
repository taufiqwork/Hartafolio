/* Penulis .xlsx dan .zip kecil di browser (tanpa pustaka luar), pasangan HF.xlsxBaca.
   Dulu file Excel dibuat di server lewat Spreadsheet sementara lalu diekspor: 9 sampai 23 detik (log Executions, 30 Nov 2026).
   Di sini file dibuat dari data yang sudah ada di perangkat, tanpa memanggil server.
   Masukan sama dengan HF.berkas: daftar sheet { name, title?, head?, rows, wajib?, dropdown?: { kolom: sumber }, hidden? }. */
(function (root) {
  'use strict';
  var enc = new TextEncoder();
  var CRC = (function () { var t = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(b) { var c = 0xffffffff; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
  function deflate(b) { // dikompres bila browser mendukung; kalau tidak, disimpan apa adanya (keduanya dibaca Excel dan HF.xlsxBaca)
    if (!root.CompressionStream) return Promise.resolve(null);
    try {
      var cs = new root.CompressionStream('deflate-raw'), w = cs.writable.getWriter(); w.write(b); w.close();
      return new Response(cs.readable).arrayBuffer().then(function (ab) { return new Uint8Array(ab); }).catch(function () { return null; });
    } catch (e) { return Promise.resolve(null); }
  }

  /** files = [{ name, data: Uint8Array | string }] -> Promise<Uint8Array> (zip). */
  function zip(files) {
    return Promise.all(files.map(function (f) {
      var raw = typeof f.data === 'string' ? enc.encode(f.data) : f.data;
      return deflate(raw).then(function (z) { var pakai = z && z.length < raw.length; return { name: enc.encode(f.name), raw: raw, data: pakai ? z : raw, method: pakai ? 8 : 0, crc: crc32(raw) }; });
    })).then(function (es) {
      var parts = [], central = [], off = 0;
      var h = function (n, sz) { var a = new Uint8Array(sz), v = new DataView(a.buffer); return { a: a, v: v }; };
      es.forEach(function (e) {
        var L = h(0, 30); L.v.setUint32(0, 0x04034b50, true); L.v.setUint16(4, 20, true); L.v.setUint16(6, 0x0800, true); L.v.setUint16(8, e.method, true);
        L.v.setUint16(10, 0, true); L.v.setUint16(12, 0x21, true); L.v.setUint32(14, e.crc, true); L.v.setUint32(18, e.data.length, true); L.v.setUint32(22, e.raw.length, true); L.v.setUint16(26, e.name.length, true);
        parts.push(L.a, e.name, e.data);
        var C = h(0, 46); C.v.setUint32(0, 0x02014b50, true); C.v.setUint16(4, 20, true); C.v.setUint16(6, 20, true); C.v.setUint16(8, 0x0800, true); C.v.setUint16(10, e.method, true);
        C.v.setUint16(14, 0x21, true); C.v.setUint32(16, e.crc, true); C.v.setUint32(20, e.data.length, true); C.v.setUint32(24, e.raw.length, true); C.v.setUint16(28, e.name.length, true); C.v.setUint32(42, off, true);
        central.push(C.a, e.name);
        off += 30 + e.name.length + e.data.length;
      });
      var csz = central.reduce(function (s, x) { return s + x.length; }, 0), E = h(0, 22);
      E.v.setUint32(0, 0x06054b50, true); E.v.setUint16(8, es.length, true); E.v.setUint16(10, es.length, true); E.v.setUint32(12, csz, true); E.v.setUint32(16, off, true);
      var all = parts.concat(central, [E.a]), n = all.reduce(function (s, x) { return s + x.length; }, 0), out = new Uint8Array(n), p = 0;
      all.forEach(function (x) { out.set(x, p); p += x.length; });
      return out;
    });
  }

  function esc(s) { return String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function col(n) { var s = ''; while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }
  function qn(name) { return "'" + String(name).replace(/'/g, "''") + "'"; }
  var DAFTAR = ['Jenis', 'Mata uang', 'Jenis aset', 'Satuan', 'Aset']; // kolom sheet Daftar (HF.berkas.template)

  /** Gaya: 0 biasa, 1 judul kolom tebal, 2 judul kolom wajib (putih di hijau tua #1F6B4F), 3 teks (kolom pertama sheet ber-judul),
      4 tanggal yyyy-mm-dd, 5 bulan yyyy-mm, 6 angka sampai 8 desimal (jumlah, harga kripto), 7 uang 2 desimal, 8 rupiah bulat (tanpa pemisah ribuan: titik atau koma mengikuti bahasa Excel/Sheets pengguna), 9 baris petunjuk (miring abu-abu, teks membungkus). Sheet memilihnya lewat `fmt: { kolom0: 'tanggal' | 'bulan' | 'jumlah' | 'uang' | 'rupiah' }. */
  var FMT = { tanggal: 4, bulan: 5, jumlah: 6, uang: 7, rupiah: 8 };
  var STYLES = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    '<numFmts count="4"><numFmt numFmtId="164" formatCode="yyyy\-mm\-dd"/><numFmt numFmtId="165" formatCode="yyyy\-mm"/><numFmt numFmtId="166" formatCode="0.########"/><numFmt numFmtId="167" formatCode="0.##"/></numFmts>' +
    '<fonts count="4"><font><sz val="10"/><name val="Arial"/></font><font><b/><sz val="10"/><name val="Arial"/></font><font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Arial"/></font><font><i/><sz val="9"/><color rgb="FF667179"/><name val="Arial"/></font></fonts>' +
    '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1F6B4F"/><bgColor indexed="64"/></patternFill></fill></fills>' +
    '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
    '<cellXfs count="10"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>' +
    '<xf numFmtId="0" fontId="2" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="49" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>' +
    '<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="166" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>' +
    '<xf numFmtId="167" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="1" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>' +
    '<xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs>' +
    '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';

  function sheetXml(sh, i, byName) {
    var rows = (sh.title ? [[sh.title]] : []).concat(sh.head ? [sh.head] : []).concat(sh.petunjuk ? [sh.petunjuk] : []).concat(sh.rows || []), top = sh.title ? 2 : 1, lebar = [];
    var awal = top + 1 + (sh.petunjuk ? 1 : 0); // baris isi pertama (sesudah judul dan baris petunjuk)
    var data = rows.map(function (r, ri) {
      var n = ri + 1, isHead = sh.head && n === top;
      return '<row r="' + n + '">' + r.map(function (v, ci) {
        if (v === '' || v === null || v === undefined) return '';
        var ref = col(ci + 1) + n, s = isHead ? (sh.wajib && ci < sh.wajib ? 2 : 1) : (sh.petunjuk && n === top + 1 ? 9 : sh.fmt && FMT[sh.fmt[ci]] && n >= awal ? FMT[sh.fmt[ci]] : (sh.head && ci === 0 && n >= awal ? 3 : 0)), st = s ? ' s="' + s + '"' : '';
        lebar[ci] = Math.max(lebar[ci] || 0, sh.petunjuk && n === top + 1 ? Math.min(26, String(v).length) : String(v).length);
        if (typeof v === 'number' && isFinite(v)) return '<c r="' + ref + '"' + st + '><v>' + v + '</v></c>';
        return '<c r="' + ref + '"' + st + ' t="inlineStr"><is><t xml:space="preserve">' + esc(v) + '</t></is></c>';
      }).join('') + '</row>';
    }).join('');
    /* Kolom ber-format: 500 baris kosong ikut diberi format, supaya sel yang diisi nanti langsung berformat tanggal atau angka (Excel dan Google Sheets). */
    var fk = Object.keys(sh.fmt || {}).filter(function (c) { return FMT[sh.fmt[c]]; });
    if (sh.head && fk.length) for (var rn = Math.max(rows.length + 1, awal); rn <= awal + 499; rn++) data += '<row r="' + rn + '">' + fk.map(function (c) { return '<c r="' + col(+c + 1) + rn + '" s="' + FMT[sh.fmt[c]] + '"/>'; }).join('') + '</row>';
    var view = '<sheetViews><sheetView workbookViewId="0"' + (i === 0 ? ' tabSelected="1"' : '') + '>' + (sh.head ? '<pane ySplit="' + top + '" topLeftCell="A' + (top + 1) + '" activePane="bottomLeft" state="frozen"/>' : '') + '</sheetView></sheetViews>';
    var cols = lebar.length ? '<cols>' + lebar.map(function (w, ci) { return '<col min="' + (ci + 1) + '" max="' + (ci + 1) + '" width="' + Math.min(48, Math.max(10, (w || 0) + 2)) + '" customWidth="1"' + (sh.fmt && FMT[sh.fmt[ci]] ? ' style="' + FMT[sh.fmt[ci]] + '"' : (sh.head && ci === 0 ? ' style="3"' : '')) + '/>'; }).join('') + '</cols>' : '';
    var dv = Object.keys(sh.dropdown || {}).map(function (c) {
      var src = sh.dropdown[c], f = null, di = DAFTAR.indexOf(src);
      if ((src === 'Anggota' || src === 'Lokasi') && byName[src]) f = qn(src) + '!$A$2:$A$200';
      else if (di >= 0 && byName.Daftar) f = qn('Daftar') + '!$' + col(di + 1) + '$2:$' + col(di + 1) + '$301';
      if (!f) return '';
      var k = col(+c); // nama lain tetap boleh diketik (showErrorMessage 0), sama seperti setAllowInvalid(true) dulu
      return '<dataValidation type="list" allowBlank="1" showErrorMessage="0" sqref="' + k + awal + ':' + k + '1000"><formula1>' + esc(f) + '</formula1></dataValidation>';
    }).filter(Boolean);
    /* Tanggal: validasi tanggal (Google Sheets memunculkan kalender saat sel diketuk; Excel memeriksa isinya). Angka: validasi desimal bukan negatif. Keduanya hanya peringatan, tidak menolak. */
    fk.forEach(function (c) {
      var t = sh.fmt[c], k = col(+c + 1), rng = k + awal + ':' + k + '1000';
      if (t === 'tanggal' || t === 'bulan') dv.push('<dataValidation type="date" operator="greaterThan" errorStyle="warning" allowBlank="1" showErrorMessage="1" errorTitle="' + (t === 'bulan' ? 'Bulan' : 'Tanggal') + '" error="' + (t === 'bulan' ? 'Pilih satu tanggal di bulan itu, atau tulis seperti 2025-05.' : 'Pilih dari kalender atau tulis seperti 2025-03-28.') + '" sqref="' + rng + '"><formula1>36526</formula1></dataValidation>');
      else dv.push('<dataValidation type="decimal" operator="greaterThanOrEqual" errorStyle="warning" allowBlank="1" showErrorMessage="1" errorTitle="Angka" error="Tulis angkanya saja, tanpa satuan atau Rp." sqref="' + rng + '"><formula1>0</formula1></dataValidation>');
    });
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      view + cols + '<sheetData>' + data + '</sheetData>' + (dv.length ? '<dataValidations count="' + dv.length + '">' + dv.join('') + '</dataValidations>' : '') + '</worksheet>';
  }

  /** sheets -> Promise<Blob> (.xlsx). */
  function xlsx(sheets) {
    var byName = {}; sheets.forEach(function (s) { byName[s.name] = s; });
    var R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', CT = 'application/vnd.openxmlformats-officedocument.spreadsheetml';
    var files = [
      { name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' +
        '<Override PartName="/xl/workbook.xml" ContentType="' + CT + '.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="' + CT + '.styles+xml"/>' +
        sheets.map(function (s, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="' + CT + '.worksheet+xml"/>'; }).join('') + '</Types>' },
      { name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="' + R + '/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
      { name: 'xl/workbook.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="' + R + '"><bookViews><workbookView activeTab="0"/></bookViews><sheets>' +
        sheets.map(function (s, i) { return '<sheet name="' + esc(s.name) + '" sheetId="' + (i + 1) + '"' + (s.hidden ? ' state="hidden"' : '') + ' r:id="rId' + (i + 1) + '"/>'; }).join('') + '</sheets></workbook>' },
      { name: 'xl/_rels/workbook.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        sheets.map(function (s, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="' + R + '/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join('') +
        '<Relationship Id="rId' + (sheets.length + 1) + '" Type="' + R + '/styles" Target="styles.xml"/></Relationships>' },
      { name: 'xl/styles.xml', data: STYLES }
    ].concat(sheets.map(function (s, i) { return { name: 'xl/worksheets/sheet' + (i + 1) + '.xml', data: sheetXml(s, i, byName) }; }));
    return zip(files).then(function (b) { return new Blob([b], { type: CT + '.sheet' }); });
  }

  /** files = [{ name, data: string }] -> Promise<Blob> (.zip), mis. CSV Data lengkap. */
  function zipBlob(files) { return zip(files).then(function (b) { return new Blob([b], { type: 'application/zip' }); }); }

  var api = { xlsx: xlsx, zip: zip, zipBlob: zipBlob, crc32: crc32 };
  root.HF = root.HF || {};
  root.HF.xlsxTulis = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
