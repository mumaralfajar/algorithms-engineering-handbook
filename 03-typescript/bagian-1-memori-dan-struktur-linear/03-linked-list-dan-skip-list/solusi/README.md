# Pembahasan latihan — Modul 03

## 1. Batas tinggi skip list

Dengan bound yang diberikan dan `k = 60`, `n(1/2)^k = 2^20 / 2^60 = 2^-40`. Namun "tinggi melebihi 60" berarti tinggi maksimum setidaknya 61, sehingga gunakan `k = 61`: peluangnya paling banyak `2^20 / 2^61 = 2^-41`, sekitar $4,55 × 10^{-13}$. Union Bound menjumlahkan peluang setiap satu dari $n$ node mencapai level tersebut; hasilnya adalah batas atas, bukan probabilitas tepat.

## 2. `moveToFront(node)`

Dengan sentinel head/tail, lepaskan node menggunakan tetangganya: `node.prev.next = node.next` dan `node.next.prev = node.prev`. Lalu sisipkan sesudah sentinel head dengan menghubungkan `node.prev`, `node.next`, `head.next.prev`, dan `head.next`. Tangani node yang sudah di depan sebagai no-op dan tolak sentinel/bukan anggota list.

Hanya sejumlah konstan pointer berubah, jadi waktunya $O(1)$ dan ruang tambahannya $O(1)$. Memindahkan node memerlukan referensi node yang sudah diketahui; mencari node berdasarkan key tetap $O(n)$ kecuali ada tabel hash yang melacaknya.
