"""Tata letak board lebar di reference/mockups/canvas.json: satu baris = satu bagian, dibaca kiri ke kanan. Jalankan sesudah buat.py."""
import json
import os
import re

AKAR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BERKAS = AKAR + '/reference/mockups/canvas.json'
hasil = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hasil.json')))
c = json.load(open(BERKAS))
papan, urut = c['boards'], []
for uk, page, langkah, huruf in (('d', 'desktop', 1560, 'D'), ('t', 'tablet', 1144, 'T')):
    baris = {}
    for nama, v in hasil.items():
        if v['uk'] == uk:
            baris.setdefault(v['judul'][:2], []).append((v['judul'], nama, v))
    y = 200
    for no in sorted(baris):
        for i, (judul, nama, v) in enumerate(sorted(baris[no])):
            f = nama + '.dc.html'
            papan[f] = {'h': v['h'], 'is_interactive': True, 'page': page, 'title': huruf + judul, 'w': v['w'], 'x': i * langkah, 'y': y}
            urut.append(f)
        y += max(v['h'] for _, _, v in baris[no]) + 240
    for f in [f for f, b in papan.items() if b.get('page') == page and f[:-8] not in hasil]:
        raise SystemExit('board lama masih di halaman %s: %s' % (page, f))
lama = c['order']
tempat = min([lama.index(f) for f in urut if f in lama] or [len(lama)])
c['order'] = lama[:tempat] + urut + [f for f in lama[tempat:] if f not in urut]
json.dump(c, open(BERKAS, 'w'), ensure_ascii=False, separators=(',', ':'))
for page in {b.get('page', 'layar') for b in papan.values()}:   # tidak ada board yang bertumpuk
    k = [(f, b) for f, b in papan.items() if b.get('page', 'layar') == page]
    for i, (f, a) in enumerate(k):
        for g, b in k[i + 1:]:
            if a['x'] < b['x'] + b['w'] and b['x'] < a['x'] + a['w'] and a['y'] < b['y'] + b['h'] and b['y'] < a['y'] + a['h']:
                raise SystemExit('bertumpuk di %s: %s dan %s' % (page, f, g))
print(len(urut), 'board lebar ditata,', len(papan), 'board di kanvas')
