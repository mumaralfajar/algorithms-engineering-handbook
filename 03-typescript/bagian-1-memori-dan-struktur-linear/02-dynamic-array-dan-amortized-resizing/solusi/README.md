# Pembahasan latihan — Modul 02

## 1. Accounting Method

Anggap tiap `push` membayar 3 kredit: satu membayar penulisan elemen itu sendiri dan dua disimpan pada elemen yang baru ditambahkan. Saat kapasitas `c` penuh dan array tumbuh menjadi `2c`, ada `c` elemen lama yang perlu disalin. Masing-masing dari `c` push sejak kapasitas `c` tersedia telah menyimpan dua kredit, sehingga tersedia `2c` kredit untuk membayar `c` penyalinan; saldo tetap non-negatif dan sisa kredit boleh tetap tersimpan. Pembayaran push biasa sudah ditutup oleh satu kredit pertama.

Karena setiap push menyisihkan biaya konstan dan saldo tidak negatif, total biaya untuk $n$ push adalah $O(n)$, yaitu $O(1)$ amortisasi per push. Detail awal untuk kapasitas kecil ditutup dengan konstanta awal.

## 2. Append berurutan dan elements kind

`push` menambahkan elemen di ujung yang tersedia sehingga array dapat tetap packed dan runtime mengetahui pola penambahan yang konsisten. `new Array(n)` pada V8 umumnya memulai sebagai array ber-slot kosong/holey; mengisi indeks secara acak mempertahankan hole dan pola akses tidak berurutan dapat menghambat optimasi. Ini bukan jaminan bahwa `push` selalu lebih cepat: ukuran, distribusi tipe, versi V8, dan pola pemakaian perlu diukur.

**Biaya:** mengisi seluruh array tetap $\Theta(n)$; perbedaannya adalah layout dan konstanta runtime, bukan kompleksitas asimtotik.
