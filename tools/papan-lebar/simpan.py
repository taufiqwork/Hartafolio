from inti import *
from setup import papan as papan_setup

MENYIMPAN, GAGAL = Hp('19-Simpan'), Hp('19-Simpan-2a-Gagal-Form')


def buat(uk):
    import setup
    lama = setup.tulis
    # langkah Setup yang sama; hanya nomor bagian yang berbeda (18)
    setup.tulis = lambda b, u, j, *a, **k: lama(b, u, j.replace('01.', '18.', 1), *a, **k)
    try:
        papan_setup('Simpan', uk, 'a · Simpan · Menyimpan', MENYIMPAN, 'default')
        papan_setup('Simpan-Gagal', uk, 'b · Simpan · Gagal, form tetap terbuka', GAGAL, 'default')
    finally:
        setup.tulis = lama
