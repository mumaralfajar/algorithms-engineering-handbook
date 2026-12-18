# Solusi Modul 28

## Pembahasan latihan

1. Jarak akhirnya `d[a]=4`, `d[b]=2`, `d[c]=5`; batas putaran untuk V=4 adalah 3.
2. Gunakan `s→a:2, s→b:5, b→a:-10`. Dijkstra dapat memfinalkan a pada 2 sebelum memproses b, padahal lintasan lewat b berbobot −5. Premis nonnegatif dilanggar.
