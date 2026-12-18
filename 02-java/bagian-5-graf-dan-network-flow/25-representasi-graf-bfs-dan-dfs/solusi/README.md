# Solusi latihan — Modul 25

## BFS dan CSR

Graf tak berarah memiliki adjacency `0:{1,2}`, `1:{0,3}`, `2:{0,3}`, `3:{1,2,4}`, `4:{3}`. Dari sumber 0, lapisan BFS adalah `{0}`, `{1,2}`, `{3}`, `{4}`. Jadi jarak `[0,1,1,2,3]`. Parent dapat berupa `[-1,0,0,1,3]`; simpul 3 juga boleh memiliki parent 2 tergantung urutan adjacency. Semua pilihan menghasilkan lintasan panjang minimum.

CSR memindai tiap vertex sekali dan setiap entri sisi satu kali. Untuk graf tak berarah yang disimpan dua arah, ada `2E` target; total kerja Θ(V+E), bukan bergantung pada simpul sumber saja. Jika `(3,4)` dihapus, simpul 4 tetap ada tetapi tak terjangkau: jaraknya infinity/sentinel dan parent tidak ditetapkan.

Untuk invariant CSR, `offsets[0]=0`, `offsets[v]≤offsets[v+1]`, dan `offsets[V]` sama dengan jumlah target (`2E` pada graf tak berarah). Graf tanpa sisi memberi seluruh offset nol; simpul terisolasi memiliki rentang kosong.
