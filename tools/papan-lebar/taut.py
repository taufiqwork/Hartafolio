"""Tautan antar board HP -> layar lebar (tanpa awalan WD-/WT-)."""
import os
import re
from inti import SRC, TAUT

KHUSUS = {
    '18-Piutang-2e-Detail': 'Piutang-Rincian', '18-Piutang-2b-Lunas': 'Piutang',
    'Main': 'Beranda', '04-Catat-2d-Saldo-Awal': 'Catat-Saldo-Awal', '05-Riwayat-2b-Detail': 'Riwayat-Detail', '08-Zakat-2j-Catat-Pembayaran': 'Zakat-Bayar',
    '08-Zakat-2i-Pengingat': 'Zakat-Pengingat', '07-Laporan-3-Bulan': 'Laporan-Bulan', '14-Aset-2i-Isi-Harga-Dari-Beranda': 'Harga-Aset-Isi', 'Usulan-Harga-Aset-M-Isi-Harga': 'Harga-Aset-Isi', 'Usulan-Harga-Aset-E-Ubah': 'Harga-Aset-Ubah',
}
AWALAN = [('00-', 'Splash'), ('01-Setup-1', 'Setup-1'), ('01-Setup-3', 'Setup-3'), ('01-Setup-4', 'Setup-4'), ('01-Setup-5', 'Setup-5'), ('01-Setup', 'Setup-2'), ('02-', 'Beranda'), ('Main', 'Beranda'),
          ('03-Aset', 'Aset'), ('04-Catat', 'Catat'), ('05-Riwayat', 'Riwayat'), ('07-Laporan-3', 'Laporan-Bulan'), ('07-Laporan', 'Laporan'), ('08-Zakat', 'Zakat'), ('09-', 'Lainnya'),
          ('10-', 'Import'), ('11-', 'Harga-Aset'), ('14-', 'Harga-Aset'), ('Usulan-Harga-Aset-A', 'Harga-Aset'), ('Usulan-Harga-Aset-H', 'Aset'), ('Usulan-Harga-Aset-J', 'Lainnya'), ('Usulan-Harga-Aset', 'Harga-Aset'),
          ('12-', 'Anggota'), ('13-', 'Anggota'), ('16-', 'Zakat'), ('17-', 'GSheet'), ('18-', 'Piutang'), ('19-', 'Simpan'), ('20-', 'Pembaruan')]
for _f in os.listdir(SRC):
    _n = _f[:-8]
    if not _f.endswith('.dc.html') or re.match(r'W[DT]-', _n):
        continue
    for _a, _b in AWALAN:
        if _n.startswith(_a):
            TAUT[_n] = _b
            break
TAUT.update(KHUSUS)
