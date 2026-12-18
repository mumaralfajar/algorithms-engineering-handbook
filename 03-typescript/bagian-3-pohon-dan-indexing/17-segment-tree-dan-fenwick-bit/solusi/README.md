# Pembahasan latihan — Modul 17

## 1. Batas node partial overlap

Pada satu level, interval segmen yang saling lepas dan tersusun berurutan hanya dapat partial-overlap jika memuat batas kiri `l` atau batas kanan `r` dari query. Segmen yang seluruhnya di dalam query adalah full-cover; yang di luar tidak dikunjungi. Karena hanya ada dua batas, sebenarnya paling banyak dua node partial per level (dan tentu memenuhi batas longgar empat pada soal). Argumen ini berlaku untuk query satu rentang kontigu pada tree biner; jumlah level $O(\log n)$, sehingga jumlah node yang dikunjungi $O(\log n)$ untuk query range standar.

## 2. Range update, point query dengan BIT

Representasikan array melalui difference `D`: tambahkan `+x` pada posisi `l`, dan `-x` pada `r+1` (jika masih di dalam array) untuk update inklusif `[l,r]`. Simpan `D` pada Fenwick Tree. Nilai elemen di indeks `i` adalah prefix sum `D[0..i]`. Maka range add melakukan paling banyak dua update BIT, dan point query satu prefix query; keduanya $O(\log n)$ waktu dengan $O(n)$ ruang.

Konversi indeks 0-based/1-based harus konsisten, khususnya saat `r` adalah indeks terakhir.
