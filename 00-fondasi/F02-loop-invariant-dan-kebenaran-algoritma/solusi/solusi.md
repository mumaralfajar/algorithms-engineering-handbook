# Solusi latihan F02

## 1. Selection Sort

Setelah iterasi ke-$i$, prefix $A[0..i)$ berisi tepat $i$ elemen terkecil
dari array awal dalam urutan naik; suffix memuat elemen yang belum dipilih.
**Initialization:** prefix kosong memenuhi klaim. **Maintenance:** cari indeks
minimum pada suffix $A[i..n)$ dan tukar dengan $A[i]$. Elemen yang dipilih
tidak lebih besar dari elemen suffix lain, sehingga prefix tetap terurut dan
menjadi $i+1$ elemen terkecil. **Termination:** setelah $n$ iterasi, seluruh
array terurut dan merupakan permutasi input. Mencari minimum untuk tiap suffix
memerlukan $\sum_{i=0}^{n-1}(n-i-1)=n(n-1)/2=\Theta(n^2)$ perbandingan;
ruang tambahan $O(1)$.

## 2. `lower_bound`

Inisialisasi `lo=0`, `hi=n`, dan selama `lo < hi`, tetapkan
`mid = lo + floor((hi-lo)/2)`. Jika `A[mid] < x`, set `lo=mid+1`;
selain itu set `hi=mid`. Invariant: setiap indeks di bawah `lo` bernilai
kurang dari $x$, dan setiap indeks mulai `hi` bernilai setidaknya $x$.
Kedua pembaruan mempertahankannya karena array terurut. Varian bilangan bulat
positif `hi-lo` berkurang ketat tiap iterasi, jadi berhenti. Saat `lo=hi`,
invariant membuktikan indeks itu adalah posisi pertama dengan `A[i] >= x`,
atau $n$ jika tidak ada. Waktu $O(\log n)$, ruang $O(1)$.

## 3. Membalik array

Invariant pada awal tiap iterasi: segmen di luar $[left,right]$ sudah sama
dengan array input dalam urutan terbalik. Basis: segmen itu kosong. Maintenance:
tukar kedua ujung; keduanya kini berada di posisi terbalik yang benar lalu
gerakkan `left` ke kanan dan `right` ke kiri. Termination: ketika
`left >= right`, bagian tengah yang tersisa berukuran nol atau satu dan
simetris terhadap dirinya sendiri, maka seluruh array adalah reverse input.
Varian `right-left` turun dua; waktu $\Theta(n)$ dan ruang tambahan $O(1)$.
