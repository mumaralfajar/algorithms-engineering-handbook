# Solusi latihan — Modul 33

[← Kembali ke modul](../README.md)

### Latihan 1 — Orientasi
Determinan pertama `2·1−0=2`, jadi belok kiri. Yang kedua `2·0−0=0`, jadi kolinear.

### Latihan 2 — Hull
Untuk `(0,0),(2,0),(2,2),(0,2),(1,1)`, hull adalah empat titik persegi panjang dalam urutan siklik; titik `(1,1)` berada di interior dan dikeluarkan.

### Latihan 3 — Kolinearitas
Titik tengah segmen di antara dua endpoint bukan vertex ekstrem; menghapusnya tidak mengubah convex hull sebagai himpunan. Jika aplikasi harus mengeluarkan semua titik yang terletak di perimeter (misalnya pemetaan), simpan titik kolinear secara terpisah atau gunakan kebijakan pop yang tidak membuang kolinear boundary.
