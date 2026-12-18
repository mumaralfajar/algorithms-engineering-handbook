# Modul 24 · Meet-in-the-Middle & optimasi Divide-and-Conquer DP

> **Track:** C# (C# 14 / .NET 10) · **Bagian IV:** Paradigma perancangan algoritma · **Estimasi:** ±3 jam · **Prasyarat:** Modul 23 (konsep dan implementasi sebelumnya pada track ini).

Ketika ruang eksponensial $O(2^n)$ terlalu besar untuk $n = 40$, **Meet-in-the-Middle** membelah himpunan menjadi dua bagian berukuran $n/2$ sehingga kompleksitas turun drastis ke $O(n \cdot 2^{n/2})$. Sementara itu, pada DP dua dimensi $\text{dp}[k][i]$ berbiaya $O(k n^2)$, sifat monotonisitas titik potong optimal dan struktur konveks memungkinkan **Convex Hull Trick** maupun **Divide-and-Conquer DP Optimization** menurunkannya ke $O(k n \log n)$ atau $O(k n)$.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membelah masalah eksponensial $O(2^n)$ menjadi $O(2^{n/2})$ dengan Meet-in-the-Middle dan Two Pointers.
2. Mengimplementasikan **Monotonic Convex Hull Trick** dengan aritmetika `Int128` bebas overflow.
3. Menerapkan **Divide-and-Conquer DP Optimization** ketika titik potong optimal $\text{opt}(k, i)$ bersifat monoton ($\text{opt}(k, i) \le \text{opt}(k, i+1)$).

---

## 1. Meet-in-the-Middle & Convex Hull Trick

- **Meet-in-the-Middle:** Untuk $n = 40$, $2^{40} \approx 10^{12}$ mustahil dievaluasi, tetapi $2^{20} \approx 10^6$ sangat ringan. Setelah mengurutkan daftar jumlah sub-himpunan kiri dan kanan, Two Pointers mencari pasangan $(l + r \le \text{limit})$ maksimal dalam waktu linear terhadap $2^{n/2}$.
- **Convex Hull Trick (CHT):** Memelihara amplop bawah dari garis $y = m_j x + b_j$. Ketika garis $l_1, l_2, l_3$ memiliki gradien menurun, $l_2$ dibuang jika absis perpotongan $(l_1, l_3)$ berada di kiri $(l_1, l_2)$. Menggunakan `Int128` pada uji silang $(b_3 - b_1)(m_1 - m_2) \le (b_2 - l_1.B)(m_1 - m_3)$ menghindari overflow `long`.

```mermaid
flowchart LR
    DP["DP 2D: dp[k][i] = min_p(dp[k-1][p] + cost(p, i))"] --> MON{"opt(k, i) monoton menaik?"}
    MON -- "Ya" --> DNC["Divide-and-Conquer DP O(k n log n)"]
    MON -- "Tidak" --> LIN{"Transisi berbentuk m_p * x_i + b_p?"}
    LIN -- "Ya" --> CHT["Convex Hull Trick O(n log n) / O(n)"]
    LIN -- "Tidak" --> NAIF["Pertahankan transisi umum O(k n^2)"]
```

---

## Implementasi & verifikasi

Implementasi tersedia pada project mandiri [kode/DpOptimizationLab.slnx](kode/DpOptimizationLab.slnx):
- [kode/src/DpOptimizationLab/DpOptimizationLab.cs](kode/src/DpOptimizationLab/DpOptimizationLab.cs): `MeetInTheMiddleMaxSubsetSum`, `MonotonicConvexHullTrick`, dan `PartitionArrayMinSquaredSum`.
- [kode/tests/DpOptimizationLab.Tests/DpOptimizationTests.cs](kode/tests/DpOptimizationLab.Tests/DpOptimizationTests.cs): differential oracle terhadap brute-force $O(2^n)$, linear envelope CHT $O(n^2)$, dan DP naif $O(k n^2)$.

```powershell
Set-Location kode
dotnet test -c Release
```

> [!IMPORTANT]
> **Di dunia nyata:** Meet-in-the-Middle dipakai dalam analisis kriptografi (memangkas serangan brute-force Double-DES dari $2^{112}$ ke $2^{57}$), sedangkan Divide-and-Conquer DP dan CHT dipakai pada segmentasi sinyal optimal dan penjadwalan batch komputasi.

> [!WARNING]
> **Jebakan:** Menggunakan `double` atau `long` biasa pada perkalian silang determinan Convex Hull Trick sering memicu silent overflow atau galat presisi floating-point. Selalu pakai `Int128` di C# atau `BigInteger` di Java.

---

## Latihan

[Pembahasan dan solusi bekerja](solusi/README.md).

1. Buktikan bahwa fungsi biaya kuadrat $C(l, r) = (\sum_{i=l}^{r-1} a_i)^2$ memenuhi Quadrangle Inequality, sehingga $\text{opt}(k, i)$ pasti monoton.
2. Perluas `MonotonicConvexHullTrick` dengan Li Chao Tree agar mendukung penyisipan gradien sembarang (tidak monoton).

## Ringkasan

- Meet-in-the-middle membagi pilihan menjadi dua bagian, mengenumerasi subset masing-masing, lalu menggabungkan pasangan dalam waktu sekitar $O(2^{n/2})$ per sisi.
- Convex Hull Trick mempercepat transisi DP yang merupakan minimum/maksimum dari garis; hull monoton dapat memakai deque.
- Li Chao Tree mendukung garis dalam urutan sembarang dengan query dan insert $O(\log C)$ pada domain koordinat diskret atau terbatas.
- Optimasi divide-and-conquer DP memerlukan kondisi biaya dan monotonisitas argmin; buktikan asumsi sebelum mengganti pencarian split penuh.

---

← [23 · Two pointers, sliding window & binary search on answer](../23-two-pointers-sliding-window-dan-binary-search/README.md) · [Bagian IV](../README.md) · [Silabus](../../../SILABUS.md) · [25 · Representasi graf, BFS, DFS & klasifikasi edge](../../bagian-5-graf-dan-network-flow/25-representasi-graf-bfs-dan-dfs/README.md) →
