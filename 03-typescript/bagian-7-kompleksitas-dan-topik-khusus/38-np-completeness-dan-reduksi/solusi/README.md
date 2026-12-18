# Solusi latihan — Modul 38

[← Kembali ke modul](../README.md)

### Latihan 1 — Edge kompatibel
Ambil `y` dari klausa pertama dan `¬x` dari klausa kedua (assignment y=true, x=false). Keduanya dari klausa berbeda dan bukan negasi satu sama lain, jadi ada edge. Memilih `x` dan `¬x` justru tidak memiliki edge.

### Latihan 2 — Kebenaran reduksi
Syarat reduksi adalah `x∈A ⇔ f(x)∈B`; transformasi polynomial memungkinkan jawaban A direduksi ke B tanpa biaya superpolynomial. Karena iya/tidak dipertahankan, solver polynomial B akan memberi solver polynomial A, sehingga hardness A berpindah ke B.

### Latihan 3 — Complement cover
Targetnya `|V|−k=5−2=3`, pada graf komplemen dari G.
