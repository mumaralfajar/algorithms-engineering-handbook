# Pembahasan — Heap dan priority queue

## 1. Kompleksitas d-ary heap

Tinggi heap berisi $n$ item adalah $\Theta(\log_d n)$. `Push` dan `DecreaseKey` naik satu jalur, sehingga masing-masing $O(\log_d n)$. `PopMin` turun setinggi itu tetapi pada tiap level harus mencari minimum di antara sampai $d$ anak, jadi $O(d\log_d n)$. Jika terdapat $D$ operasi decrease-key dan $P$ pop, pendekatan kasar totalnya $D\log_d n+Pd\log_d n$. Minimum kontinu terhadap $d$ berada sekitar $d\approx D/P$ (abaikan perubahan logaritma dan batas implementasi). Untuk Dijkstra padat $D/P$ dapat seorde $V$; itu memberi alasan memilih branching lebih besar daripada 2, bukan aturan bahwa heap berderajat $V$ selalu tercepat. Ukur biaya cache dan aritas yang realistis.

## 2. `EnqueueDequeue`

Operasi harus mengembalikan minimum lama dan memastikan minimum dari item lama tersisa bersama `item` baru. Jika heap kosong, hasil dan perilaku perlu mengikuti kontrak API yang dipilih. Jika `item` lebih kecil atau sama dengan root, keluarkan `item` langsung tanpa mengubah heap. Jika lebih besar, simpan root lama sebagai hasil, ganti root dengan `item`, lalu satu `SiftDown(0)`. Dengan heap nonkosong, waktu $O(d\log_d n)$, sama orde `PopMin`; dibanding push lalu pop, tidak ada sift-up tambahan.

## 3. Uji

Bandingkan setiap hasil dengan priority queue referensi setelah rangkaian enqueue/dequeue acak; validasi invariant parent <= semua anak setelah setiap operasi.
