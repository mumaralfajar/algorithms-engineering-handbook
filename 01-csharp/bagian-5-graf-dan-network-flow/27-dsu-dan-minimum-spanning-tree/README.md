# Modul 27 · Disjoint Set Union (O(alpha(n))) & Minimum Spanning Tree

> **Track:** C# (C# 14 / .NET 10) · **Bagian V:** Algoritma graf & network flow · **Estimasi:** ±4 jam · **Status:** Selesai · **Prasyarat:** M25 dan konsep edge berbobot serta struktur pohon.

Disjoint Set Union (DSU) mengelola partisi himpunan saling lepas dengan operasi `Find` dan `Union` dalam kompleksitas amortisasi $O(\alpha(n))$—di mana $\alpha(n) \le 4$ untuk seluruh ukuran input praktis. Bersama Teorema Cut Property, DSU menjadi fondasi algoritma Kruskal untuk membangun Minimum Spanning Tree (MST).

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Mengimplementasikan DSU dengan Union by Rank dan Path Compression iteratif beserta `AssertInvariants()`.
2. Membuktikan kebenaran Kruskal dan Prim melalui Cut Property pada graf berbobot tak-berarah.
3. Membandingkan kapan Kruskal ($O(E \log E)$) lebih unggul daripada Prim dengan Binary Heap ($O((V + E) \log V)$).

---

## Teorema Cut Property & perbandingan MST

**Cut Property:** Untuk setiap partisi simpul $(S, V \setminus S)$ yang tidak memotong edge mana pun pada sebagian himpunan aman $A \subseteq \text{MST}$, edge dengan bobot paling ringan yang menyeberangi cut $(S, V \setminus S)$ pasti aman ditambahkan ke $A$.

| Algoritma | Struktur Data Utama | Kompleksitas | Paling Cocok Untuk |
|---|---|---|---|
| Kruskal | Array edge terurut + DSU | $O(E \log E)$ | Graf sparse & daftar edge siap pakai |
| Prim | Adjacency list + `PriorityQueue` | $O((V + E) \log V)$ | Graf cukup padat |

```mermaid
flowchart TD
    M{"Apakah graf sudah berupa daftar edge terpisah dan sparse?"}
    M -- "Ya" --> KR["Kruskal + DSU O(E log E)"]
    M -- "Tidak" --> PR{"Apakah perlu menumbuhkan pohon dari satu simpul awal?"}
    PR -- "Ya" --> PM["Prim + PriorityQueue O((V + E) log V)"]
    PR -- "Tidak" --> KR
```

> [!IMPORTANT]
> **Di dunia nyata:** Perancangan topologi kabel jaringan, clustering berbasis jarak (Single-Linkage Hierarchical Clustering identik dengan menghentikan Kruskal lebih awal), dan deteksi konektivitas dinamis pada mesin graf memanfaatkan DSU dan MST.

> [!WARNING]
> **Jebakan:** Jika Anda melakukan Path Compression rekursif pada rantai yang sangat panjang sebelum terkompresi, call stack bisa membengkak. Gunakan Path Compression dua-lintasan iteratif (`while` mencari root lalu `while` meratakan pointer ke root) agar 100% bebas stack overflow.

---

## Implementasi & kompleksitas

Implementasi tersedia di [kode/src/MstDsuLab/MstDsuAlgorithms.cs](kode/src/MstDsuLab/MstDsuAlgorithms.cs) dan diuji pada [kode/tests/MstDsuLab.Tests/MstDsuTests.cs](kode/tests/MstDsuLab.Tests/MstDsuTests.cs).

```powershell
Set-Location kode
dotnet test -c Release
```

---

## Bukti dan analisis

Union-by-rank membatasi tinggi pohon DSU ke O(log V); bersama path compression, amortisasi operasi menjadi O(α(V)). Kruskal aman karena cut property: edge ringan minimum yang menghubungkan dua komponen berbeda dapat dimasukkan ke MST. DSU mengidentifikasi tepat apakah edge menutup siklus.

Rujukan teknis: [Disjoint Set Union](https://cp-algorithms.com/data_structures/disjoint_set_union.html) dan [algoritma Kruskal untuk MST](https://cp-algorithms.com/graph/mst_kruskal.html).

## Latihan

1. Untuk edge berbobot `(0,1,1),(1,2,2),(0,2,3),(2,3,4)`, jalankan Kruskal dan hitung bobot MST.
2. Mengapa `(0,2)` dilewati setelah dua edge pertama diterima?

[Solusi lengkap dan pembahasan langkah demi langkah](solusi/README.md).

---

## Ringkasan

- Union by Rank menjaga tinggi pohon tetap $O(\log n)$, dan Path Compression meratakan lintasan pencarian menuju root sehingga biaya amortisasi per operasi adalah $O(\alpha(n))$.
- Kruskal dan Prim dapat menghasilkan struktur edge berbeda saat terdapat bobot kembar, namun total bobot MST selalu sama persis.

---

← [26 · Topological sort, SCC (Kosaraju/Tarjan) & articulation points](../26-topological-sort-dan-scc/README.md) · [Bagian V](../README.md) · [Silabus](../../../SILABUS.md) · [28 · Single-source shortest paths: Bellman-Ford, Dijkstra & A*](../28-single-source-shortest-paths/README.md) →
