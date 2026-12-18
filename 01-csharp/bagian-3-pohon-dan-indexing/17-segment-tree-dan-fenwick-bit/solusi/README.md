# Pembahasan — Segment Tree dan Fenwick Tree

## 1. Node partial-overlap

Pada satu level, node yang beririsan sebagian dengan query hanya berada di batas kiri atau batas kanan interval query: semua node di bagian tengah sepenuhnya berada di dalam query (full cover), dan node di luar tidak beririsan. Masing-masing dari dua batas melintasi paling banyak satu node per level, sehingga ada paling banyak dua node partial per level; batas 4 pada soal adalah batas yang lebih longgar dan tetap benar. Karena tiap jalur memiliki tinggi $O(\log n)$, query mengunjungi $O(\log n)$ node kanonis.

## 2. `RangeAssign`

Simpan lazy tag assignment opsional dan tag add. Saat assignment `(v)` diterapkan ke node, set aggregate sesuai panjang segmen, catat assign `v`, dan reset add menjadi nol karena assignment menimpa seluruh histori sebelumnya. Saat add `d` diterapkan, tambah aggregate sebesar `d * length`; jika ada assignment tertunda, naikkan nilai assignment itu sebesar `d`, jika tidak, akumulasikan add. Saat push, kirim assignment ke kedua anak terlebih dahulu lalu add (atau gunakan satu representasi tag komposisional yang ekuivalen). Operasi range update dan query $O(\log n)$.

## 3. Uji

Bandingkan operasi acak `RangeAdd`, `RangeAssign`, dan query dengan array brute force. Urutan `assign -> add`, `add -> assign`, dan update rentang yang saling tumpang tindih menguji komposisi tag.
