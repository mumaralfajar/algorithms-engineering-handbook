# Solusi latihan — Modul 27

[← Kembali ke modul](../README.md)

### Latihan 1 — Kruskal
Urutan bobot: AB(1), BC(2), AC(3), CD(4), BD(5). Ambil AB dan BC; AC ditolak karena membuat siklus A-B-C-A; ambil CD untuk menghubungkan D. MST adalah `{AB,BC,CD}` dengan bobot 7.

### Latihan 2 — DSU dan cut
Dua akar berbeda berarti edge menghubungkan dua komponen forest dan tidak membentuk siklus; ia adalah edge termurah di antara sisi yang dipertimbangkan dalam urutan Kruskal, sehingga cut property menjadikannya aman. Jika akar sama, sudah ada path di forest; penambahan edge membentuk siklus dan tidak diperlukan untuk pohon.

### Latihan 3 — Keunikan
Tidak. Pada segitiga dengan ketiga edge berbobot 1, setiap pasangan dua edge merupakan spanning tree; ketiganya MST dengan bobot 2.
