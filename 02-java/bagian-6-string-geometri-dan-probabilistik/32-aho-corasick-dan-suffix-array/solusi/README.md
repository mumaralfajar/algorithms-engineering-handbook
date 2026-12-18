# Solusi latihan — Modul 32

## Aho–Corasick dan suffix array

Trie memuat jalur `h-e`, `s-h-e`, `h-i-s`, dan `h-e-r-s`. Failure state `she` menunjuk `he`, yaitu suffix terpanjang yang juga prefix pattern. Untuk `hers`, suffix `s` adalah prefix pattern `she`, sehingga failure-nya state `s` (bergantung implementasi root/failure convention). Pada `ushers` (indeks nol), hasilnya `she` di 1, `he` di 2, dan `hers` di 2.

Pada `banana`, suffix array indeks awal adalah `[5,3,1,0,4,2]`, karena suffix terurut `a, ana, anana, banana, na, nana`. LCP antar suffix berurutan adalah `[1,3,0,0,2]` (LCP pasangan suffix array bersebelahan). Satu automaton Aho–Corasick berbagi prefix antar banyak pattern, sehingga text dipindai sekali; menjalankan KMP terpisah mengulangi pemindaian per pattern.
