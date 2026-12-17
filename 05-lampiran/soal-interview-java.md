# Bank soal interview DSA: Java 25

> Kumpulan soal latihan terkurasi untuk Track Java 25, lengkap dengan target kompleksitas, petunjuk pembuktian, dan jebakan runtime JVM.

← [Lampiran](README.md) · [Silabus](../SILABUS.md)

---

## Daftar soal latihan (12 soal)

| # | Masalah & Topik | Kesulitan | Target Waktu / Ruang | Petunjuk Pembuktian & Jebakan Java 25 |
|---|---|---|---|---|
| 1 | **Valid Parentheses & Next Greater Element** (Monotonic Stack) | Easy | $O(n)$ / $O(n)$ | Gunakan `ArrayDeque<Integer>`, **bukan** `java.util.Stack` (tersinkronisasi lambat!). |
| 2 | **Binary Tree Level Order & Zigzag** (BFS) | Medium | $O(n)$ / $O(n)$ | Gunakan `ArrayDeque` (hindari `LinkedList` yang mengalokasikan node wrapper tiap `offer`). |
| 3 | **Top K Frequent Elements** (Bucket / Min-Heap) | Medium | $O(n)$ atau $O(n \log k)$ | Gunakan `PriorityQueue` dengan `Comparator.comparingInt(...)`, jangan `a - b`. |
| 4 | **Median of Two Sorted Arrays** (Binary Search) | Hard | $O(\log \min(m, n))$ / $O(1)$ | Buktikan partisi kiri-kanan memenuhi `maxLeftX <= minRightY` dan `maxLeftY <= minRightX`. |
| 5 | **Count of Smaller Numbers After Self** (BIT / Merge Sort) | Hard | $O(n \log n)$ / $O(n)$ | Lakukan coordinate compression pada `int[]` lalu gunakan Fenwick Tree primitif. |
| 6 | **Edit Distance (Levenshtein)** (DP 2D / 1D) | Medium | $O(nm)$ / $O(\min(n, m))$ | Gunakan dua baris `int[]` atau 1D + `prevDiag`; akses `charAt` tanpa `toCharArray()` berulang. |
| 7 | **Word Ladder** (BFS Graf Implisit) | Hard | $O(N \cdot L^2)$ | Pakai `HashSet<String>` dan mutasi `char[]` lokal untuk men-generate tetangga 1-huruf. |
| 8 | **Minimum Spanning Tree** (Kruskal + DSU) | Medium | $O(E \log E)$ / $O(V)$ | Pakai `int[] parent` dan `int[] rank` primitif; hindari membuat `Integer[]` boxed. |
| 9 | **Shortest Path in Grid with Obstacles** (Dijkstra / A*) | Hard | $O(V \log V)$ / $O(V)$ | Encode state `(row, col, k)` ke `int` tunggal untuk array `int[] dist` tanpa boxing `Record` di heap. |
| 10 | **Maximum Bipartite Matching** (Dinic / Kuhn) | Hard | $O(E\sqrt{V})$ | Bangun graf kapasitas unit dengan `CsrGraph` atau array `int[]` paralel. |
| 11 | **Longest Repeating Substring** (Rolling Hash / Suffix Array) | Medium | $O(n \log n)$ | Gunakan `BigInteger` atau dual-modulus `long` (`1_000_000_007L`, `1_000_000_009L`) untuk hindari collision. |
| 12 | **Thread-Safe Lock-Free Stack** (`AtomicReference`) | Hard | $O(1)$ amortized CAS | Terapkan loop `compareAndSet` (Treiber Stack) tanpa `synchronized`. |

---

## Checklist cepat sebelum submit di Java

- Selalu gunakan `ArrayDeque` untuk Stack & Queue, serta `int[]`/`long[]` primitif daripada `ArrayList<Integer>` di hot loop.
- Hati-hati terhadap `-Xlint:all` dan integer overflow: gunakan `Math.addExact` / `Integer.compare` / `Long.compare`.
- Ingat `Arrays.sort(int[])` menggunakan Dual-Pivot Quicksort (tidak stabil), sedangkan `List.sort` menggunakan TimSort (stabil).

---

← [Lampiran](README.md) · [Silabus](../SILABUS.md)
