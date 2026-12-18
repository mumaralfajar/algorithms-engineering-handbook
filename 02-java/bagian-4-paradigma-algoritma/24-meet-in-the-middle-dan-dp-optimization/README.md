# Modul 24 · Meet-in-the-Middle & optimasi Divide-and-Conquer DP

> **Track:** Java (Java 25 / Maven) · **Bagian IV:** Paradigma perancangan algoritma · **Estimasi:** ±3 jam · **Prasyarat:** M19 · DP; M23 · Pencarian pada predikat monoton.

**Meet-in-the-Middle** memangkas kompleksitas himpunan bagian $O(2^n)$ menjadi $O(n \cdot 2^{n/2})$, sedangkan **Convex Hull Trick** (memakai `BigInteger` bebas overflow) dan **Divide-and-Conquer DP Optimization** memangkas transisi DP kuadratik $O(k n^2)$ menjadi $O(k n \log n)$.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membelah masalah eksponensial $O(2^n)$ menjadi $O(2^{n/2})$ dengan Meet-in-the-Middle.
2. Mengimplementasikan `MonotonicConvexHullTrick` dengan uji determinan `BigInteger`.
3. Menerapkan Divide-and-Conquer DP saat titik potong optimal $\text{opt}(k, i)$ monoton.

---

## 1. Alur optimasi DP kuadratik

```mermaid
flowchart LR
    DP["DP 2D: dp[k][i] = min_p(dp[k-1][p] + cost(p, i))"] --> MON{"opt(k, i) monoton menaik?"}
    MON -- "Ya" --> DNC["Divide-and-Conquer DP O(k n log n)"]
    MON -- "Tidak" --> LIN{"Transisi berbentuk m_p * x_i + b_p?"}
    LIN -- "Ya" --> CHT["Convex Hull Trick O(n)"]
    LIN -- "Tidak" --> NAIF["Pertahankan transisi umum O(k n^2)"]
```

---

## Implementasi & verifikasi

Implementasi tersedia pada project Maven mandiri [kode/pom.xml](kode/pom.xml):
- [DpOptimizations.java](kode/src/main/java/com/handbook/dsa/m24/DpOptimizations.java)
- [DpOptimizationsTest.java](kode/src/test/java/com/handbook/dsa/m24/DpOptimizationsTest.java)

```powershell
Set-Location kode
.\mvnw.cmd -B test
```

> [!IMPORTANT]
> **Di dunia nyata:** Analisis kriptografi modern memakai Meet-in-the-Middle, sedangkan segmentasi sinyal dan pemartisian batch data memakai Divide-and-Conquer DP.

> [!WARNING]
> **Jebakan:** Perkalian selisih gradien dan intercept pada Convex Hull Trick mudah melampaui `Long.MAX_VALUE`; selalu gunakan `BigInteger` pada uji silang determinan.

---

## Latihan

1. Buktikan bahwa fungsi biaya kuadrat memenuhi Quadrangle Inequality.
2. Tambahkan Li Chao Tree pada `DpOptimizations` untuk gradien tidak monoton.

## Ringkasan

- Meet-in-the-Middle membagi himpunan menjadi dua dan mencocokkan subset sums yang telah diurutkan.
- Convex Hull Trick mempercepat transisi linear dengan query garis, dengan syarat urutan slope/query sesuai struktur yang dipakai.
- Divide-and-Conquer DP memerlukan monotonisitas titik potong optimum; verifikasi prasyarat itu sebelum mengurangi ruang pencarian.

**Solusi latihan:** [Lihat pembahasan](solusi/README.md).

---

← [23 · Two pointers, sliding window & binary search on answer](../23-two-pointers-sliding-window-dan-binary-search/README.md) · [Bagian IV](../README.md) · [Silabus](../../../SILABUS.md) · [25 · Representasi graf, BFS, DFS & klasifikasi edge](../../bagian-5-graf-dan-network-flow/25-representasi-graf-bfs-dan-dfs/README.md) →
