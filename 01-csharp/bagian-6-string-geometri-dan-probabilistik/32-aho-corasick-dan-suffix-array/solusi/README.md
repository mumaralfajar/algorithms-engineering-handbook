# Solusi Modul 32

## Pembahasan latihan

1. Match: `she` mulai 1, `he` mulai 2, `hers` mulai 2. Failure/output link memungkinkan match suffix `he` tetap dikeluarkan.
2. Aho–Corasick O(L+n+z), dibandingkan KMP P kali O(L+Pn+z). Keuntungan penting saat kamus pola besar.
