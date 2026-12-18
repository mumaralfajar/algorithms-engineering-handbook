# Pembahasan latihan — Modul 12

## 1. Jumlah pass merge

Dengan RAM 1 GB, pembentukan run menghasilkan kira-kira `ceil(100 GB / 1 GB) = 100` run, dengan asumsi ukuran byte dan semua RAM dapat menjadi kapasitas run. Jumlah pass penggabungan adalah `ceil(log₃₂ 100) = 2`, sebab `32 < 100 <= 32²`. Pass pertama menggabungkan hingga 32 run menjadi sekitar 4; pass kedua menggabungkan hasil itu menjadi satu. Buffer input/output dan GB desimal/biner dapat sedikit mengubah jumlah run awal, tetapi tidak mengubah hasil dua pass pada fan-in 32.

## 2. Merge bertahap dengan batas file terbuka

Partisikan run menjadi grup maksimal 32, merge tiap grup ke run sementara, lalu ulangi pada run hasil sampai tersisa satu. Setiap merge memakai min-heap berisi head dari run aktif; setelah mengeluarkan minimum, baca elemen berikutnya hanya dari run itu. Tutup handle input dan output sesudah tiap grup selesai, dan gunakan nama file sementara unik serta pembersihan saat error.

Jika ada `R` run awal dan fan-in `K`, jumlah level/pass $\lceil\log_K R\rceil$. Total data dibaca/ditulis per pass sekitar $D$, sehingga I/O utama $O(D\log_K R)$; heap merge butuh $O(K)$ memori buffer/head, di luar buffer I/O tetap.
