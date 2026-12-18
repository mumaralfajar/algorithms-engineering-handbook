# Solusi latihan P05

## 1. Rasio doubling

Rasio pertama adalah $4.1/2=2.05$; rasio kedua
$8.3/4.1\approx2.024$. Keduanya dekat 2, konsisten dengan pertumbuhan linear
pada rentang yang diuji. Tiga median saja tidak membuktikan kompleksitas:
catat sampel mentah, tambah ukuran, pastikan operasi dan distribusi input
sama, serta cek tidak ada perubahan cache/GC/JIT yang mendominasi. Rasio
dihitung dalam $O(1)$ waktu.

## 2. Metadata yang wajib

Laporkan operasi persis, distribusi dan ukuran input, versi compiler/runtime
dan OS, CPU/memori, mode build, warm-up, jumlah fork/proses dan pengulangan,
statistik (termasuk median) serta sampel mentah, biaya alokasi/GC bila relevan,
checksum untuk mencegah eliminasi kerja, dan konfigurasi timer/framework.
Tanpa kondisi setara, selisih waktu tidak dapat diatribusikan pada bahasa.
Mengumpulkan $r$ sampel untuk input total panjang $n$ memerlukan
$\Theta(rn)$ kerja bila tiap sampel menjalankan operasi linear.
