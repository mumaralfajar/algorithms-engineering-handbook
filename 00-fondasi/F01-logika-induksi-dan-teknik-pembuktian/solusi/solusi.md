# Solusi latihan F01

## 1. Jumlah kuadrat

Basis $n=1$: kedua ruas bernilai $1$. Andaikan untuk suatu $k\ge1$ berlaku
$\sum_{i=1}^{k}i^2=k(k+1)(2k+1)/6$. Maka

$$
\sum_{i=1}^{k+1}i^2
=\frac{k(k+1)(2k+1)}6+(k+1)^2
=\frac{(k+1)(k+2)(2k+3)}6.
$$

Itu tepat rumus untuk $k+1$, sehingga klaim berlaku untuk semua $n\ge1$.
Pembuktiannya memerlukan $n$ langkah dan setiap langkah aljabar konstan:
kerja total untuk menuliskan seluruh rantai induksi sampai $n$ adalah
$O(n)$; rumus hasilnya sendiri dapat dievaluasi dalam $O(1)$ operasi aritmetika.

## 2. Faktorisasi prima dengan strong induction

Untuk $n=2$, bilangan itu sendiri prima. Ambil $n>2$ dan andaikan setiap
bilangan bulat antara 2 dan $n-1$ dapat difaktorkan menjadi bilangan prima.
Jika $n$ prima, faktornya sudah satu bilangan prima. Jika komposit, terdapat
$a,b$ dengan $2\le a,b<n$ dan $n=ab$. Berdasarkan hipotesis, $a$ maupun $b$
merupakan hasil kali prima; menggabungkan kedua daftar faktor memberikan
faktorisasi prima bagi $n$. Faktor selalu lebih kecil daripada $n$, sehingga
argumen berakhir. Bukti ini menunjukkan eksistensi, bukan keunikan.
Jumlah pembagian untuk menguji faktor dengan trial division hingga $\sqrt n$
adalah $O(\sqrt n)$; bukti induksinya sendiri memakai satu pemecahan komposit.

## 3. Tinggi pohon biner

Gunakan tinggi dalam jumlah edge. Pohon dengan tinggi $h$ memiliki paling
banyak $1+2+\cdots+2^h=2^{h+1}-1$ node. Jadi jika pohon memiliki $n$ node,
$n\le2^{h+1}-1$, yang mengakibatkan $h\ge\lceil\log_2(n+1)\rceil-1
=\lfloor\log_2 n\rfloor$. Batas itu tercapai oleh pohon yang terisi per level
dari atas: untuk $2^h\le n<2^{h+1}$, pohon tersebut mempunyai tinggi $h$.
Menghitung batas atas ini memerlukan penjumlahan geometri $O(h)$; setelah
rumusnya tersedia, evaluasi batas membutuhkan $O(1)$ operasi aritmetika.
