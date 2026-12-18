# Pembahasan latihan · Modul 17

## 1. Jumlah node partial-overlap

Pada satu kedalaman, segmen-segmen node saling lepas dan tersusun kiri-ke-kanan. Untuk query interval tunggal, hanya paling banyak dua node yang melintasi batas kiri/kanan; di bagian dalam, node yang sepenuhnya tercakup diproses langsung dan tidak bercabang. Jadi jumlah node partial-overlap per level paling banyak dua (atau, dengan definisi kunjungan umum termasuk boundary pada kedua sisi, paling banyak empat), konstan. Tinggi pohon $O(\log n)$, sehingga query mengunjungi $O(\log n)$ node dan bukan $O(n)$.

## 2. `rangeAssign(left, right, value)`

Simpan `sum` dan lazy tag assignment beserta flag `hasAssign` pada setiap node. Assignment penuh untuk segmen berukuran `len` mengatur `sum=value*len`, menandai assignment aktif, dan membatalkan tag add yang lebih lama. `push` menerapkan assignment ke anak terlebih dahulu sebelum add yang lebih baru; kemudian `pull` menjumlahkan kedua anak. Query/update berindeks half-open atau inklusif harus konsisten pada perhitungan panjang. Setiap update menyentuh $O(\log n)$ node; ruang tree $O(n)$. Jika mendukung assignment dan range-add sekaligus, definisikan urutan komposisi tag secara eksplisit agar assignment baru menimpa update lama.
