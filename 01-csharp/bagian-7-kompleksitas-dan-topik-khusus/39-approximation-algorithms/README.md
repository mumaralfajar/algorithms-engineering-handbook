# Modul 39 · Approximation algorithms, rasio aproksimasi & FPTAS

> **Track:** C# (C# 14 / .NET 10) · **Bagian VII:** Teori kompleksitas & optimasi runtime · **Estimasi:** ±4 jam · **Status:** Selesai · **Prasyarat:** M19 (dynamic programming), M21 (greedy) dan definisi optimum.

Ketika suatu masalah optimasi terbukti NP-Hard, kita mencari algoritma polinomial yang menjamin solusi selalu berada dalam faktor $\rho$ dari solusi optimal ($\text{Cost} \le \rho \cdot \text{OPT}$ untuk minimasi, atau $\text{Val} \ge (1 - \varepsilon) \cdot \text{OPT}$ untuk FPTAS maksimasi).

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Membuktikan batas 2-approximation pada Vertex Cover berbasis maximal matching.
2. Mengimplementasikan Metric TSP 2-approximation (MST + Preorder Walk) dan memahami peningkatan Christofides 1.5-approximation.
3. Membangun FPTAS (Fully Polynomial-Time Approximation Scheme) untuk 0/1 Knapsack dalam $O(n^3 / \varepsilon)$.

---

## Tiga skema aproksimasi klasik

| Masalah | Algoritma | Jaminan Rasio | Kompleksitas |
|---|---|---|---|
| Vertex Cover | Maximal Matching (ambil kedua ujung) | $2 \cdot \text{OPT}$ | $O(V + E)$ |
| Metric TSP | Prim MST + Preorder DFS | $2 \cdot \text{OPT}$ (Christofides: $1.5 \cdot \text{OPT}$) | $O(V^2)$ |
| 0/1 Knapsack | FPTAS Value Scaling + DP nilai | $(1 - \varepsilon) \cdot \text{OPT}$ | $O(n^3 / \varepsilon)$ |

```mermaid
flowchart TD
    Q{"Apakah masalah NP-Hard memerlukan jaminan kualitas matematis?"}
    Q -- "Ya" --> F{"Apakah toleransi error epsilon dapat diatur polinomial?"}
    F -- "Ya" --> FPTAS["Gunakan FPTAS (mis. Value Scaling pada Knapsack)"]
    F -- "Tidak" --> CONST["Gunakan Constant-Factor Approx (2-Approx VC / Metric TSP)"]
    Q -- "Tidak" --> HEUR["Gunakan Heuristik atau Local Search (2-Opt)"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Perencanaan rute kurir (Metric TSP / Christofides), alokasi kapasitas cloud (Bin Packing approximation), dan pemilihan iklan/portofolio beranggaran besar memakai skema aproksimasi ketika solver eksak terlalu lambat.

> [!WARNING]
> **Jebakan:** Jaminan $2 \cdot \text{OPT}$ pada Metric TSP hanya berlaku jika jarak memenuhi ketaksamaan segitiga ($d(u, w) \le d(u, v) + d(v, w)$). Tanpa ketaksamaan segitiga (General TSP), tidak ada algoritma polinomial dengan rasio aproksimasi konstan apa pun kecuali $\mathbf{P} = \mathbf{NP}$.

---

## Implementasi & kompleksitas

Implementasi tersedia di [ApproximationAlgorithms.cs](kode/src/ApproximationLab/ApproximationAlgorithms.cs) dan diuji pada [ApproximationTests.cs](kode/tests/ApproximationLab.Tests/ApproximationTests.cs).

```powershell
Set-Location kode
dotnet test -c Release
```

---

## Bukti dan analisis

Untuk maximal matching M, setiap edge matching memerlukan endpoint berbeda untuk menutupnya, maka OPT≥|M|. Memilih kedua endpoint tiap edge menutup semua edge: edge yang tak tertutup dapat ditambahkan ke M, bertentangan dengan maximality. Jadi cover berukuran 2|M|≤2OPT.

Rujukan teknis: [Introduction to Algorithms (MIT Press), approximation algorithms](https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/).

## Latihan

1. Pada path `1-2-3-4`, ambil matching `{(1,2),(3,4)}`; hasil cover dan rasio terhadap optimum?
2. Mengapa FPTAS menskalakan nilai tetapi tetap menjaga feasibility knapsack?

[Solusi lengkap dan pembahasan langkah demi langkah](solusi/README.md).

---

## Ringkasan

- Maximal matching menjamin $|M| \le \text{OPT}$ karena setiap edge di $M$ saling lepas dan memerlukan minimal 1 vertex cover; mengambil kedua ujung menghasilkan $2|M| \le 2 \cdot \text{OPT}$.
- FPTAS menukar ketepatan nilai dengan penskalaan $K = \varepsilon v_{\max} / n$ agar tabel DP berukuran polinomial terhadap $n$ dan $1/\varepsilon$.

---

← [38 · NP-Completeness & reduksi polinomial formal](../38-np-completeness-dan-reduksi/README.md) · [Bagian VII](../README.md) · [Silabus](../../../SILABUS.md) · [40 · Randomized (Las Vegas vs Monte Carlo) & online algorithms](../40-randomized-dan-online-algorithms/README.md) →
