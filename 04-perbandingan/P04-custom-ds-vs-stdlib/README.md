# P04 · Implementasi custom vs standard library (Heap, BST, Hash Table)

> **Bagian:** 04 · Perbandingan · **Estimasi:** ±2 jam

Engineering yang matang bukan berarti selalu menulis struktur data dari nol, tetapi tahu persis **kapan standard library sudah optimal** dan **kapan kontrak asimtotik atau memori menuntut implementasi kustom**.

---

## Matriks keputusan: Custom vs Standard Library

| Kasus Penggunaan | Rekomendasi | Alasan Teknis & Matematis |
|---|---|---|
| **Hash Map umum** | **Stdlib** (`Dictionary`, `HashMap`, `Map`) | Sudah teruji, memiliki anti-DoS collision / treeification |
| **Hash Table ultra-padat / cache-critical** | **Custom** (Robin Hood / Flat Open Addressing) | Menghindari pointer chasing node & objek `Entry` |
| **Dijkstra / A* dengan Decrease-Key ketat** | **Custom** (`IndexedBinaryHeap`) | `PriorityQueue` stdlib tidak mendukung `decreaseKey` $O(\log V)$ (harus lazy-deletion) |
| **Order Statistics ($k$-th element / Rank)** | **Custom** (Order-Statistic Tree / Fenwick) | `SortedDictionary` & `TreeMap` tidak menyimpan `subtreeSize` |
| **Range Query + Range Update** | **Custom** (Segment Tree / Lazy Fenwick) | Tidak tersedia di standard library mana pun |
| **Heap / Balanced BST / Deque di TypeScript** | **Custom** | Standard library JS/TS tidak menyediakan Heap, RB-Tree, maupun Deque $O(1)$ |

```mermaid
flowchart TD
    Q1{"Apakah standard library menyediakan operasi yang dibutuhkan dalam kompleksitas target?"} -->|Ya| Q2{"Apakah profiling menunjukkan bottleneck boxing / GC?"}
    Q1 -->|Tidak| R1["Bangun struktur data kustom dengan invariant test"]
    Q2 -->|Tidak| R2["Gunakan standard library (lebih aman dan mudah dirawat)"]
    Q2 -->|Ya| R3["Optimalkan dengan struktur data primitif / flat kustom"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Di Capstone `Mini Network & Routing Engine` (Java), kita membangun `IndexedBinaryHeap` dan `CsrGraph` kustom karena lazy-deletion pada `PriorityQueue<Node>` mengalokasikan ratusan ribu objek wrapper sementara di hot loop Dijkstra/A*.

> [!WARNING]
> **Jebakan:** Menulis implementasi kustom tanpa **invariant verifier** (`assertInvariants()`) dan **differential oracle test** terhadap standard library sangat berisiko menyembunyikan bug rotasi pohon atau indeks heap di kasus batas.

---

← [P03 · Cache locality, array layout & dampak GC terhadap constant factor](../P03-cache-locality-dan-gc/README.md) · [Perbandingan](../README.md) · [Silabus](../../SILABUS.md) · [P05 · Benchmark empiris kompleksitas & verifikasi rasio pertumbuhan](../P05-benchmark-empiris-lintas-runtime/README.md) →
