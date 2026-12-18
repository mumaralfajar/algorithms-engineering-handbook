# Pembahasan latihan — Modul 23

## 1. Kapasitas pengiriman

Untuk kapasitas `C=5`, pembagian urutan paket adalah hari 1 `[3,2]` (muatan 5), hari 2 `[2]`, hari 3 `[4,1]` (muatan 5), jadi feasible. Kapasitas 4 tidak feasible dalam 3 hari: pemisahan greedy menghasilkan `[3]`, `[2,2]`, `[4]`, lalu paket `1` memerlukan hari keempat. Maka kapasitas minimum adalah 5.

`isFeasible(C)` menambahkan paket berurutan ke hari saat ini selama total tidak melebihi `C`, jika tidak mulai hari baru; hasil true bila jumlah hari `<=3`. Jika `C` membesar, pembagian yang feasible untuk kapasitas sebelumnya tetap dapat dilakukan, sehingga predikat monoton nondecreasing. Binary search pada rentang `[max(weight), sum(weight)]` memanggil tes $O(n)$ setiap langkah, total $O(n\log\sum w)$.

## 2. Bilangan negatif dan sliding window

Pada `[2,-1,2]`, jumlah prefix jendela berubah dari 2 menjadi 1 ketika elemen `-1` ditambahkan, jadi perluasan jendela tidak selalu menaikkan jumlah. Sebaliknya, menghapus elemen negatif dapat menaikkan jumlah. Karena itu validitas tidak monoton terhadap gerak pointer dan aturan greedy sliding window tidak memiliki invariant yang sama seperti untuk elemen nonnegatif. Untuk batas jumlah paling banyak `K` dengan nilai bertanda, gunakan prefix sum: untuk setiap prefix `P[j]`, cari prefix sebelumnya terkecil-indeks `i` dengan `P[i] >= P[j]-K`. Coordinate-compressed segment tree/Fenwick berisi indeks minimum per nilai prefix dapat menjawab suffix minimum ini dalam $O(\log n)$; keseluruhan $O(n\log n)$ waktu dan $O(n)$ ruang. Untuk jumlah tepat, hash map prefix sum memberi solusi $O(n)$.
