# Solusi latihan — Modul 36

## Versi persisten

Versi awal `[2,1,4,3]` berjumlah 10. Versi 1 mengubah indeks 1 sehingga `[2,7,4,3]`, jumlah 16. Versi 2 bercabang dari versi awal dan mengubah indeks 3: `[2,1,4,9]`, jumlah 16. Jika update kedua berbasis versi 1, hasilnya `[2,7,4,9]` dengan jumlah 22; itu bukan versi yang diminta.

Untuk 4 daun, tinggi pohon biner penuh adalah 2 edge. Update menyalin root, node internal pada jalur, dan daun: 3 node baru. Dua update dari versi akar memberi paling banyak 6 node baru, sementara tujuh node awal dibangun sekali. Subtree di luar jalur dibagikan dan tetap immutable sehingga query versi lama konsisten.
