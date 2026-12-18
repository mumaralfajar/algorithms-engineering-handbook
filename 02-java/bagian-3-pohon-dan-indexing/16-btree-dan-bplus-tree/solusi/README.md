# Pembahasan latihan · Modul 16

## 1. Perkiraan tinggi untuk halaman 8 KiB

Perkiraan kasar: satu separator `long` dan satu pointer anak masing-masing 8 byte, sehingga satu cabang memakai sekitar 16 byte. Halaman 8.192 byte menampung kira-kira 512 cabang (abaikan header, slot array, checksum, dan ruang record), sehingga minimum degree efektif kira-kira $t=256$. Dengan rumus tinggi B-Tree $h \le \log_t((n+1)/2)$ untuk root nontrivial, $n=10^9$ memberi $\log_{256}(500.000.000)\approx3{,}61$, jadi tinggi maksimum integer yang memenuhi batas itu 3 edge (4 level). Angka ini perkiraan kapasitas; layout B+Tree produksi mengurangi fanout dengan metadata dan record pointer.

## 2. Menghitung split dan merge

Tambah counter `splits` di setiap pemecahan node dan `merges` ketika dua node digabung; counter borrow sebaiknya terpisah karena bukan merge. Reset sebelum workload, jalankan urutan operasi tetap, lalu catat juga jumlah operasi, tinggi, okupansi rata-rata, dan jenis root split. Invariant counter: satu peristiwa struktural dihitung tepat satu kali meski perubahan separator merambat ke parent. Instrumentasi menambah $O(1)$ kerja per mutasi dan tidak mengubah kompleksitas asimtotik.
