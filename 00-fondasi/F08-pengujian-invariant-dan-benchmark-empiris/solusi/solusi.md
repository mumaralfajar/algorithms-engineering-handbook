# Solusi latihan F08

## 1. Invariant struktur

**Min-Heap:** ukuran array sama dengan jumlah item; untuk setiap indeks
$i>0$, `A[parent(i)] <= A[i]` dengan `parent(i)=floor((i-1)/2)`; setiap
item aktif berada di rentang kapasitas dan tak ada slot aktif yang hilang.
Properti ini menjamin root adalah minimum. **Circular Ring Buffer:** kapasitas
positif; `0 <= count <= capacity`; `head` selalu indeks valid; tail sama
dengan `(head+count) mod capacity`; elemen logis ke-$j$ tersimpan pada
`(head+j) mod capacity` untuk $0\le j<count$. Pengecekan seluruh array heap
memerlukan $O(n)$, sedangkan invariants ring buffer dapat diuji $O(1)$
dengan metadata; pemeriksaan isi lengkap $O(n)$.

## 2. Ukuran kecil dan rasio

Pada $n=10$ dan $20$, setup, timer resolution, alokasi, JIT, dan noise dapat
mendominasi kerja algoritma; rasio bukan estimasi stabil dari limit
$T(2n)/T(n)$. Selain itu, rasio empiris terbatas tidak membuktikan Big-O.
Gunakan rentang ukuran jauh lebih besar, warm-up, beberapa pengulangan,
median/hasil mentah, dan input yang representatif. Satu pompa pengukuran
memiliki biaya $O(1)$, tetapi inferensi membutuhkan pengulangan terkontrol.

## 3. Differential test KMP

Gunakan PRNG seed tetap untuk membuat 1.000 teks dan pola, termasuk alfabet
kecil agar banyak overlap, pola berulang, pola kosong, pola lebih panjang
dari teks, serta match pada posisi nol/akhir/tidak ada. Untuk setiap kasus,
assert hasil KMP sama dengan `text.indexOf(pattern)`; pada mismatch tampilkan
seed, teks, pola, dan indeks supaya dapat direproduksi. Uji batas deterministik
ditambahkan terpisah dari kasus acak. KMP memiliki waktu $O(n+m)$ dan ruang
$O(m)$ untuk tabel prefix; 1.000 kasus dengan panjang total input $L$
memerlukan $O(L)$ kerja oracle dan kandidat.
