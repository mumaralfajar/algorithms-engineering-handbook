# Pembahasan latihan · Modul 15

## 1. Batas jumlah node dari black-height

Definisikan `bh(x)` sebagai banyak node hitam pada jalur dari `x` sampai sentinel, menghitung `x` bila hitam dan tidak menghitung sentinel. Basis `nil` memiliki nol node internal. Untuk node hitam `x` dengan `bh(x)=b`, setiap anak memiliki black-height `b-1`; dengan hipotesis induksi, masing-masing subtree memiliki sedikitnya $2^{b-1}-1$ node, sehingga subtree `x` memiliki sedikitnya $1+2(2^{b-1}-1)=2^b-1$. Untuk node merah, anak memiliki black-height `b`, sehingga jumlah node juga setidaknya $1+2(2^b-1)\ge2^b-1$. Jadi root dengan black-height `b` memiliki $n\ge2^b-1$. Karena node merah tidak dapat bersebelahan, jalur terpanjang memiliki paling banyak dua kali node hitam: $h\le2b\le2\log_2(n+1)$.

## 2. `floorKey` dan `ceilingKey`

Untuk `floorKey`, telusuri dari root: ketika `node.key <= key`, simpan node sebagai kandidat dan ke kanan; jika lebih besar, ke kiri. `ceilingKey` simetris: ketika `node.key >= key`, simpan kandidat dan ke kiri; selain itu ke kanan. Kandidat terakhir adalah jawaban atau kosong. Keduanya mengikuti tinggi pohon, jadi $O(\log n)$ pada Red-Black Tree dan $O(1)$ ruang.
