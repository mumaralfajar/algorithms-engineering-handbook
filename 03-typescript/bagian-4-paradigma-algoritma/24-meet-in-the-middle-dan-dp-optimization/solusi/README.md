# Pembahasan latihan — Modul 24

## 1. Subset sum dengan Meet-in-the-Middle

Bagi menjadi kiri `{3,7}` dengan jumlah subset `{0,3,7,10}` dan kanan `{11,14}` dengan jumlah `{0,11,14,25}`. Urutkan daftar kanan. Untuk setiap nilai kiri `x`, cari `18-x`; `x=7` menghasilkan target kanan 11, sehingga subset `{7,11}` tepat berjumlah 18. Algoritma memeriksa empat jumlah per sisi, bukan seluruh 16 subset sekaligus; pada input umum n elemen, enumerasi dan pencarian/penyortiran memerlukan sekitar $O(2^{n/2}\log 2^{n/2}) = O(n2^{n/2})$ waktu dan $O(2^{n/2})$ ruang.

## 2. Divide-and-Conquer DP

Dengan log basis 2, untuk `n=1024`, kerja satu lapisan DP standar sebanding `n² = 1.048.576`, sedangkan D&C sebanding `n log₂n = 10.240`; rasio orde besarnya sekitar 102. Keduanya dikalikan jumlah layer `k`; perbandingan ini mengabaikan konstanta dan biaya evaluasi fungsi cost.

Optimasi hanya sah bila indeks split optimal monoton: `opt(j) <= opt(j+1)` untuk state j berurutan (biasanya dibuktikan dari Quadrangle Inequality/Monge property). Saat memproses `mid`, pencarian split `[optL,optR]` menghasilkan `bestSplit`; rekursi kiri dibatasi `[optL,bestSplit]`, kanan `[bestSplit,optR]`. Jika bukti asumsi cost tidak tersedia, optimasi ini tidak boleh diasumsikan benar.
