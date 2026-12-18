# Pembahasan latihan — Modul 21

## 1. Earliest-finish-time

Urut waktu selesai: `[1,4]`, `[3,5]`, `[0,6]`, `[5,7]`, `[8,9]`. Pilih `[1,4]`, lewati dua interval yang tumpang tindih, lalu pilih `[5,7]` dan `[8,9]`; jumlahnya tiga. Untuk exchange argument, ambil solusi optimal mana pun dan sebut interval pertamanya `I`. Karena algoritma memilih interval `G` dengan waktu selesai paling awal, `finish(G) <= finish(I)`. Ganti `I` dengan `G`: interval berikutnya dalam solusi lama mulai setelah `finish(I)`, sehingga juga kompatibel setelah `G`. Penggantian tidak mengurangi jumlah interval, jadi ada solusi optimal yang diawali `G`; langkah yang sama berlaku pada sisa interval.

Pengurutan memerlukan $O(n\log n)$, lalu satu scan $O(n)$; ruang tambahan bergantung pada penyimpanan hasil.

## 2. Greedy coin change

Greedy mengambil koin 4, lalu 1 dan 1: tiga koin. Solusi optimal adalah 3+3: dua koin. Pilihan greedy pertama bukan prefix dari solusi optimal; mengambil koin terbesar yang muat tidak menjamin tersisa subproblem yang membuat solusi optimal tetap dapat dibentuk. Sistem koin ini tidak mempunyai exchange guarantee/matroid yang membenarkan greedy berbobot untuk tujuan meminimalkan jumlah koin.

DP untuk target `T` dan `c` denominasi berjalan $O(Tc)$ waktu dan $O(T)$ ruang; greedy hanya $O(c)$/jumlah koin tetapi tidak optimal untuk semua denominasi.
