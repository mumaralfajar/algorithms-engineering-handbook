# Solusi Modul 25

## Pembahasan latihan

1. Jaraknya 0,1,1,2. Saat 1 menemukan 3, 3 langsung ditandai dan di-enqueue. Edge dari 2 tidak menambahkan 3 lagi. FIFO menjamin penemuan pertama menggunakan lintasan minimum.
2. Tiga edge menjadi enam target terarah; `offset.Length=6`, `target.Length=6`. Matriks memerlukan 25 sel, sementara CSR memakai Θ(V+E) ruang.
