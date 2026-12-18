# Pembahasan latihan — Modul 13

## 1. Kebenaran `rank(key)`

Definisikan `size(x)` sebagai banyaknya kunci pada subtree `x`. Saat menelusuri node `x`: jika `key <= x.key`, semua kandidat yang lebih kecil berada di subtree kiri, sehingga lanjut ke kiri tanpa menambah hitungan. Jika `key > x.key`, seluruh subtree kiri dan `x` pasti lebih kecil dari `key`; tambahkan `size(x.left) + 1`, lalu lanjut ke kanan. Saat mencapai null, semua kunci yang dihitung tepat merupakan kunci `< key`; tidak ada kunci yang terlewat atau dihitung dua kali. Ini membuktikan hasilnya.

Waktu $O(h)$ dan ruang $O(1)$ iteratif (atau stack $O(h)$ rekursif); untuk BST tak seimbang, `h` dapat mencapai `n`.

## 2. `rangeCount(low, high)`

Dengan kunci unik dan rentang inklusif, hasilnya `rank(high) + (contains(high) ? 1 : 0) - rank(low)`. Bentuk yang lebih sederhana jika tersedia `rankLE`: `rankLE(high) - rank(low)`. Jika rentang setengah terbuka `[low, high)`, hasilnya `rank(high) - rank(low)`. Tiap rank/contains menelusuri paling banyak tinggi pohon, jadi total $O(h)$ dengan konstanta kecil dan tanpa enumerasi seluruh rentang.
