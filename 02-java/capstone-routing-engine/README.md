# Capstone · Mini Network & Routing Engine

> **Track:** Java 25 (Maven) · Dibangun bertahap dalam 5 milestone (`M1`–`M5`)

Proyek akhir Track Java adalah membangun **Mini Network & Routing Engine** untuk menghitung rute tercepat, kapasitas aliran jaringan maksimum, dan tur pengiriman logistik berbasis algoritma graf klasik hingga aproksimasi NP-Hard.

---

## Peta milestone (`M1`–`M5`)

| Milestone | Dikerjakan setelah | Fase | Komponen & Algoritma yang Dibangun |
|---|---|---|---|
| **M1** | Bagian I | 2 | Representasi graf CSR (Compressed Sparse Row) + Indexed Binary Heap $O(\log V)$ |
| **M2** | Bagian III | 3 | Spatial Indexing & Segment Tree untuk query kepadatan segmen jalan dinamis |
| **M3** | Bagian IV | 4 | Dynamic Programming rute multi-stop berbatas waktu & Branch-and-Bound |
| **M4** | Bagian V | 5 | Dijkstra, A* dengan Landmark/Euclidean heuristic, Kruskal/Prim MST, & Dinic Max-Flow |
| **M5** | Bagian VII | 7 | Aproksimasi Metric TSP (2-Approx + 2-Opt), Parallel Batch Routing (`ForkJoinPool`), & benchmark JMH |

---

## Status implementasi

- **Milestone M1 (Selesai):** Implementasi tersedia di [kode/pom.xml](kode/pom.xml) mencakup `CsrGraph` kontigu (`int[]` / `long[]`), `IndexedBinaryHeap` dengan `pushOrDecrease` $O(\log V)$ serta `assertInvariants()`, dan fasad `RoutingEngineM1`.
- **Milestone M2 (Selesai):** Menambahkan `KdTree2D` untuk GPS nearest-neighbor snapping & bounding box range query, `RoadSegmentTree` (Lazy Segment Tree untuk pemantauan kepadatan total dan puncak koridor jalan), serta fasad `RoutingEngineM2`.
- **Milestone M3 (Selesai):** Menambahkan `MultiStopTimeWindowDp` (Bitmask DP rute berbatas jendela waktu $O(n^2 2^n)$ dengan rekonstruksi urutan), `BranchAndBoundRouter` (pemangkasan lower-bound tur multi-stop), serta fasad `RoutingEngineM3`.
- **Milestone M4 (Selesai):** Menambahkan `ShortestPathRouter` (Dijkstra dan A* Euclidean di atas `CsrGraph` + `IndexedBinaryHeap`), `NetworkBackboneMst` (Kruskal + DSU), `CorridorDinicMaxFlow` (Dinic Max-Flow + ekstraksi Min-Cut), serta fasad `RoutingEngineM4`.
- **Milestone M5 (Selesai):** Menambahkan `MetricTspApproximator` (2-Approx MST preorder + 2-Opt local search), `ParallelBatchRouter` (eksekusi batch Dijkstra paralel berbasis `ForkJoinPool`), serta fasad final `RoutingEngineM5` dengan runner micro-benchmark anti-DCE.

```powershell
Set-Location kode
.\mvnw.cmd -B test
```

```mermaid
flowchart LR
    G["Road / Network Graph (CSR)"] --> SP["Dijkstra / A* Shortest Path"]
    G --> MF["Dinic Max-Flow & Bottleneck"]
    G --> TSP["2-Approx TSP + 2-Opt Local Search"]
```

---

← [Track Java](../README.md) · [Silabus](../../SILABUS.md)
