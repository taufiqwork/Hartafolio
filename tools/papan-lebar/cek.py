"""Periksa semua board lebar: tautan ada berkasnya, tidak ada sisa ukuran HP, judul dan urutan lengkap. Keluar 1 bila ada yang salah."""
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from inti import SRC   # noqa: E402

salah = []
ada = {f for f in os.listdir(SRC)}
LAMA = {'WD-Harga', 'WD-Kelola', 'WD-Kelola-Ubah', 'WT-Harga', 'WT-Kelola'}   # diarsipkan 23 Des 2026
papan = sorted(f for f in ada if re.match(r'W[DT]-.*\.dc\.html$', f) and f[:-8] not in LAMA)
hasil = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hasil.json')))
if set(papan) != {n + '.dc.html' for n in hasil}:
    salah.append('daftar berkas beda dengan hasil.json: ' + ', '.join(sorted(set(papan) ^ {n + '.dc.html' for n in hasil})))
for f in papan:
    s = open(SRC + f).read()
    awal = f[:3]
    for n in set(re.findall(r'([\w-]+\.dc\.html)', s)):
        if n not in ada:
            salah.append('%s: tautan ke %s tidak ada' % (f, n))
        elif not n.startswith(awal):
            salah.append('%s: tautan ke layar lain ukuran: %s' % (f, n))
    akar = s[s.index('</helmet>'):s.index('</x-dc>')]
    for pola, arti in ((r'width: 390px', 'lebar HP'), (r'class="hf-nav"', 'menu bawah HP'), (r'hf-sheet-handle', 'gagang sheet'), (r'--safe-top: 47px', 'jarak aman HP')):
        if re.search(pola, akar):
            salah.append('%s: sisa %s' % (f, arti))
print(len(papan), 'board,', len(salah), 'masalah')
print('\n'.join(salah[:40]))
sys.exit(1 if salah else 0)
