# Solusi Modul 31

## Pembahasan latihan

1. Match mulai di indeks 0 dan 2. Setelah match, fallback ke `π[m−1]=1`, mempertahankan suffix `a` agar overlap kedua ditemukan.
2. String berbeda dapat memiliki hash sama. Verifikasi exact mencegah false positive; bila banyak collision, worst-case dapat memburuk menjadi O(nm).
