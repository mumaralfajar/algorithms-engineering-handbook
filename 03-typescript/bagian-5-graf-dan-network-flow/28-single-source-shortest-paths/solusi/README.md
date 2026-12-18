# Solusi latihan — Modul 28

[← Kembali ke modul](../README.md)

### Latihan 1 — Dijkstra
Dari s, label awal a=4 dan b=1. Keluarkan b, perbarui a=3 dan t=8; keluarkan a, perbarui t=4. Jarak akhir `(s,a,b,t)=(0,3,1,4)`.

### Latihan 2 — Edge negatif
Dengan cycle `a→b=-3, b→a=2`, totalnya -1; lintasan dapat terus mengulang siklus dan jarak tidak memiliki minimum hingga. Dijkstra tidak mendukung edge negatif. Bellman–Ford mendeteksi siklus negatif yang dapat dicapai; bila tidak ada, menghitung jarak terpendek.

### Latihan 3 — Batas putaran
Path sederhana tidak mengunjungi simpul berulang, jadi menggunakan paling banyak V simpul dan V−1 sisi. Induksi Bellman–Ford menyatakan setiap putaran menambahkan satu sisi maksimum pada path yang sudah dapat direpresentasikan; karenanya V−1 putaran mencakup semua path sederhana.
