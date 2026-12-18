# Pembahasan latihan — Modul 14

## 1. Double rotation saat delete

Pohon awal yang diberikan valid: subtree kiri akar `8` berakar `4` memiliki tinggi 3, subtree kanan berakar `12` memiliki tinggi 2, dan faktor keseimbangan akar masih 1. Hapus `10`. Subtree `12` turun menjadi tinggi 1, sehingga faktor keseimbangan `8` menjadi `+2` (kiri lebih tinggi). Anak kiri `4` condong ke kanan (`BF = -1`), maka kasusnya Left-Right: rotasi kiri pada `4` (sekitar `6`), lalu rotasi kanan pada `8`.

Contoh membutuhkan tujuh kunci: tiga level di sisi kiri agar `4` menjadi tinggi 3 dan setidaknya dua kunci di subtree kanan agar delete menurunkan tingginya dari 2 ke 1, ditambah akar. Rebalancing tetap mempertahankan urutan inorder. Memeriksa faktor keseimbangan dan tinggi setelah setiap rotasi memerlukan waktu $O(1)$ per rotasi.

## 2. Menghitung rotasi

Tambahkan counter yang dinaikkan setiap rotasi tunggal; rotasi ganda menaikkan dua kali. Jalankan urutan operasi tetap dan acak pada ukuran `n` yang bertumbuh, catat rotasi per operasi insert/delete dan waktu terpisah dari pembuatan data. AVL menjaga operasi $O(\log n)$; insert memerlukan sejumlah kecil rotasi (paling banyak satu rotasi tunggal/ganda), sedangkan delete dapat merambat ke atas dan memakai $O(\log n)$ rotasi pada worst case. Counter memungkinkan membandingkan frekuensi aktual, bukan menyimpulkan kinerja hanya dari kompleksitas.
