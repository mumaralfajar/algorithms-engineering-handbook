# Pembahasan latihan · Modul 11

## 1. Ekspektasi Quickselect

Anggap pivot acak jatuh pada rentang kuartil tengah dengan probabilitas setidaknya $1/2$. Pada kejadian ini subproblem terbesar berukuran paling banyak $3n/4$. Jika partisi memerlukan paling banyak $cn$ kerja, ekspektasi memenuhi batas kasar
$T(n)\le cn+\frac12T(3n/4)+\frac12T(n)$,
karena pada kejadian buruk sisa tidak melebihi ukuran $n$. Pindahkan $\frac12T(n)$ ke kiri: $T(n)\le 2cn+T(3n/4)$; penjumlahan geometri memberi $T(n)=O(n)$. Kasus ukuran kecil menjadi basis induksi.

## 2. `quickSelect(T[], k, Comparator<T>)`

Validasi $0\le k<n$ (indeks 0-based), pilih pivot, dan lakukan partition 3-arah: elemen `< pivot`, `== pivot`, dan `> pivot`. Jika `k` di wilayah kiri/kanan, ulangi hanya pada wilayah itu; jika di wilayah sama, kembalikan elemen. 3-way partition juga mencegah degradasi pada banyak duplikat. Waktu harapan $O(n)$ dengan pivot acak, worst-case $O(n^2)$, dan ruang iteratif $O(1)$.

## 3. Verifikasi

Bandingkan dengan mengurutkan salinan array lalu membaca indeks `k`; uji duplikat, comparator terbalik, dan batas indeks.
