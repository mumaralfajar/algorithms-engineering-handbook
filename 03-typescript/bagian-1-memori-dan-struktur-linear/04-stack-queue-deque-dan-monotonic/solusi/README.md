# Pembahasan latihan — Modul 04

## 1. Invariant histogram

Saat indeks `i` mem-pop batang `j`, tinggi `heights[i]` lebih kecil (atau sama, sesuai aturan tie) daripada `heights[j]`. Karena stack monotonik, semua batang yang masih tersisa di antara batas kiri yang ditemukan dan `j` memiliki tinggi setidaknya `heights[j]`; batang yang lebih pendek di antara keduanya sudah dipop dan menjadi batas yang lebih dekat. Maka untuk persegi panjang setinggi `heights[j]`, rentang terluas yang mungkin berakhir sebelum `i` dimulai sesudah indeks stack yang tersisa. Dengan sentinel akhir, setiap batang dipop sekali dan luasnya dihitung tepat pada saat batas kanan diketahui.

Pemindaian dan seluruh operasi stack berjumlah $\Theta(n)$ waktu dan $O(n)$ ruang. Pilih konsisten apakah tinggi sama dipop (`>=`) atau dipertahankan (`>`), dan sesuaikan definisi lebar.

## 2. Quarter-shrinking deque

Setelah penghapusan, jika `size <= capacity / 4` dan kapasitas di atas minimum, alokasikan buffer baru berkapasitas pangkat dua terbesar yang tidak kurang dari `max(4, 2 * size)`, lalu salin elemen dari `front` secara urut dan set `front = 0`. Pangkat dua membuat indeks dapat di-wrap dengan mask; kapasitas minimum 4 mencegah struktur kosong terus menyusut.

Resize sesekali menyalin $O(n)$ elemen, tetapi ambang seperempat dan target kapasitas sekitar dua kali ukuran memberi jarak operasi yang cukup sebelum resize berikutnya. Dengan demikian operasi ujung tetap $O(1)$ amortisasi; resize individual dapat $O(n)$.
