# Solusi latihan — Modul 30

[← Kembali ke modul](../README.md)

### Latihan 1 — Flow dan cut
Kirim 2 unit pada `s→a→t` dan 1 unit pada `s→t`: total 3. Cut `{s}` memiliki kapasitas `3+1=4`, bukan minimum; cut `{s,a}` memiliki kapasitas `a→t=2` ditambah `s→t=1`, yaitu 3, sehingga cocok dengan flow dan merupakan min-cut.

### Latihan 2 — Edge residual balik
Pada jaringan bipartite, pencocokan awal `u1-v1` dapat menghalangi `u2-v1`; residual `v1→u1` memungkinkan jalur augmenting mengganti pasangan menjadi `u1-v2, u2-v1`. Tanpa edge balik, keputusan greedy awal tidak dapat dikoreksi.

### Latihan 3 — Sertifikat
Sediakan flow pada setiap edge, verifikasi batas kapasitas dan konservasi di simpul internal, lalu residual reachable set dari s. Kapasitas cut yang dihasilkan sama dengan nilai flow; menurut teorema max-flow/min-cut, keduanya membuktikan optimalitas.
