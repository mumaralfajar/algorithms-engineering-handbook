# Pembahasan latihan · Modul 09

## 1. Tinggi 4-ary heap

Dengan tinggi dihitung sebagai jumlah edge dari root ke daun terdalam, jumlah node pada tingkat 0 sampai $h$ paling banyak
$1+4+\cdots+4^h=(4^{h+1}-1)/3$.
Untuk $n=1.000.000$, $4^{10}=1.048.576$ sehingga $h=\lceil\log_4(3n+1)\rceil-1=10$. Jadi maksimum 10 edge (11 level).

## 2. `replaceRoot`

Tolak heap kosong; simpan root lama, tulis item baru di indeks 0, panggil `siftDown(0)`, lalu kembalikan root lama jika API membutuhkannya. Setelah sift-down, root tidak lebih besar daripada anak-anaknya; properti subheap lain tetap karena hanya satu jalur root-ke-daun yang berubah. Waktu $O(d\log_d n)$ pada d-ary heap (tiap level memeriksa hingga $d$ anak), ruang tambahan $O(1)$.

## 3. Verifikasi

Uji heap satu elemen, penggantian dengan nilai lebih kecil/besar, dan bandingkan urutan ekstraksi dengan `PriorityQueue`.
