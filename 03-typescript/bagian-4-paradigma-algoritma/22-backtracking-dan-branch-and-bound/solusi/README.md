# Pembahasan latihan — Modul 22

## 1. N-Queens ukuran 4

Dua solusi (kolom untuk setiap baris, 0-based) adalah `[1,3,0,2]` dan `[2,0,3,1]`. Saat menempatkan queen di kolom `c` pada baris `r`, bit `1<<c` memeriksa kolom; mask diagonal memeriksa `r-c` dan `r+c` (diimplementasikan dengan pergeseran tiap baris atau dua mask). Jika salah satu bit sudah aktif, kandidat konflik dan cabang dipangkas. Jika tidak, set ketiga bit, rekursi, kemudian unset/backtrack.

Pengecekan kandidat $O(1)$ per node; jumlah state worst-case eksponensial, tetapi bitmask menghindari scan semua queen yang telah diletakkan. Untuk `n=4`, hanya dua solusi.

## 2. Bound fraksional knapsack

Rasio item adalah 5, 5, dan 4. Pada akar, ambil item `(6,30)`, lalu pecahan `4/5` dari item `(5,25)`: upper bound `30 + 20 = 50`. Pada cabang yang sudah bernilai 30 dan tersisa kapasitas 4, relaksasi yang sama memberi bound 50. Cabang itu tidak dapat dipangkas kecuali incumbent terbaik saat ini sudah bernilai setidaknya 50 (untuk pencarian maksimum, prune bila bound `<= incumbent`); tanpa incumbent sebesar itu, cabang masih mungkin mengandung solusi lebih baik.

Menghitung bound setelah pengurutan item butuh $O(n)$ per node bila rasio telah diurutkan dan scan dapat dimulai dari posisi yang diketahui; pencarian cabang tetap worst-case eksponensial.
