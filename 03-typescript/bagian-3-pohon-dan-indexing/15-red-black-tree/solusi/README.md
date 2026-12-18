# Pembahasan latihan — Modul 15

## 1. Batas jumlah node dari black-height

Induksi pada black-height `bh(x)`. Basis `bh(x)=0`: batas `2⁰−1=0` benar karena subtree setidaknya berisi nol node internal. Untuk langkah induksi, kedua anak `x` memiliki black-height paling sedikit `bh(x)-1` (anak merah dapat memiliki black-height sama, anak hitam satu lebih kecil). Dengan hipotesis induksi, masing-masing subtree anak memiliki setidaknya `2^(bh(x)-1)-1` node. Tambahkan node `x`:

`1 + 2(2^(bh(x)-1)-1) = 2^bh(x)-1`.

Jadi klaim berlaku. Karena lintasan akar-daun memiliki paling banyak dua kali black-height akibat larangan dua node merah berturut-turut, didapat batas tinggi $h \le 2\log_2(n+1)$ dan operasi pohon $O(\log n)$.

## 2. `lowerBound(key)`

Mulai dari akar dan simpan kandidat `best = NIL`. Jika `node.key >= key`, simpan node sebagai kandidat dan lanjut kiri untuk mencari yang lebih kecil tetapi masih memenuhi batas. Jika `node.key < key`, lanjut kanan. Saat mencapai NIL, kembalikan kandidat atau tidak ada. Invariant: `best` adalah kunci terkecil yang memenuhi syarat di antara node yang sudah dikunjungi; cabang yang dibuang tidak mungkin berisi jawaban lebih baik.

Waktu $O(h)=O(\log n)$ dan ruang $O(1)$ iteratif.
