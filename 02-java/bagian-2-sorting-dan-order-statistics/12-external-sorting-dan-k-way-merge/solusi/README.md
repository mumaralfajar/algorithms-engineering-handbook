# Pembahasan latihan · Modul 12

## 1. Run Replacement Selection

Untuk input acak kontinu, heap berisi $M$ record aktif. Saat record terkecil keluar, record baru yang tidak lebih kecil daripada output terakhir tetap berada pada run sekarang; record yang lebih kecil “dibekukan” untuk run berikutnya. Secara probabilistik sekitar separuh record baru lolos dan mengganti slot aktif, sehingga rata-rata run bertambah sekitar dua kali jumlah record yang muat di heap, yakni $2M$. Ini ekspektasi pada input acak, bukan jaminan untuk input terurut menurun (run dapat mendekati $M$).

## 2. Format biner

Untuk setiap chunk, baca `long` melalui `DataInputStream` terbungkus `BufferedInputStream`, urutkan di memori, lalu tulis melalui `DataOutputStream` terbungkus `BufferedOutputStream`. Saat merge, setiap reader menghasilkan record berikutnya ke min-heap berukuran jumlah run; setelah ekstraksi, baca satu record lagi dari reader yang sama. Pastikan seluruh stream ditutup dengan try-with-resources dan file sementara dihapus pada blok `finally`. Biner menghindari parsing/format teks, tetapi benchmark harus memakai data, chunk size, buffering, disk, JVM, dan warm-up yang setara. Sort eksternal memakai $O(N\log N)$ perbandingan untuk merge dan $O(K)$ memori heap.

## 3. Verifikasi

Uji file kosong, kurang dari satu chunk, tepat satu chunk, banyak chunk, duplikat, dan cleanup ketika pembacaan gagal.
