# Pembahasan latihan · Modul 18

## 1. Jumlah node pada path REST

Hitung node aktual, bukan hanya jumlah kunci: trie standar umumnya memiliki satu node untuk setiap prefix unik (ditambah root), sedangkan Radix Tree menggabungkan rangkaian node unary menjadi satu edge. Buat set semua prefix unik dari 1.000 path, lalu bandingkan ukuran set tersebut dengan jumlah node radix sesudah kompresi; hasil bergantung pada panjang path dan seberapa banyak prefix bercabang, sehingga tidak ada angka tetap tanpa dataset. Keduanya memerlukan ruang sebanding dengan jumlah karakter tersimpan secara worst-case, tetapi kompresi mengurangi overhead node/edge pada rantai panjang.

## 2. `longestPrefixMatch`

Mulai dari root dan bandingkan sisa query dengan label edge kandidat. Hanya lanjut jika seluruh edge cocok; setelah setiap node terminal dicapai, simpan nilai terminal dan panjang prefix-nya sebagai kandidat terbaik. Berhenti pada edge yang berbeda, query yang habis, atau anak yang tidak ditemukan. Kembalikan kandidat terminal terakhir (atau kosong). Waktu $O(L)$ untuk query sepanjang $L$ ditambah lookup anak; ruang ekstra $O(1)$ tanpa menghitung hasil.
