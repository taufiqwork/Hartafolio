"""Bangun semua board lebar, atau hanya layar yang disebut: python3 tools/papan-lebar/buat.py [beranda aset ...]"""
import importlib
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import inti   # noqa: E402
import taut   # noqa: E402,F401

LAYAR = ['splash', 'setup', 'beranda', 'aset', 'harga', 'catat', 'riwayat', 'alat', 'laporan', 'zakat', 'nishob', 'impor', 'anggota', 'piutang', 'gsheet', 'simpan', 'pembaruan']

if __name__ == '__main__':
    for n in sys.argv[1:] or LAYAR:
        m = importlib.import_module(n)
        for uk in ('d', 't'):
            m.buat(uk)
    json.dump(inti.HASIL, open(os.environ.get('HASIL_JSON', os.path.join(os.path.dirname(__file__), 'hasil.json')), 'w'), ensure_ascii=False, indent=1)
    print(len(inti.HASIL), 'board')
