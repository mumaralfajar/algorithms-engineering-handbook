# Solusi Modul 39

## Pembahasan latihan

1. Cover `{1,2,3,4}` berukuran 4; optimum `{2,3}` berukuran 2, rasio 2. Ini memenuhi batas 2-approx.
2. DP memakai bobot asli untuk memastikan kapasitas, sedangkan nilai dibulatkan dengan skala K=εvmax/n agar state polynomial. Galat pembulatan membatasi kehilangan nilai sampai ε·OPT.
