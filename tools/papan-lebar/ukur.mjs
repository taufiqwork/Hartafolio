// Ukur tinggi isi board lebar dan tulis ke tinggi.json (board yang isinya lebih panjang dari layar digambar penuh).
// Board yang sedang menampilkan dialog, rincian, jendela kecil, atau toast tetap setinggi layar (900 / 768): itu yang dilihat pengguna, dan tombol bawahnya harus terlihat.
// Board yang barisnya membuka rincian menggantung (.wx-gantung) juga setinggi layar: judulnya diam dan daftarnya digulir di dalam, seperti di aplikasi.
// Pakai: node tools/papan-lebar/ukur.mjs [nama board ...]; sesudahnya jalankan buat.py lagi bila ada yang berubah.
import { spawn } from 'node:child_process'; import http from 'node:http'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const DIR = import.meta.dirname, M = path.join(DIR, '../../reference/mockups'), F = path.join(DIR, 'tinggi.json'), PORT = 9500 + process.pid % 90;
const hasil = JSON.parse(fs.readFileSync(path.join(DIR, 'hasil.json'))), tinggi = JSON.parse(fs.readFileSync(F));
const mau = process.argv.slice(2), daftar = fs.readdirSync(M + '/src').filter((f) => /^W[DT]-.*\.dc\.html$/.test(f)).map((f) => f.slice(0, -8)).filter((n) => mau.length ? mau.includes(n) : n in hasil);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = http.createServer((q, r) => { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname); const f = [M + '/runtime' + p, M + '/src' + p].find((x) => fs.existsSync(x) && fs.statSync(x).isFile()); if (!f) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); });
await new Promise((r) => server.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${server.address().port}/`;
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'hf-ukur-')), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--remote-debugging-port=' + PORT, '--user-data-dir=' + prof, '--no-first-run', '--hide-scrollbars', '--disable-gpu', 'about:blank'], { stdio: 'ignore' });
for (let i = 0; i < 50; i++) { try { await fetch(`http://127.0.0.1:${PORT}/json/version`); break; } catch { await sleep(200); } }
let ubah = 0; const antre = [...daftar];
await Promise.all(Array.from({ length: 6 }, async () => {
  while (antre.length) {
    const n = antre.shift(), pc = n.startsWith('WD'), h0 = pc ? 900 : 768, gantung = fs.readFileSync(`${M}/src/${n}.dc.html`, 'utf8').includes('<section class="wx-gantung');
    const t = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json(), ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
    let id = 0; const P = new Map(); ws.onmessage = (e) => { const m = JSON.parse(e.data); if (P.has(m.id)) { P.get(m.id)(m.result); P.delete(m.id); } };
    const send = (method, params = {}) => new Promise((r) => { P.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    await send('Emulation.setDeviceMetricsOverride', { width: pc ? 1440 : 1024, height: h0, deviceScaleFactor: 1, mobile: false }); await send('Page.navigate', { url: base + n + '.dc.html' });
    let v; for (let i = 0; i < 40; i++) { await sleep(150); v = (await send('Runtime.evaluate', { returnByValue: true, awaitPromise: true, expression: `(async()=>{const a=document.querySelector('.wx');if(document.readyState!=='complete'||!a||!a.children.length)return null;await new Promise(r=>setTimeout(r,200));if(a!==document.querySelector('.wx')||!a.querySelector('h1,.heading,.title'))return null;await document.fonts.ready;await new Promise(r=>setTimeout(r,600));a.style.height='${h0}px';const m=a.querySelector('.wx-main');return {isi:m?m.scrollHeight:0,dialog:!!a.querySelector('.wx-dlg,.wx-gantung,.wx-pop,.hf-toast')}})()` })).result?.value; if (v) break; }
    const baru = v && !gantung && !v.dialog && v.isi > h0 + 4 ? Math.ceil(v.isi / 4) * 4 : null;
    if ((tinggi[n] || null) !== baru) { ubah++; console.log(n, tinggi[n] || h0, '->', baru || h0); if (baru) tinggi[n] = baru; else delete tinggi[n]; }
    ws.close(); await fetch(`http://127.0.0.1:${PORT}/json/close/${t.id}`).catch(() => {});
  }
}));
fs.writeFileSync(F, JSON.stringify(Object.fromEntries(Object.entries(tinggi).sort()), null, 1)); console.log(daftar.length, 'board diukur,', ubah, 'berubah');
chrome.kill(); server.close(); await sleep(300); fs.rmSync(prof, { recursive: true, force: true, maxRetries: 5 }); process.exit(0);
