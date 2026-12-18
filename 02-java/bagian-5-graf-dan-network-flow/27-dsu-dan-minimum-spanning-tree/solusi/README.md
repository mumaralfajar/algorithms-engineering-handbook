# Solusi latihan — Modul 27

## Kruskal

Urutan bobot: AB(1), BC(2), AC(3), CD(4), BD(5). Terima AB, lalu BC. AC ditolak karena A dan C sudah berada pada komponen yang sama (`A—B—C`); menambahnya menutup siklus. Terima CD untuk menghubungkan D. BD kemudian juga ditolak. MST memiliki sisi `{AB,BC,CD}` dan bobot `1+2+4=7`.

Self-loop selalu menghubungkan vertex dengan dirinya sendiri di komponen yang sama, sehingga ditolak. Edge paralel yang lebih berat tidak mengganti edge lebih ringan yang menghubungkan komponen sama; bila edge paralel yang lebih ringan diproses lebih dahulu, edge lama akan ditolak setelah union. Permutasi edge dengan bobot sama dapat memilih MST berbeda, tetapi bobot optimum tetap sama.
