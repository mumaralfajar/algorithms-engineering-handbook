# Solusi latihan — Modul 26

## Kahn dan Kosaraju

Untuk `A→C, B→C, C→D`, indegree awal nol pada A dan B. Maka dua urutan lengkapnya `A,B,C,D` dan `B,A,C,D`. Setelah menambahkan `D→B`, indegree B menjadi satu, jadi hanya A yang dapat dikeluarkan mula-mula. Kahn berhenti dengan B,C,D tersisa; masing-masing masih berderajat masuk positif pada subgraf, dan sisi-sisinya membentuk siklus `B→C→D→B`.

Untuk graf kedua, `A↔B` membentuk SCC `{A,B}` dan `C↔D` membentuk SCC `{C,D}`; busur B→C menghubungkan SCC pertama ke kedua tetapi tidak ada jalan balik. Dalam validasi topological order, membangun `pos[]` lalu mengecek semua busur memberi sertifikat langsung; self-loop melanggar `pos[u]<pos[u]`.
