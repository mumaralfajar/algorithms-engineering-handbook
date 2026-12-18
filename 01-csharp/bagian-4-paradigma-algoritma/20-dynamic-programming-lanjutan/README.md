# Modul 20 · DP lanjutan: interval, tree, bitmask & digit DP

> **Track:** C# (C# 14 / .NET 10) · **Bagian IV:** Paradigma perancangan algoritma · **Estimasi:** ±4 jam · **Prasyarat:** Modul 19 (konsep dan implementasi sebelumnya pada track ini).

Ketika state DP tidak lagi berupa indeks linear tunggal $(i, c)$, kita memodelkan ruang keadaan ke dalam rentang sub-interval, struktur pohon, himpunan bagian bitmask, maupun digit desimal. Modul ini membedah empat pola DP lanjutan terpenting beserta implementasi dan verifikasi oracle-nya.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Menyusun transisi **Interval DP** $\text{dp}[i][j]$ pada Matrix Chain Multiplication dalam $\Theta(n^3)$.
2. Menerapkan **Tree DP & Rerooting** untuk menghitung agregat seluruh akar dalam $\Theta(n)$.
3. Memangkas kompleksitas TSP dari $O(n!)$ menjadi $O(n^2 2^n)$ lewat **Bitmask DP** (Held-Karp) dan menghitung batasan angka dengan **Digit DP**.

---

## 1. Interval DP, Tree DP rerooting & Bitmask TSP

- **Interval DP (`MatrixChainOrder`):** Menghitung urutan perkalian berantai berdasarkan panjang interval `len = 2..m` sehingga subproblem $[i, k]$ dan $[k+1, j]$ selalu siap sebelum $[i, j]$.
- **Tree DP + Rerooting (`SumOfDistancesInTree`):** DFS pertama menghitung ukuran subpohon `count[u]` dan jarak dari akar `0`. Saat akar digeser dari `u` ke anaknya `v`, sebanyak `count[v]` simpul mendekat $1$ langkah dan `n - count[v]` simpul menjauh $1$ langkah:

$$
\text{ans}[v] = \text{ans}[u] - \text{count}[v] + (n - \text{count}[v])
$$

- **Bitmask TSP (`HeldKarpTsp`):** State $\text{dp}[\text{mask}][u]$ menyimpan biaya minimum mengunjungi himpunan simpul `mask` yang berakhir di $u$, menurunkan waktu dari $O(n!)$ menjadi $O(n^2 2^n)$.
- **Digit DP (`CountNumbersWithDigitSum`):** Menggunakan flag `tight` untuk membatasi digit berikutnya agar tidak melampaui prefix batas atas `upper`.

```mermaid
flowchart LR
    P["Pilih model state DP lanjutan"] --> I{"Berbasis rentang [i, j]?"}
    I -- "Ya" --> INT["Interval DP O(n^3)"]
    I -- "Tidak" --> T{"Pada struktur pohon?"}
    T -- "Ya" --> TR["Tree DP + Rerooting O(n)"]
    T -- "Tidak" --> BM["Bitmask DP O(n^2 2^n) / Digit DP"]
```

---

## Implementasi & verifikasi

Implementasi tersedia pada project mandiri [kode/AdvancedDpLab.slnx](kode/AdvancedDpLab.slnx):
- [kode/src/AdvancedDpLab/AdvancedDp.cs](kode/src/AdvancedDpLab/AdvancedDp.cs): `MatrixChainOrder`, `SumOfDistancesInTree`, `HeldKarpTsp`, dan `CountNumbersWithDigitSum`.
- [kode/tests/AdvancedDpLab.Tests/AdvancedDpTests.cs](kode/tests/AdvancedDpLab.Tests/AdvancedDpTests.cs): uji contoh CLRS (`15125`), oracle BFS $O(n^2)$ untuk rerooting, oracle permutasi TSP, dan oracle brute-force Digit DP.

```powershell
Set-Location kode
dotnet test -c Release
```

> [!IMPORTANT]
> **Di dunia nyata:** Interval DP dipakai pada query optimizer basis data relasional (menentukan urutan join terbaik), sedangkan Bitmask DP menjadi solver eksak untuk rute pengiriman kecil ($n \le 20$) sebelum beralih ke aproksimasi.

> [!WARNING]
> **Jebakan:** Pada Bitmask DP, alokasi `dp[1 << n, n]` tumbuh eksponensial terhadap memori: untuk $n = 22$, `2^22 * 22 * 8` byte sudah mendekati $738\text{ MB}$. Pastikan $n \le 20$ sebelum memakai Bitmask DP penuh.

---

## Latihan

[Pembahasan dan solusi bekerja](solusi/README.md).

1. Hitung pengurangan memori dan waktu pada $n = 15$ antara permutasi $15!$ dibanding Held-Karp $15^2 \cdot 2^{15}$.
2. Modifikasi `MatrixChainOrder` agar mengembalikan string tanda kurung optimal, misalnya `((A1(A2A3))((A4A5)A6))`.

## Ringkasan

- Interval DP mengisi submasalah dari interval pendek ke panjang; keputusan split menyimpan biaya minimum dan titik pemisah.
- Tree DP menggabungkan nilai subtree, sedangkan rerooting menghitung jawaban semua akar dengan meneruskan kontribusi luar subtree.
- Held–Karp TSP memakai state `(mask, endpoint)` dan transisi ke subset yang lebih kecil, berbiaya $O(n^2 2^n)$ waktu dan $O(n2^n)$ ruang.
- Pilih representasi state yang hanya menyimpan informasi yang diperlukan untuk transisi dan rekonstruksi.

---

← [19 · Dynamic Programming: optimal substructure & memoization vs tabulation](../19-dynamic-programming-dasar/README.md) · [Bagian IV](../README.md) · [Silabus](../../../SILABUS.md) · [21 · Greedy algorithms & pengantar teori matroid](../21-greedy-dan-teori-matroid/README.md) →
