# Tabel kompleksitas master (struktur data & algoritma)

> Referensi cepat kompleksitas waktu dan ruang seluruh struktur data dan algoritma inti di handbook ini.

← [Lampiran](README.md) · [Silabus](../SILABUS.md)

---

## 1. Struktur data linear & hashing

| Struktur Data | Akses / Lookup | Insersi | Penghapusan | Ruang | Catatan |
|---|---|---|---|---|---|
| **Static Array / TypedArray** | $O(1)$ | — | — | $O(n)$ | Kontigu, cache locality terbaik |
| **Dynamic Array** | $O(1)$ | $O(1)$ amortized | $O(n)$ tengah / $O(1)$ akhir | $O(n)$ | Worst-case resize $O(n)$ |
| **Linked List (Doubly)** | $O(n)$ | $O(1)$ dengan pointer | $O(1)$ dengan pointer | $O(n)$ | Cache miss tinggi per node |
| **Skip List** | $O(\log n)$ ekspektasi | $O(\log n)$ ekspektasi | $O(\log n)$ ekspektasi | $O(n)$ ekspektasi | Versi concurrent/lock-free memerlukan algoritma khusus |
| **Stack / Queue (Ring Buffer)** | $O(1)$ ujung | $O(1)$ amortized | $O(1)$ | $O(n)$ | Hindari `Array.shift()` $O(n)$ |
| **Hash Table (Open Addressing / Chaining)** | $O(1)$ ekspektasi pada asumsi hashing/load factor | $O(1)$ amortized ekspektasi | $O(1)$ ekspektasi | $O(n)$ | Worst-case tetap $O(n)$; universal hashing memberi ekspektasi untuk kunci tetap, bukan jaminan worst-case |

---

## 2. Pohon, heap & range query

| Struktur Data | Pencarian / Query | Update / Insersi | Ruang | Catatan |
|---|---|---|---|---|
| **AVL Tree / Red-Black Tree** | $O(\log n)$ | $O(\log n)$ | $O(n)$ | AVL lebih ketat tinggi; RB lebih cepat rotasi |
| **Order-Statistic Tree** | $O(\log n)$ (`select`/`rank`) | $O(\log n)$ | $O(n)$ | Menyimpan `subtreeSize` |
| **B-Tree / B+Tree (order $t$)** | $O(\log_t n)$ disk I/O | $O(\log_t n)$ disk I/O | $O(n)$ | B+Tree daun tertaut untuk range scan |
| **Binary Heap / Indexed Heap** | $O(1)$ peek min/max | $O(\log n)$ + `decreaseKey` | $O(n)$ | Build-heap $O(n)$ bottom-up |
| **Segment Tree (Lazy)** | $O(\log n)$ | $O(\log n)$ range update | $O(n)$ ($4n$) | Mendukung monoid umum |
| **Fenwick Tree (BIT)** | $O(\log n)$ prefix | $O(\log n)$ point update | $O(n)$ | Konstanta kecil via `x & -x` |
| **Trie / Compressed Radix Tree** | $O(L)$ | $O(L)$ | $O(\sum L)$ | $L$ = panjang kunci/kata |

---

## 3. Sorting & order statistics

| Algoritma | Best | Average | Worst | Ruang Tambahan | Stabil? |
|---|---|---|---|---|---|
| **Insertion Sort** | $O(n)$ | $O(n^2)$ | $O(n^2)$ | $O(1)$ | Ya |
| **Merge Sort / TimSort** | $O(n \log n)$ / $O(n)$ | $O(n \log n)$ | $O(n \log n)$ | $O(n)$ | Ya |
| **Quicksort (Randomized)** | $O(n \log n)$ | $O(n \log n)$ | $O(n^2)$ | $O(\log n)$ | Tidak |
| **IntroSort** | $O(n \log n)$ | $O(n \log n)$ | $O(n \log n)$ | $O(\log n)$ | Tidak |
| **Heap Sort** | $O(n \log n)$ | $O(n \log n)$ | $O(n \log n)$ | $O(1)$ | Tidak |
| **Counting / Radix Sort** | $O(n + k)$ | $O(d(n + b))$ | $O(d(n + b))$ | $O(n + b)$ | Ya |
| **Quickselect** | $O(n)$ | $O(n)$ ekspektasi | $O(n^2)$ | $O(1)$ | — |
| **Median-of-Medians** | $O(n)$ | $O(n)$ | $O(n)$ | $O(\log n)$ | — |

---

## 4. Graf & network flow

| Algoritma | Kompleksitas Waktu | Kompleksitas Ruang | Syarat / Kegunaan |
|---|---|---|---|
| **BFS / DFS** | $O(V + E)$ | $O(V)$ | Shortest path tak berbobot (BFS), siklus & SCC (DFS) |
| **Kahn / DFS Topological Sort** | $O(V + E)$ | $O(V)$ | Hanya pada DAG |
| **Kosaraju / Tarjan SCC** | $O(V + E)$ | $O(V)$ | Komponen terhubung kuat graf berarah |
| **DSU (Path Compression + Rank)** | $O(\alpha(V))$ amortized/op | $O(V)$ | Konektivitas dinamis & Kruskal |
| **Kruskal / Prim MST** | $O(E \log V)$ | $O(V + E)$ | Graf tak berarah terhubung |
| **Dijkstra (Indexed Binary Heap)** | $O((V + E) \log V)$ | $O(V)$ | Bobot sisi non-negatif ($w \ge 0$) |
| **Bellman-Ford** | $O(VE)$ | $O(V)$ | Mendukung bobot negatif & deteksi negative cycle |
| **Floyd-Warshall** | $O(V^3)$ | $O(V^2)$ | All-pairs shortest paths (graf padat) |
| **Johnson's Algorithm** | $O(VE + V(V + E)\log V)$ | $O(V^2)$ | All-pairs shortest paths pada graf sparse |
| **Dinic Max-Flow** | $O(V^2 E)$ (umum); $O(E\sqrt{V})$ pada unit network (termasuk bipartite matching); $O(E\sqrt{E})$ pada unit-capacity network umum | $O(V + E)$ | Aliran maksimum & Min-Cut ([referensi analisis](https://cp-algorithms.com/graph/dinic.html)) |

---

## 5. String, geometri & probabilistik

| Algoritma / Struktur | Build / Preproses | Query / Match | Ruang |
|---|---|---|---|
| **KMP / Z-Algorithm** | $O(m)$ | $O(n + m)$ | $O(m)$ / $O(n + m)$ |
| **Aho-Corasick** | $O(\sum |P_i|)$ | $O(n + z)$ | $O(\sum |P_i| \cdot \Sigma)$ |
| **Suffix Array + Kasai LCP** | Prefix doubling: $O(n \log n)$ dengan counting sort per putaran (atau $O(n \log^2 n)$ dengan comparison sort); Kasai LCP: $O(n)$ setelah suffix array tersedia | $O(m \log n)$ dengan binary search biasa | $O(n)$ |
| **Andrew's Monotone Chain (Convex Hull)** | — | $O(n \log n)$ | $O(n)$ |
| **Bloom Filter ($m$ bit, $k$ hash)** | — | $O(k)$ | $O(m)$ bit |
| **HyperLogLog / Count-Min Sketch** | — | $O(1)$ / $O(d)$ | Sublinear |
| **Consistent Hashing (Virtual Nodes)** | $O(N v \log(N v))$ | $O(\log(N v))$ | $O(N v)$ |

---

← [Lampiran](README.md) · [Silabus](../SILABUS.md)
