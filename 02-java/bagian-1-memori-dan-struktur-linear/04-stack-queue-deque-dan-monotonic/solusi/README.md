# Pembahasan latihan · Modul 04

## 1. Invariant histogram

Stack menyimpan indeks bar dengan tinggi yang meningkat ketat. Saat tinggi sekarang lebih kecil dari puncak, keluarkan indeks `j`: bar sekarang adalah batas kanan pertama yang lebih pendek daripada `height[j]`; indeks yang tersisa di puncak stack adalah batas kiri pertama yang lebih pendek. Lebar maksimal untuk tinggi itu adalah `i - left - 1` (gunakan `-1` jika stack kosong), sehingga luas dihitung tepat sebelum `j` hilang. Setelah pemrosesan, sentinel tinggi nol mengosongkan stack. Setiap indeks masuk sekali dan keluar paling banyak sekali, jadi waktu $\Theta(n)$ dan ruang $O(n)$.

## 2. `MinStack` dengan dua deque

Deque pertama menyimpan semua nilai. Deque kedua menyimpan nilai minimum-prefix: saat `push(x)`, tambahkan `min(x, minimumSaatIni)` (atau `x` bila stack kosong); saat `pop`, keluarkan satu elemen dari kedua deque. `getMin` membaca elemen terakhir deque minimum. Setelah setiap push, elemen terakhir kedua menyatakan minimum seluruh nilai stack, dan pop mengembalikan kedua struktur ke prefix sebelumnya. Setiap operasi memakai sejumlah tetap operasi deque, sehingga push, pop, dan `getMin` semuanya $O(1)$ worst-case dengan ruang $O(n)$. Menyimpan snapshot minimum juga menangani duplikat tanpa kasus khusus.

## 3. Verifikasi

Uji kasus nilai minimum duplikat, penghapusan minimum, deque wrap-around, dan histogram dengan tinggi sama.
