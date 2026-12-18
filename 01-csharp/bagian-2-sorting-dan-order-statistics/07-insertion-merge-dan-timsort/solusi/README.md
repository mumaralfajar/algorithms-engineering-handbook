# Pembahasan — Insertion, Merge, dan TimSort

## 1. Inversi maksimum

Setiap pasangan indeks $i<j$ dapat menjadi inversi bila elemen awalnya lebih besar dari elemen sesudahnya. Maksimum terjadi saat urutan menurun ketat, sehingga jumlahnya $\binom n2=n(n-1)/2$. Insertion sort menggeser satu posisi untuk tiap inversi; karenanya kasus ini memerlukan $\Theta(n^2)$ perbandingan/pergeseran, sedangkan array sudah terurut hanya memerlukan $\Theta(n)$ pemeriksaan.

## 2. Galloping merge

Setelah satu run menang berulang kali (ambang 7), cari secara eksponensial lalu binary search rentang di run lawan yang dapat disalin sekaligus tanpa melanggar urutan. Gunakan `UpperBound`/`LowerBound` sesuai aturan stabilitas: elemen dari run kiri yang setara harus tetap mendahului elemen run kanan. Salin blok yang ditemukan, lanjutkan merge normal, dan reset penghitung kemenangan ketika run berganti. Merge tetap $O(n)$ worst-case; galloping mengurangi perbandingan pada blok panjang yang sudah terurut.

## 3. Verifikasi

Uji kestabilan dengan record ber-key sama tetapi membawa indeks asal; setelah sort, urutan asal tiap kelompok key sama. Bandingkan hasil dengan `Array.Sort` untuk multiset elemen dan jalankan tes Release untuk implementasi.
