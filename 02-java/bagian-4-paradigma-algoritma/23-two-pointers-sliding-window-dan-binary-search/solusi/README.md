# Pembahasan latihan · Modul 23

## 1. Counterexample bilangan negatif

Untuk mencari subarray terpanjang dengan jumlah $\le 0$, ambil `[5, -10, 5]`. Sliding window untuk elemen nonnegatif akan membuang `5` pertama ketika prefix `[5]` melampaui target, sehingga tidak pernah mempertimbangkan window penuh; tetapi jumlah seluruh array adalah $0$ dan panjang optimalnya 3. Nilai negatif membuat penambahan elemen berikutnya dapat menurunkan jumlah, sehingga keputusan mengecilkan window tidak monoton.

## 2. Meminimalkan jumlah maksimum dari $K$ blok

Untuk array nonnegatif, cari nilai `limit` pada rentang `[max(a), sum(a)]`. Predikat `feasible(limit)` scan kiri-ke-kanan dan mulai blok baru bila penambahan elemen melampaui limit; feasible jika jumlah blok $\le K$. Predikat monoton: bila limit feasible, setiap limit lebih besar juga feasible. Binary search pada batas tersebut dan kembalikan limit terkecil yang feasible. Satu pemeriksaan $O(n)$, sehingga total $O(n\log(sum(a)-max(a)+1))$; gunakan `long` agar jumlah tidak overflow. Untuk bilangan negatif, greedy scan ini tidak sah.
