# Solusi latihan — Modul 26

[← Kembali ke modul](../README.md)

### Latihan 1 — Kahn
Indegree awal `[0,1,1,2]`. Queue mula-mula `[0]`; setelah mengeluarkan 0, indegree 1 dan 2 menjadi nol. Urutan `0,1,2,3` valid (juga `0,2,1,3`).

### Latihan 2 — SCC Tarjan
Ada SCC `{0,1,2}` karena ketiga simpul membentuk siklus, sementara 3 sendiri. DFS menemukan `0,1,2`; edge `2→0` memperbarui `low[2]=index[0]`, lalu nilai tersebut merambat melalui `low[1]` dan `low[0]`. Setelah kembali ke 0, `low[0]=index[0]` sehingga tiga simpul dipop sebagai satu SCC.

### Latihan 3 — Siklus untuk Kahn
Sisi `3→1` menutup siklus `1→2→3→1`. Setelah simpul 0 dikeluarkan, ketiganya tetap berindegree positif; hasil panjangnya kurang dari V sehingga siklus terdeteksi.
