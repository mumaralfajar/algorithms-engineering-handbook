# Solusi latihan — Modul 32

[← Kembali ke modul](../README.md)

### Latihan 1 — Output Aho–Corasick
Pada akhir `she`, state `she` melaporkan `she` dan suffix terminal `he` melalui output/failure link. `his`/`hers` tidak berakhir di posisi itu.

### Latihan 2 — Suffix array banana
Suffix berurutan leksikografis: `a` (5), `ana` (3), `anana` (1), `banana` (0), `na` (4), `nana` (2). Array indeksnya `[5,3,1,0,4,2]`.

### Latihan 3 — Substring berbeda
Ada `6·7/2=21` substring total. LCP berturut-turut pada suffix array adalah `[0,1,3,0,0,2]`, jumlah 6. Maka substring berbeda `21−6=15`.
