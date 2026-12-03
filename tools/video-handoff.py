from PIL import Image, ImageDraw, ImageFont
import os,subprocess
OUT='/Users/taufiq/Documents/Local AI/Hartafolio App/hartafolio/.pixel/out/'
D='/tmp/vid/'
W,H=1280,720
BG=(244,245,240); INK=(20,32,26); MUT=(95,110,103); BR=(15,107,74)
fb=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf',46)
fm=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf',30)
fs=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf',22)
fh=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf',72)
def wrap(d,t,f,w):
    lines=[];cur=''
    for wd in t.split():
        x=(cur+' '+wd).strip()
        if d.textlength(x,font=f)<=w: cur=x
        else: lines.append(cur);cur=wd
    lines.append(cur);return lines
scenes=[
 (None,'Hartafolio','Panduan singkat: dari pasang sampai dipakai sehari-hari. Layar di video memakai data contoh.'),
 ('01-Setup-1-Akun','Langkah 1 · Akun','Buka aplikasi di Chrome HP. Anda sudah masuk dengan akun Google. Ketuk Mulai.'),
 ('01-Setup','Langkah 2 · Anggota','Tambahkan Anda dan keluarga yang hartanya Anda kelola. Anggota tidak perlu punya akun.'),
 ('01-Setup-3-Lokasi','Langkah 3 · Lokasi','Pilih tempat aset disimpan: bank, exchange, brankas. Pakai Tambah cepat untuk yang umum.'),
 ('01-Setup-4a-Belum-Pilih','Langkah 4 · Import','Punya catatan Excel lama? Unduh template, isi, lalu pilih file-nya. Boleh dilewati.'),
 ('01-Setup-5-Persiapan','Persiapan','Hartafolio menyiapkan data Anda. Tunggu semua baris selesai, lalu Beranda terbuka.'),
 ('Main-2u-Data-Nyata','Beranda','Total harta semua anggota, naik atau turun dari bulan lalu, dan harga terkini.'),
 ('03-Aset','Aset','Lihat aset per anggota dan per lokasi. Ketuk satu aset untuk melihat rinciannya.'),
 ('04-Catat','Catat transaksi','Beli, jual, masuk, keluar, pindah, atau saldo awal. Bagian yang kurang ditandai merah.'),
 ('05-Riwayat','Riwayat','Semua catatan per hari. Cari, saring, ubah, hapus, dan pulihkan lagi bila perlu.'),
 ('08-Zakat','Zakat','Zakat emas dan perak dihitung otomatis, lengkap dengan haul dan pengingat.'),
 ('07-Laporan','Laporan','Ringkasan per triwulan. Export ke PDF atau Excel, lalu kirim ke anggota keluarga.'),
 ('09-Lainnya','Alat','Cadangan, harga, import dan export, Google Sheet, serta Pembaruan aplikasi.'),
 (None,'Selesai','Panduan lengkap dan langkah pemasangan ada di dokumen Panduan Memasang Hartafolio.'),
]
files=[]
for i,(img,t,c) in enumerate(scenes):
    im=Image.new('RGB',(W,H),BG); d=ImageDraw.Draw(im)
    if img is None:
        d.rectangle([0,0,W,H],fill=BR)
        f1=fh if i==0 else fb
        d.text((W//2,260),t,font=fh,fill=(255,255,255),anchor='mm')
        yy=360
        for ln in wrap(d,c,fm,900): d.text((W//2,yy),ln,font=fm,fill=(220,238,230),anchor='mm'); yy+=44
    else:
        p=Image.open(OUT+img+'.app.png').convert('RGB')
        ph=640; pw=round(p.width*ph/p.height)
        p=p.resize((pw,ph),Image.LANCZOS)
        x0,y0=110,40
        d.rounded_rectangle([x0-6,y0-6,x0+pw+6,y0+ph+6],radius=28,outline=(200,206,202),width=3,fill=(255,255,255))
        im.paste(p,(x0,y0))
        d.text((520,230),f'{i} / {len(scenes)-2}' if 0<i<len(scenes)-1 else '',font=fs,fill=MUT)
        d.text((520,270),t,font=fb,fill=INK)
        yy=340
        for ln in wrap(d,c,fm,680): d.text((520,yy),ln,font=fm,fill=MUT); yy+=44
    fn=D+f's{i:02d}.png'; im.save(fn); files.append(fn)
# concat with ffmpeg: 5 s each, crossfade skipped
lst=D+'list.txt'
with open(lst,'w') as f:
    for i,fn in enumerate(files):
        f.write(f"file '{fn}'\nduration {4 if i not in (0,len(files)-1) else 3}\n")
    f.write(f"file '{files[-1]}'\n")
subprocess.check_call(['/opt/homebrew/bin/ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',lst,'-vf','fps=30,format=yuv420p','-c:v','libx264','-crf','22','-movflags','+faststart',D+'hartafolio-handoff.mp4'])
print(os.path.getsize(D+'hartafolio-handoff.mp4'))
