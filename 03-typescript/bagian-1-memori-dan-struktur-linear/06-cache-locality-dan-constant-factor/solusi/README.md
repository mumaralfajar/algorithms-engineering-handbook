# Pembahasan latihan — Modul 06

## 1. Ukuran blok transpose

Dua blok memuat `2 × B²` nilai `Float64`, masing-masing 8 byte. Syarat cache:

`2 × B² × 8 <= 32 × 1024`, sehingga `B² <= 2048` dan `B <= √2048 ≈ 45,25`.

Ukuran integer terbesar menurut model ini adalah `B = 45`. Ini batas kapasitas teoritis; cache juga dipakai data lain, dan associativity/alignment dapat membuat blok praktis lebih kecil, misalnya 32.

## 2. Prefix sum in-place

Ketika `input` dan `out` berbagi buffer yang sama, tulis prefix secara kiri-ke-kanan: setelah membaca `input[i]`, simpan jumlah berjalan ke `out[i]`. Penulisan indeks `i` tidak mengubah elemen input di indeks lebih besar, sehingga nilai yang belum dibaca tetap utuh. Inisialisasi `sum = 0`, lalu untuk setiap `i`: `sum += input[i]; out[i] = sum`. Pastikan baca dilakukan sebelum tulis, dan alias sebagian yang offset berbeda perlu ditolak atau ditangani dengan salinan.

Waktu $\Theta(n)$ dan ruang tambahan $O(1)$; jika input/out tidak alias tetapi output harus dibuat, ruang output $\Theta(n)$.
