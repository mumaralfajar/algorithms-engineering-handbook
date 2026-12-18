# Pembahasan latihan · Modul 19

## 1. Optimal substructure Edit Distance

Untuk dua string prefix yang berakhir pada karakter `a` dan `b`, operasi terakhir pada transformasi optimal hanya bisa berupa substitusi/match, penghapusan karakter terakhir sumber, atau penyisipan karakter terakhir target. Jika salah satu prefix sebelum operasi terakhir tidak optimal, ganti dengan transformasi prefix yang lebih murah; menyambungkannya dengan operasi terakhir menghasilkan transformasi penuh yang lebih murah, kontradiksi dengan optimalitas semula (cut-and-paste). Karena itu recurrence
`D[i][j] = min(D[i-1][j]+1, D[i][j-1]+1, D[i-1][j-1]+cost)`
benar, dengan `cost=0` untuk karakter sama dan `1` selainnya. Waktu dan ruang tabel $\Theta(mn)$.

## 2. Knapsack 0/1 satu dimensi

Inisialisasi `dp[0..W]=0`. Untuk setiap item `(weight, value)`, iterasi `c` menurun dari `W` ke `weight`, lalu lakukan `dp[c]=max(dp[c], dp[c-weight]+value)`. Urutan menurun memastikan sisi kanan masih nilai sebelum item saat ini diproses; satu item tidak bisa dipakai berulang. Jawaban adalah `dp[W]`. Kompleksitas $O(nW)$ waktu dan $O(W)$ ruang. Rekonstruksi item memerlukan tabel keputusan tambahan atau penyimpanan checkpoint.
