# Pembahasan — AVL Tree

## 1. Rotasi ganda setelah `Remove`

Permintaan enam kunci tidak dapat dipenuhi untuk AVL standar dengan satu penghapusan: agar satu ancestor menjadi tidak seimbang ke kiri dan anak kirinya berat ke kanan, subtree kiri harus setinggi 3, sedangkan subtree kanan harus turun dari tinggi 2 ke 1; bentuk minimum memerlukan tujuh node. Contoh minimal: sisipkan `6, 2, 8, 1, 4, 7, 3`, lalu hapus `7`. Sebelum hapus, subtree kiri akar `6` setinggi 3 dan anak `2` memiliki balance factor -1; subtree kanan `8` setinggi 2. Setelah `7` dihapus, `8` menjadi daun, sehingga akar menjadi terlalu berat ke kiri dan anak kiri berat ke kanan. Rebalance melakukan rotasi kiri pada `2`, lalu rotasi kanan pada `6` (kasus LR). Waktu operasi $O(\log n)$.

## 2. Mengukur rotasi

Tambahkan counter pada helper rotasi aktual (rotasi tunggal menaikkan satu; rotasi ganda memanggil dua rotasi tunggal dan menaikkan dua). Reset counter sebelum setiap workload, gunakan seed tetap untuk input acak, dan hitung insert saja secara konsisten. Input terurut memaksa rotasi lebih sering daripada input acak pada umumnya, tetapi jumlah tepat bergantung pada urutan dan konvensi counter. Insert dan tiap rotasi AVL tetap $O(\log n)$; jumlah rotasi keseluruhan untuk insert berurutan adalah linear.

## 3. Validasi

Setelah setiap mutasi, rekursif verifikasi BST order, `Height`, dan $|h_L-h_R|\le1$. Uji kasus LR/RL dan penghapusan yang menurunkan tinggi di beberapa ancestor.
