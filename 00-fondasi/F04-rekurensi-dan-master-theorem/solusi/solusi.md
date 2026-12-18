# Solusi latihan F04

## 1. Master Theorem

1. $9T(n/3)+n$: $n^{\log_3 9}=n^2$, dan $f(n)=n$ lebih kecil secara
polinomial; kasus 1 memberi $\Theta(n^2)$.
2. $2T(n/2)+n\log n$: eksponen kritis $n^{\log_2 2}=n$ dan
$f(n)=n\log n$; perluasan kasus 2 memberi $\Theta(n\log^2n)$.
3. $3T(n/4)+n\log n$: eksponen kritis $n^{\log_4 3}$ dengan
$\log_4 3<1$, sehingga $f(n)$ lebih besar polinomial. Syarat regularitas
berlaku karena $3f(n/4)/f(n)$ mendekati $3/4<1$; kasus 3 memberi
$\Theta(n\log n)$. Tiap penetapan kelas memakai $O(1)$ parameter dan
perbandingan eksponen.

## 2. Partisi 1:2

Di setiap level recursion tree, ukuran submasalah menjumlah menjadi $n$,
sehingga biaya kerja level adalah $\Theta(n)$. Jalur terpanjang menyusut
paling lambat dengan faktor $2/3$, jadi kedalaman terbesarnya
$\Theta(\log n)$; seluruh pohon memiliki $\Theta(\log n)$ level yang belum
menjadi daun tunggal. Totalnya $\Theta(n\log n)$. Pembuktian substitusi
menggunakan bentuk $T(n)\le c n\log n$: suku rekursif utama berjumlah
$c n\log n-c nH(1/3,2/3)$, dengan
$H(p,q)=-p\log p-q\log q>0$; pilih $c$ cukup besar agar penghematan
$c nH$ menutup biaya linear. Argumen bawah yang sama dengan konstanta kecil
memberi batas $\Omega(n\log n)$. Jadi batas ketatnya $\Theta(n\log n)$;
setiap level memiliki $O(n)$ kerja dan ada $O(\log n)$ level.

## 3. Akar kuadrat

Definisikan $m=\log_2 n$ dan $S(m)=T(2^m)$. Karena
$\log_2\sqrt n=m/2$, didapat $S(m)=S(m/2)+1$. Rekurensi ini memiliki
$\Theta(\log m)$ tingkat hingga argumen konstan; maka
$T(n)=\Theta(\log\log n)$. Satu pekerjaan per tingkat dan
$\Theta(\log\log n)$ tingkat menghasilkan waktu tersebut.
