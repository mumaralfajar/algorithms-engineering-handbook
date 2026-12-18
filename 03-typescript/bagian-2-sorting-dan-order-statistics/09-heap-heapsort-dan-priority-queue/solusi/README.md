# Pembahasan latihan — Modul 09

## 1. Arity d-ary heap

Untuk `m` operasi `decreaseKey` dan `n` operasi `pop`, pendekatan biayanya adalah

`T(d) ≈ (m + n d) log_d n = (m + n d) ln(n) / ln(d)`.

Dengan `m = Θ(n²)`, bagian yang perlu diminimalkan sebanding dengan `(n + d) / ln(d)`. Turunannya nol saat `d(ln d - 1) ≈ n`, sehingga pilihan kontinu optimal berorde `n / ln n` (sering dibulatkan sebagai arity berorde `n` pada analisis kasar). Untuk heap nyata, `d` dibatasi integer dan cache/biaya comparator berpengaruh; benchmark beberapa nilai sekitar optimum lebih berguna daripada menganggap satu angka universal.

## 2. `remove(id)`

Temukan indeks `i` lewat map `id -> index`; tukar elemen `i` dengan elemen terakhir, pop, dan hapus `id` dari map. Perbarui map untuk elemen yang dipindah. Jika indeks baru berprioritas lebih kecil daripada parent, panggil `siftUp`; selain itu panggil `siftDown`. Hanya satu arah dibutuhkan karena setelah pertukaran dengan elemen terakhir, pelanggaran dapat terjadi terhadap parent atau anak, bukan keduanya secara bersamaan setelah pemeriksaan arah.

Pencarian indeks dan paling banyak satu sift berbiaya $O(\log n)$; tambahan ruang map $O(n)$ sudah menjadi bagian struktur indexed heap.
