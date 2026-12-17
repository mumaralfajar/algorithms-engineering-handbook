# P08 · Peta pola interview & terjemahan cepat antar tiga bahasa

> **Bagian:** 04 · Perbandingan · **Estimasi:** ±2 jam

Dalam wawancara teknik maupun pemecahan masalah algoritmik cepat, kemampuan memetakan **batas ukuran masukan ($n$)** ke **keluarga algoritma yang layak** serta menerjemahkan idiom antar C#, Java, dan TypeScript menghemat waktu berharga.

---

## Peta batas ukuran masukan ke kompleksitas target

| Batas $n$ | Kompleksitas Target | Kandidat Pola Algoritma |
|---|---|---|
| $n \le 20$ | $O(2^n \cdot n)$ / $O(n!)$ | Bitmask DP, Backtracking + pruning |
| $n \le 500$ | $O(n^3)$ | Floyd-Warshall, Matrix Multiplication, Interval DP |
| $n \le 5{.}000$ | $O(n^2)$ | 2D Dynamic Programming, graf padat |
| $n \le 2 \cdot 10^5$ | $O(n \log n)$ | Sorting, Binary Search on Answer, Heap, Segment Tree, Dijkstra, Kruskal |
| $n \ge 10^6$ | $O(n)$ / $O(\log n)$ | Two Pointers, Sliding Window, Monotonic Stack/Deque, Prefix Sum, KMP, DSU |

---

## Terjemahan cepat idiom lintas C#, Java & TypeScript

| Operasi | C# 14 | Java 25 | TypeScript 7 |
|---|---|---|---|
| **Sort array angka** | `Array.Sort(arr)` | `Arrays.sort(arr)` | `arr.sort((a, b) => a - b)` |
| **Sort custom desc** | `list.Sort((a, b) => b.CompareTo(a))` | `list.sort((a, b) => Integer.compare(b, a))` | `arr.sort((a, b) => b - a)` |
| **Min-Heap** | `new PriorityQueue<T, int>()` | `new PriorityQueue<>(Comparator.comparingInt(...))` | Implementasi `BinaryHeap` kustom |
| **BFS Queue** | `new Queue<int>()` | `new ArrayDeque<Integer>()` | Ring buffer / pointer `head++` pada array |
| **Overflow-safe 64-bit** | `long` (`checked { ... }`) | `long` (`Math.addExact`) | `bigint` (`0n`) |

```mermaid
flowchart TD
    Q1{"Apakah n <= 200.000?"} -->|Ya| Q2{"Apakah butuh urutan atau query rentang dinamis?"}
    Q1 -->|Tidak| R1["Cari solusi O(n) via Sliding Window / Hash Map / Monotonic Stack"]
    Q2 -->|Ya| R2["Gunakan Sort / Heap / Segment Tree / Binary Search O(n log n)"]
    Q2 -->|Tidak| R3["Gunakan DP / BFS / DFS sesuai struktur masalah"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Selalu nyatakan kompleksitas waktu dan ruang serta asumsi tipe bilangan (`int` vs `long`/`bigint`) sebelum menulis baris kode pertama agar terhindar dari bug overflow atau TLE.

> [!WARNING]
> **Jebakan:** Di Java `Comparator` (`(a, b) -> a - b`) dan C# (`(a, b) => a - b`), pengurangan dua `int` yang tandanya berlawanan dapat menyebabkan **integer overflow** dan merusak sifat transitive comparator! Selalu gunakan `Integer.compare(a, b)` di Java dan `a.CompareTo(b)` di C#.

---

← [P07 · Strategi memilih bahasa & struktur data untuk sistem berkinerja tinggi](../P07-memilih-bahasa-dan-struktur-data/README.md) · [Perbandingan](../README.md) · [Silabus](../../SILABUS.md)
