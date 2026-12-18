# Solusi latihan — Modul 34

## Bloom Filter dan Count-Min Sketch

Rumus jumlah bit ideal `m=−n ln(p)/(ln 2)²`. Untuk `n=1000,p=0.01`: `m≈9585.06`, jadi pilih minimal 9.586 bit; `k=(m/n)ln2≈6.64`, bulatkan ke 7 probe. Dengan `n=2000` dan m tetap, perkiraan FP menjadi `(1−e^(−kn/m))^k ≈ (1−e^(−1.46))^7 ≈ 0.16`, jauh di atas 1%.

Count-Min Sketch menambahkan frekuensi ke satu counter per baris. Tiap counter untuk key x berisi frekuensi x ditambah kemungkinan collision nonnegatif; setiap estimasi baris setidaknya frekuensi aktual, sehingga minimum antarbaris juga tidak underestimate. Probabilitas overestimate dibatasi oleh pemilihan hash dan parameter lebar/kedalaman, bukan oleh pembuktian no-underestimate.
