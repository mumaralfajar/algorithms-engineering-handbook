# Pembahasan latihan · Modul 20

## 1. State Held-Karp untuk $n=16$

Pada representasi lazim `dp[mask][last]`, jumlah slot yang dialokasikan adalah $2^n n = 65.536 \cdot 16=1.048.576$. Untuk tur yang menetapkan kota 0 sebagai awal, hanya mask yang memuat kota 0 dan endpoint bukan kota 0 yang dibutuhkan: $(n-1)2^{n-2}=15\cdot16.384=245.760$ state reachable. Kompleksitas transisi tetap $O(n^2 2^n)$; memori $O(n2^n)$.

## 2. Rekonstruksi tanda kurung optimal

Saat menghitung `dp[i][j]`, simpan indeks pemisah `split[i][j]=k` yang meminimalkan
`dp[i][k] + dp[k+1][j] + p[i-1]*p[k]*p[j]`.
Untuk mencetak, rekursif pada kedua rentang dan bungkus hasilnya dengan `(...)`; kasus dasar satu matriks mencetak `A_i`. Dengan split tersimpan, pencetakan memerlukan $O(n)$ waktu untuk menghasilkan string, setelah DP interval $O(n^3)$ waktu dan $O(n^2)$ ruang selesai.
