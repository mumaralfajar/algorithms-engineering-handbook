# Solusi latihan — Modul 25

[← Kembali ke modul](../README.md)

### Latihan 1 — CSR dan jarak BFS
Urutkan input menurut simpul asal: daftar tetangga `[1,2]`, `[3]`, `[3]`, `[]`. Derajat keluar `[2,1,1,0]` memberi prefix-sum `offsets=[0,2,3,4,4]`; concatenation tetangga menghasilkan `targets=[1,2,3,3]`. BFS dari 0 memberi `dist=[0,1,1,2]`.

### Latihan 2 — Queue BFS
Queue menyimpan indeks `head` dan `tail`; dequeue mengubah `head++` tanpa memindahkan elemen. Simpul baru dimasukkan hanya ketika jaraknya masih `-1`, dan status jarak ditetapkan sebelum enqueue. Karena itu tiap simpul masuk paling banyak sekali, sehingga kapasitas `V` cukup dan total kerja queue $O(V)$.

### Latihan 3 — Self-loop
Edge `2→2` adalah back-edge karena 2 sedang berwarna gray saat edge diperiksa; interval DFS simpul memuat dirinya sendiri. Edge ini membentuk siklus panjang satu dan membuat `hasCycle` benar.
