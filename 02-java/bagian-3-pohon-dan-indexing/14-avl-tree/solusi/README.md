# Pembahasan latihan · Modul 14

## 1. Contoh penghapusan yang memicu rotasi ganda

Bangun AVL dengan penyisipan berurutan `8, 4, 12, 2, 6, 10, 14, 5`, lalu hapus `10` dan `14`. Sebelum penghapusan, subtree kiri root `8` memiliki tinggi tiga, subtree kanan tinggi dua. Setelah penghapusan, node `12` tinggal leaf, sehingga selisih tinggi di `8` menjadi dua; node kiri `4` lebih berat ke kanan karena cabang `6 -> 5`. Kondisi ini memerlukan rotasi LR: rotasi kiri di `4`, lalu rotasi kanan di `8`. Tabel tinggi/balance factor pada setiap langkah dapat dipakai untuk memeriksa trigger secara konkret.

## 2. Perbandingan jumlah rotasi

Tidak ada nilai rata-rata yang independen dari distribusi operasi. Buat trace deterministik 5.000 operasi yang sama untuk kedua implementasi, instrumentasikan satu counter pada tiap rotasi primitive, lalu ulangi pada trace acak ber-seed tetap serta trace terurut/read-heavy. Laporkan `rotasi / operasi mutasi`, bukan hanya total. Hasilnya empiris dan tidak mengubah jaminan waktu $O(\log n)$ untuk operasi AVL maupun Red-Black Tree.
