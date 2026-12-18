# Pembahasan — Backtracking dan branch-and-bound

## 1. Mengukur `VisitedNodes`

Jalankan kedua mode pada instance identik berukuran 22 dengan urutan item, seed, dan aturan branching yang sama. Mode tanpa upper bound mengunjungi seluruh prefix keputusan yang tidak dihentikan oleh constraint lain (hingga sekitar $2^{23}-1$ node untuk pohon biner penuh); mode dengan bound hanya mengunjungi node yang tidak dapat dibuktikan inferior. Tidak ada angka penghematan tetap tanpa instance dan implementasi spesifik. Catat juga nilai optimum: bound fractional knapsack untuk item positif dan kapasitas tersisa adalah upper bound karena mengizinkan fraksi item terakhir, sehingga tidak pernah lebih kecil dari optimum integer subproblem. Prune saat bound `<= incumbent` jika hanya nilai optimum yang diperlukan. Worst-case tetap $O(2^n)$ waktu, ruang DFS $O(n)$.

## 2. Menghitung semua solusi Sudoku

Ubah solver agar mengembalikan jumlah solusi, bukan berhenti saat solusi pertama ditemukan. Untuk sel kosong, coba setiap digit legal, pasang digit, rekursi, tambahkan jumlah anak, lalu undo perubahan sebelum mencoba digit berikutnya. Jika papan sudah penuh dan valid, kembalikan 1; jika tidak ada kandidat, 0. Untuk sekadar memverifikasi keunikan, jumlah dapat dibatasi menjadi 2 karena hasil 2 berarti “dua atau lebih”. Backtracking tetap eksponensial pada worst-case; pruning constraint baris/kolom/box mengurangi pencarian. Pastikan state selalu dipulihkan bahkan ketika jumlah telah mencapai batas.

## 3. Kebenaran pruning

Pruning constraint aman bila kandidat parsial sudah mustahil diperluas menjadi solusi. Bound optimistis aman untuk optimasi bila ia membatasi nilai terbaik yang mungkin dicapai dari atas (maksimisasi); jika bound tidak mengungguli incumbent, seluruh subpohon dapat dibuang. Bound yang tidak admissible dapat menghilangkan optimum.
