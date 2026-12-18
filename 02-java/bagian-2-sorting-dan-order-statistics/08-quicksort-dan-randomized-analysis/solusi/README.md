# Pembahasan latihan · Modul 08

## 1. Perbandingan write Dual-Pivot dan satu pivot

Tidak ada rasio tunggal yang dapat dihitung tanpa distribusi input, implementasi partisi, dan definisi “write” (assignment elemen, swap, atau semua store). Untuk menjawab secara empiris, jalankan kedua sorter pada salinan array identik dari seed yang sama, instrumentasikan jumlah assignment/swap, ulangi banyak seed dan ukuran, lalu laporkan median serta variasi. Keakuratan hasil harus diuji dengan oracle sort; hasil benchmark tidak membuktikan keunggulan universal. Keduanya tetap memiliki worst-case kuadratik jika pivot tidak melindungi dari partisi buruk.

## 2. Sampling lima pivot

Ambil lima elemen pada posisi yang tersebar secara seragam di rentang partisi, urutkan kelimanya, lalu pakai dua order statistics tengah sebagai pivot `p1 < p2`; pertahankan aturan partisi untuk tiga wilayah `< p1`, `[p1,p2]`, dan `> p2`. Sampling membantu menghindari pivot ekstrem pada data terurut, tetapi tidak menghapus worst-case. Ukur kedalaman rekursi maksimum serta komparasi untuk array acak, terurut, terbalik, dan banyak duplikat. Sort tetap $O(n\log n)$ rata-rata/harapan dengan sampling acak, namun jaminan worst-case perlu introspective fallback.

## 3. Verifikasi

Gunakan salinan input identik, seed eksplisit, dan warm-up JVM yang sama; jangan membandingkan satu run saja.
