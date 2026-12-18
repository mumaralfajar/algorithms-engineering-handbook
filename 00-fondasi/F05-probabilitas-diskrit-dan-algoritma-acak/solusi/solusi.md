# Solusi latihan F05

## 1. Inversi permutasi acak

Untuk setiap pasangan posisi $i<j$, indikator $X_{ij}$ bernilai satu bila
pasangan tersebut terbalik. Urutan relatif dua elemen berbeda sama mungkinnya
dua arah, jadi $E[X_{ij}]=1/2$. Jumlah inversi ialah
$X=\sum_{i<j}X_{ij}$; linearitas ekspektasi memberi
$E[X]=\sum_{i<j}1/2=\binom n2/2=n(n-1)/4$. Tidak dibutuhkan independensi
antarindikator. Menghitung semua pasangan eksplisit memerlukan
$\Theta(n^2)$ waktu; rumus ekspektasinya memakai $O(1)$ aritmetika.

## 2. Batas Markov dan Chernoff

Jumlah kepala $X$ mempunyai $E[X]=50$. Markov memberi
$\Pr(X\ge75)\le50/75=2/3$; karena peristiwa $X>75$ adalah subsetnya,
batas itu juga berlaku untuk pertanyaan. Untuk Chernoff, ambil $\mu=50$ dan
$\delta=0.5$:

$$
\Pr(X\ge75)\le
\left(\frac{e^{0.5}}{1.5^{1.5}}\right)^{50}
\approx 0.0046.
$$

Peristiwa $X>75$ tidak lebih besar. Chernoff jauh lebih tajam karena koin
independen, syarat penting untuk batas tersebut. Evaluasi kedua batas
memerlukan $O(1)$ operasi aritmetika.

## 3. Klasifikasi Quicksort acak

Untuk setiap input, Quicksort mengembalikan pengurutan yang benar; pivot acak
hanya mengubah waktu. Karena kebenaran deterministik tetapi runtime
ekspektasian, ia adalah Las Vegas. Monte Carlo membatasi runtime tetapi
mengizinkan probabilitas jawaban salah. Expected comparisons adalah
$O(n\log n)$ (dan batas terburuk tetap $O(n^2)$); ruang stack bergantung
pada urutan pivot, dengan ekspektasi $O(\log n)$ dan worst case $O(n)$.
