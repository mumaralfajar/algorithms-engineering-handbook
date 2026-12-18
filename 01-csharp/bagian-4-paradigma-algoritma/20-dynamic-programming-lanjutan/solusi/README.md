# Pembahasan — Dynamic programming lanjutan

## 1. Held–Karp pada $n=15$

Enumerasi seluruh urutan menguji $15! = 1.307.674.368.000$ permutasi. Held–Karp menggunakan sekitar $n2^n=491.520$ state `(subset, endpoint)` dan transisi paling banyak sekitar $n^2 2^n=7.372.800$; jadi jumlah operasi transisinya sekitar 177 ribu kali lebih kecil daripada jumlah permutasi, bukan termasuk konstanta implementasi. Ruang tabel $O(n2^n)$, dibanding enumerasi yang dapat berjalan dengan ruang kerja $O(n)$ bila permutasi diproses satu per satu. Untuk $n=15$, pendekatan DP jauh lebih layak.

## 2. Rekonstruksi Matrix Chain

Saat menghitung `dp[i,j]`, simpan `split[i,j] = k` yang meminimalkan
`dp[i,k] + dp[k+1,j] + dims[i-1] * dims[k] * dims[j]`.
Rekonstruksi rekursif: `Build(i,k) + Build(k+1,j)` dengan kurung, dan basis `i==j` menghasilkan `Ai`. Jika tie, pilih split konsisten (misalnya indeks terkecil). Pengisian tabel $O(n^3)$ waktu dan $O(n^2)$ ruang; membangun string menghasilkan tambahan kerja sebanding panjang output $O(n)$.

## 3. Validasi

Hitung biaya hasil tanda kurung secara independen dan pastikan sama dengan DP; untuk rantai kecil enumerasi semua parenthesization dapat menjadi oracle.
