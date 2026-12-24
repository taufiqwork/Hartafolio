"""Nishob di layar lebar bukan halaman sendiri: setelannya kartu di Zakat mal (lihat zakat.py). Bagian 11 berisi dua keadaannya."""
from inti import *
from isian import css
from zakat import rakit


def buat(uk):
    css_, badan, layang, js = rakit(uk)
    for berkas, judul, mulai in (('Nishob', 'a · Nishob · Ubah, di Zakat mal', 'nishob-emas'), ('Nishob-Diubah', 'b · Nishob · Sesudah diubah', 'nishob-diubah')):
        tulis(berkas, uk, '11.' + judul, css_, badan, layang, js, mulai, 'zakat', css_tambah=css('zakat', uk))
