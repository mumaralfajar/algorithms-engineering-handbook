# Solusi latihan — Modul 38

## 3-SAT ke CLIQUE

Enam vertex diberi label `x₁,y₁,¬z₁` dan `¬x₂,z₂,w₂`, satu kelompok per klausa. Edge hanya antarklausa dan menghubungkan literal yang tidak saling berlawanan. Jadi `x₁`–`¬x₂` adalah non-edge; `¬z₁`–`z₂` juga non-edge. `x₁`–`z₂` adalah edge karena keduanya dapat benar bersamaan.

Untuk assignment `x=true,z=true`, pilih `x₁` dari klausa pertama dan `z₂` dari klausa kedua. Kedua vertex kompatibel, maka edge di antaranya membentuk clique ukuran dua, sesuai jumlah klausa. Memilih `x` dan `¬x` bersama tidak mungkin berasal dari assignment konsisten dan sengaja tidak diberi edge. Setiap clique ukuran jumlah klausa memilih satu vertex per klausa karena tidak ada edge intra-klausa; pilihan-pilihan konsisten menghasilkan assignment pemuas.
