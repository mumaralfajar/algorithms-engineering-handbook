# Pembahasan — BST dan order-statistic tree

## 1. Hibbard deletion dan tinggi

Memilih successor secara konsisten membuat penghapusan dua-anak asimetris: successor selalu diambil dari subtree kanan, lalu node paling kiri di subtree itu dihapus. Ini dapat menimbulkan bias bentuk pada rangkaian operasi acak yang berulang; literatur menganalisis model random-update tertentu dan menunjukkan degradasi dibanding pohon seimbang. Namun klaim rata-rata $\Theta(\sqrt n)$ **tidak mengikuti dari urutan operasi yang ditulis saja**: distribusi insert/remove, pilihan kunci, dan kondisi awal perlu ditetapkan. Untuk suatu urutan tertentu, Hibbard deletion tetap dapat memberi tinggi dari $\Theta(\log n)$ sampai $\Theta(n)$. Maka pembuktian formal harus menyebut model probabilistik, bukan menyatakan semua urutan mencapai tinggi akar kuadrat.

## 2. `RangeCount`

Jika `Rank(x)` menghitung elemen yang `< x`, untuk rentang inklusif gunakan
`Rank(UpperBound(high)) - Rank(LowerBound(low))`; implementasi generik yang hanya punya `Rank(key)` dapat menggunakan successor batas atas bila domain mendukungnya. Alternatif lebih aman adalah hitung `<= high` dikurangi `< low` dengan dua traversal rank. Dengan `SubtreeSize` yang akurat, tiap rank hanya mengikuti satu jalur dan berbiaya $O(h)$; selisih menghitung multiplicity duplikat dengan benar. Untuk key unik, `Rank(high)-Rank(low)` hanya tepat jika definisi rank/batasnya konsisten.

## 3. Invariant

Setelah setiap insert/remove, perbarui `SubtreeSize = 1 + size(left) + size(right)` dari node terdalam menuju akar. Uji `Select(Rank(key))` untuk seluruh key dan bandingkan hitungan rentang dengan pemindaian inorder.
