# Pembahasan — Dynamic programming dasar

## 1. Optimal substructure edit distance

Ambil edit script optimal yang mengubah prefix `a[0..i)` menjadi `b[0..j)`. Operasi terakhir harus berupa: cocok/substitusi karakter akhir, hapus karakter akhir `a`, atau sisipkan karakter akhir `b`. Jika bagian prefix sebelum operasi terakhir bukan solusi optimal untuk submasalahnya, gantilah dengan script yang lebih murah; hasil keseluruhan akan lebih murah, kontradiksi dengan optimalitas awal (cut-and-paste). Karena itu
$D[i,j]=\min(D[i-1,j]+1,D[i,j-1]+1,D[i-1,j-1]+[a_{i-1}\ne b_{j-1}])$.
Tabel berukuran $(m+1)(n+1)$ memberi waktu dan ruang $O(mn)$.

## 2. Knapsack 0/1 satu dimensi

Inisialisasi `dp[0..capacity] = 0`. Untuk setiap item `(weight, value)`, iterasi kapasitas `c` dari `capacity` turun sampai `weight`:

```csharp
dp[c] = Math.Max(dp[c], dp[c - weight] + value);
```

Iterasi menurun memastikan `dp[c-weight]` masih berasal dari item-item sebelumnya; bila menaik, satu item dapat dipakai berulang kali (unbounded knapsack). Waktu $O(nC)$ dan ruang $O(C)$. Untuk merekonstruksi item, simpan keputusan/predecessor tambahan atau gunakan pembagian ulang; array nilai saja tidak menyimpan jejak.

## 3. Kasus batas

Uji bobot nol sesuai kontrak input, item yang lebih berat dari kapasitas, kapasitas nol, serta nilai negatif bila diizinkan. Loop menurun juga mencegah membaca hasil item yang sama pada kapasitas positif.
