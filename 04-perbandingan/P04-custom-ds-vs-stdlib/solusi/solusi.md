# Solusi latihan P04

## 1. Dijkstra: indexed heap atau lazy deletion

Indexed heap menyimpan satu posisi untuk tiap vertex, sehingga `decreaseKey`
dan `extractMin` masing-masing $O(\log V)$; total waktu
$O((V+E)\log V)$ dan ruang heap $O(V)$. Priority queue standar tanpa
`decreaseKey` dapat memasukkan pasangan jarak baru setiap relaksasi, lalu
mengabaikan entri usang saat dikeluarkan. Ini lebih sederhana tetapi dapat
menyimpan $O(E)$ entri dan bekerja sekitar $O(E\log E)$ (sering ditulis
$O(E\log V)$ untuk graf sederhana). Gunakan standar sebagai baseline;
indexed heap tepat bila batas memori/operasi update memang penting dan diuji.

## 2. Invariant dan oracle

Untuk setiap indeks $i>0$, `heap[parent(i)] <= heap[i]`, dengan
`parent(i)=floor((i-1)/2)`; root adalah minimum dan jumlah item sama dengan
panjang array aktif. Uji operasi acak dengan seed tetap dan bandingkan
minimum yang dikeluarkan terhadap priority queue standar atau model multiset.
Setelah setiap operasi, validasi invariant. Jika validasi semua node dilakukan
setiap langkah, biaya test $O(n)$ per validasi; operasi heap sendiri
$O(\log n)$ dan ruang heap $O(n)$.
