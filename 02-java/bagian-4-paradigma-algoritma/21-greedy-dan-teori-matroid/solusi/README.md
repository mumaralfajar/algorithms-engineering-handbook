# Pembahasan latihan · Modul 21

## 1. Matroid pekerjaan berdeadline unit

Ambil ground set pekerjaan, dan nyatakan subset independen bila semua pekerjaan dapat dijadwalkan dalam slot unit sebelum deadline masing-masing. Hereditary berlaku karena menghapus pekerjaan dari jadwal feasible tetap feasible. Untuk exchange, gunakan karakterisasi bahwa untuk setiap prefix waktu `t`, jumlah pekerjaan terpilih dengan deadline $\le t$ tidak melebihi `t`. Jika dua himpunan feasible `A,B` dengan $|A|<|B|$, tidak mungkin setiap pekerjaan `B\\A` ditambahkan ke `A`: lintasan augmentasi antara slot dan pekerjaan (atau argumen prefix deadline pertama yang slack) menunjukkan setidaknya satu pekerjaan dari `B\\A` dapat disisipkan tanpa melanggar kapasitas prefix. Maka sistem feasible memenuhi hereditary dan exchange, sehingga menjadi matroid. Urutkan pekerjaan menurut keuntungan menurun dan pertahankan hanya penambahan yang tetap feasible untuk mendapatkan optimum bobot.

## 2. Counterexample rasio untuk knapsack 0/1

Kapasitas 50; item `(berat,nilai)` adalah `(10,60)`, `(20,100)`, `(30,120)`. Rasio item pertama 6, kedua 5, ketiga 4, sehingga greedy mengambil item 1 dan 2 dengan total nilai 160, kapasitas 30; item ketiga tidak muat. Optimum adalah item 2 dan 3 dengan berat 50 dan nilai 220. Ini menunjukkan rasio lokal tidak memberi optimum global pada knapsack 0/1.
