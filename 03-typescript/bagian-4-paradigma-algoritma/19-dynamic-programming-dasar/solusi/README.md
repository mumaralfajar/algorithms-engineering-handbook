# Pembahasan latihan — Modul 19

## 1. LCS

Tabel `dp[i][j]` menyatakan panjang LCS dari `A[0..i)` dan `B[0..j)`. Base row/column bernilai nol. Karakter `A` dan `B` bertemu pada `A` lalu `C`, menghasilkan tabel:

|   | ∅ | A | C |
|---|---:|---:|---:|
| ∅ | 0 | 0 | 0 |
| A | 0 | 1 | 1 |
| B | 0 | 1 | 1 |
| C | 0 | 1 | 2 |

Subsekuensnya `"AC"` (panjang 2); tidak mungkin panjang 3 karena string kedua hanya memiliki dua karakter. Pengisian tabel memerlukan $\Theta(mn)$ waktu dan ruang; rekonstruksi dari tabel memerlukan $O(m+n)$.

## 2. 0/1 Knapsack dan arah loop

Item berbobot 2 dan 3 muat bersama dengan nilai `4+5=9`, lebih baik daripada item berbobot 4 bernilai 7; solusi optimal mengambil dua item pertama. Dalam DP kapasitas satu dimensi, iterasi kapasitas harus menurun dari `W` ke `weight[i]`: setiap nilai sumber masih berasal dari baris/item sebelumnya. Jika kapasitas dinaikkan, nilai yang baru diperbarui dapat dipakai lagi pada iterasi yang sama, sehingga masalah berubah menjadi unbounded knapsack.

Waktu $O(nW)$ dan ruang $O(W)$ untuk nilai saja; rekonstruksi item biasanya memerlukan keputusan/tabel tambahan.
