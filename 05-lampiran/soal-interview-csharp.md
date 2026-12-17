# Bank soal interview DSA: C# (.NET 10)

> Kumpulan soal latihan terkurasi untuk Track C# 14 (.NET 10), lengkap dengan target kompleksitas, petunjuk pembuktian, dan jebakan runtime .NET.

← [Lampiran](README.md) · [Silabus](../SILABUS.md)

---

## Daftar soal latihan (12 soal)

| # | Masalah & Topik | Kesulitan | Target Waktu / Ruang | Petunjuk Pembuktian & Jebakan C# (.NET 10) |
|---|---|---|---|---|
| 1 | **Sliding Window Maximum** (Monotonic Deque) | Medium | $O(n)$ / $O(k)$ | Simpan indeks di array ring buffer; buang indeks di luar window dan elemen $\le$ dari belakang. |
| 2 | **LRU Cache** (Hash Map + Doubly Linked List) | Medium | $O(1)$ / $O(C)$ | Pakai `Dictionary<int, LinkedListNode<(int k, int v)>>` atau array node `struct` agar bebas alokasi GC. |
| 3 | **K-th Largest Element in Stream** (Min-Heap) | Easy | $O(\log k)$ / $O(k)$ | Gunakan `PriorityQueue<int, int>` bawaan .NET; jaga ukuran tepat $\le k$. |
| 4 | **Merge K Sorted Lists** (Heap / K-Way Merge) | Hard | $O(N \log k)$ / $O(k)$ | Masukkan head tiap list ke `PriorityQueue`; jangan alokasikan tuple baru berulang di hot loop. |
| 5 | **Subarray Sum Equals K** (Prefix Sum + Hash) | Medium | $O(n)$ / $O(n)$ | Pakai `long` untuk prefix sum jika elemen besar; gunakan `CollectionsMarshal.GetValueRefOrAddDefault`. |
| 6 | **Range Sum & Point Update** (Fenwick Tree) | Medium | $O(\log n)$ / $O(n)$ | Isolasi bit `i & -i` di atas `long[]`; hindari `int` overflow pada penjumlahan. |
| 7 | **0/1 Knapsack & Rekonstruksi Item** (DP) | Medium | $O(n W)$ / $O(W)$ | Untuk rekonstruksi item, simpan tabel `dp` 2D atau `byte[]` pilihan; validasi `W >= 0`. |
| 8 | **Course Schedule II** (Topological Sort) | Medium | $O(V + E)$ / $O(V + E)$ | Gunakan Kahn BFS dengan `Queue<int>`; periksa `visitedCount == numCourses` untuk siklus. |
| 9 | **Network Delay Time** (Dijkstra) | Medium | $O(E \log V)$ / $O(V)$ | Pakai `IndexedBinaryHeap` atau `PriorityQueue` dengan guard `d > dist[u]` (stale entry skip). |
| 10 | **Max Flow / Minimum Cut** (Dinic) | Hard | $O(V^2 E)$ / $O(V + E)$ | Gunakan `int[] ptr` (current arc optimization) agar DFS tidak mengulang edge buntu. |
| 11 | **Longest Common Substring / Pattern Count** (Suffix Array + LCP) | Hard | $O(n \log n)$ / $O(n)$ | Gunakan `ReadOnlySpan<char>` saat membandingkan sufiks agar bebas alokasi `string.Substring`. |
| 12 | **Zero-Allocation CSV / Log Parser** (`Span<char>`) | Medium | $O(n)$ / $O(1)$ | Gunakan `ReadOnlySpan<char>` + `IndexOf(',')` + `int.TryParse`, nol alokasi heap! |

---

## Checklist cepat sebelum submit di C#

- Gunakan `checked { ... }` saat menguji penjumlahan krusial jika rentang input mendekati `int.MaxValue`.
- Hindari `List.Contains` atau `LINQ .Count()` di dalam loop hot path; utamakan `Span<T>` dan `HashSet<T>`.
- Untuk comparator custom, gunakan `a.CompareTo(b)`, bukan `a - b` (rawan overflow).

---

← [Lampiran](README.md) · [Silabus](../SILABUS.md)
