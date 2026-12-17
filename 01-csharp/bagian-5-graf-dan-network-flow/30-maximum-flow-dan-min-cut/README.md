# Modul 30 · Maximum flow & min-cut: Ford-Fulkerson, Edmonds-Karp & Dinic

> **Track:** C# (C# 14 / .NET 10) · **Bagian V:** Algoritma graf & network flow · **Estimasi:** ±5 jam · **Status:** Selesai

Teorema Max-Flow Min-Cut menyatakan bahwa nilai aliran maksimum dari source $s$ ke sink $t$ pada jaringan berkapasitas selalu sama persis dengan kapasitas minimum suatu $(S, T)$-cut yang memisahkan $s$ dan $t$. Pada residual network, setiap aliran yang dikirim pada edge maju membuka kapasitas mundur agar algoritma dapat mengoreksi keputusan aliran sebelumnya.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Membangun residual network dengan pasangan edge maju-mundur serta membuktikan Teorema Max-Flow Min-Cut.
2. Mengimplementasikan Edmonds-Karp ($O(VE^2)$) dan Dinic dengan Level Graph, Blocking Flow, serta current-arc pointer ($O(V^2 E)$).
3. Mereduksi masalah Maximum Bipartite Matching ke jaringan aliran berkapasitas satuan yang diselesaikan Dinic dalam $O(E \sqrt{V})$.

---

## Edmonds-Karp vs Dinic

| Algoritma | Strategi Augmentasi | Kompleksitas Umum | Unit-Capacity / Bipartite |
|---|---|---|---|
| Edmonds-Karp | BFS satu lintasan terpendek per iterasi | $O(VE^2)$ | $O(VE^2)$ |
| Dinic | Level Graph (BFS) + Blocking Flow (DFS + `_ptr`) | $O(V^2 E)$ | $O(E \sqrt{V})$ |

```mermaid
flowchart TD
    G{"Apakah jaringan berukuran kecil dengan kapasitas bulat kecil?"}
    G -- "Ya" --> EK["Edmonds-Karp BFS O(V E^2) cukup ringkas"]
    G -- "Tidak" --> BP{"Apakah graf berupa Bipartite Matching atau berkapasitas besar?"}
    BP -- "Ya" --> DN["Dinic Level Graph + Blocking Flow dengan current-arc"]
    BP -- "Tidak" --> DN
```

> [!IMPORTANT]
> **Di dunia nyata:** Penjadwalan bandwidth jaringan data center, penugasan kurir dan armada (bipartite matching), serta segmentasi citra (Graph Cut / Min-Cut) bertumpu pada Dinic dan Push-Relabel.

> [!WARNING]
> **Jebakan:** Tanpa current-arc pointer (`_ptr[u]++`) pada DFS Dinic, DFS dapat berulang kali mengunjungi edge yang sudah jenuh atau buntu dalam fase yang sama sehingga kompleksitasnya jatuh ke eksponensial alih-alih $O(V^2 E)$.

---

## Implementasi & kompleksitas

Implementasi tersedia di [kode/src/NetworkFlowLab/NetworkFlowAlgorithms.cs](kode/src/NetworkFlowLab/NetworkFlowAlgorithms.cs) dan diuji pada [kode/tests/NetworkFlowLab.Tests/NetworkFlowTests.cs](kode/tests/NetworkFlowLab.Tests/NetworkFlowTests.cs).

```powershell
Set-Location kode
dotnet test -c Release
```

---

## Ringkasan

- Saat tidak ada lagi augmenting path pada residual network, himpunan simpul yang masih terjangkau dari `source` membentuk sisi-$S$ dari Minimum Cut.
- Dinic hanya memajukan aliran sepanjang edge dengan `level[v] == level[u] + 1`, menjaga jarak residual meningkat ketat antar-fase.

---

← [29 · All-pairs shortest paths: Floyd-Warshall & Johnson](../29-all-pairs-shortest-paths/README.md) · [Bagian V](../README.md) · [Silabus](../../../SILABUS.md) · [31 · String matching: Rabin-Karp, KMP & Z-Algorithm](../../bagian-6-string-geometri-dan-probabilistik/31-string-matching-kmp-z-rabin-karp/README.md) →
