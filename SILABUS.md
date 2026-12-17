<!-- kerangka:generated -->
# Silabus

> Dibuat otomatis oleh `scripts/generate-kerangka.mjs` dari `scripts/silabus-data.mjs`. Jangan edit file ini secara manual: ubah datanya, lalu jalankan `node scripts/generate-kerangka.mjs`.

## Progres

| Bagian | Unit | Selesai | Draft | Belum ditulis |
|---|---|---|---|---|
| 00 · Fondasi matematika & kompleksitas | 8 | 0 | 0 | 8 |
| 01 · Track C# | 43 | 0 | 1 | 42 |
| 02 · Track Java | 43 | 0 | 1 | 42 |
| 03 · Track TypeScript | 43 | 0 | 1 | 42 |
| 04 · Perbandingan | 8 | 0 | 0 | 8 |
| 05 · Lampiran | 7 | 0 | 1 | 6 |
| **Total** | 152 | 0 | 4 | 148 |

## Estimasi waktu belajar (jam)

| | C# | Java | TypeScript |
|---|---|---|---|
| 00 · Fondasi (sekali untuk semua track) | 26 | 26 | 26 |
| Bagian I · Memori & struktur data linear | 20 | 20 | 20 |
| Bagian II · Sorting & order statistics | 20 | 20 | 20 |
| Bagian III · Pohon seimbang & indexing | 23 | 23 | 23 |
| Bagian IV · Paradigma perancangan algoritma | 21 | 21 | 21 |
| Bagian V · Algoritma graf & network flow | 23 | 23 | 23 |
| Bagian VI · String, geometri & struktur probabilistik | 23 | 23 | 23 |
| Bagian VII · Teori kompleksitas & optimasi runtime | 22 | 22 | 22 |
| Capstone (M1–M5) | 25 | 25 | 25 |
| **Total satu track (termasuk fondasi)** | **203** | **203** | **203** |

Estimasi ini untuk pembuktian formal, implementasi kode, pengujian invariant, dan latihan. Modul perbandingan menambah ±19 jam.

---

## 00 · Fondasi matematika & kompleksitas · Fase 1

- **[F01 · Logika proposisional, induksi matematis & teknik pembuktian](00-fondasi/F01-logika-induksi-dan-teknik-pembuktian/README.md)** · 3 jam · Belum ditulis
  - Kuantor & implikasi · Direct proof & kontradiksi · Weak vs Strong Induction · Structural induction pada tree
- **[F02 · Loop invariant & pembuktian kebenaran algoritma](00-fondasi/F02-loop-invariant-dan-kebenaran-algoritma/README.md)** · 3 jam · Belum ditulis
  - Initialization, Maintenance, Termination · Pembuktian binary search & insertion sort · Termination via variant function
- **[F03 · Notasi asimtotik (O, Omega, Theta, o, omega) & pertumbuhan fungsi](00-fondasi/F03-notasi-asimtotik-dan-pertumbuhan-fungsi/README.md)** · 3 jam · Belum ditulis
  - Definisi formal batas atas, bawah & ketat · Little-o dan little-omega · Hierarki laju pertumbuhan & Stirling approximation
- **[F04 · Relasi rekurensi, pohon rekursi, Master Theorem & Akra-Bazzi](00-fondasi/F04-rekurensi-dan-master-theorem/README.md)** · 4 jam · Belum ditulis
  - Substitution method · Recursion tree · 3 kasus Master Theorem · Pengantar Akra-Bazzi untuk partisi tak seimbang
- **[F05 · Probabilitas diskrit, variabel acak & analisis algoritma acak](00-fondasi/F05-probabilitas-diskrit-dan-algoritma-acak/README.md)** · 3 jam · Belum ditulis
  - Linearity of expectation · Indicator random variables · Tail bounds (Markov & Chernoff)
- **[F06 · Amortized analysis (Aggregate, Accounting & Potential Method)](00-fondasi/F06-amortized-analysis/README.md)** · 4 jam · Belum ditulis
  - Aggregate method · Accounting method · Potential function Phi(D_i) · Studi kasus multipop stack & binary counter
- **[F07 · Model komputasi RAM, hierarki memori & algoritma cache-oblivious](00-fondasi/F07-model-ram-dan-hierarki-memori/README.md)** · 3 jam · Belum ditulis
  - Word-RAM vs External Memory (DAM) · L1/L2/L3 cache line & spatial locality · Pengaruh pointer chasing terhadap throughput
- **[F08 · Metodologi pengujian invariant & benchmark kompleksitas empiris](00-fondasi/F08-pengujian-invariant-dan-benchmark-empiris/README.md)** · 3 jam · Belum ditulis
  - Property-based & invariant assertions · Doubling ratio test T(2n)/T(n) · Menghindari bias JIT/GC pada mikrobenchmark

---

## 01 · Track [C#](01-csharp/README.md) (C# 14 / .NET 10)

**Runtime:** Value type struct, Span<T>, ArrayPool, zero-allocation & SIMD · **Capstone:** [Mini Embedded Storage Engine](01-csharp/capstone-storage-engine/README.md)

### Bagian I · [Memori & struktur data linear](01-csharp/bagian-1-memori-dan-struktur-linear/README.md) · Fase 2 · ±20 jam

- **[01 · Model memori runtime & representasi data](01-csharp/bagian-1-memori-dan-struktur-linear/01-model-memori-runtime/README.md)** · 3 jam · Belum ditulis
  - Stack vs Heap di .NET 10 · Value type struct vs class · Span<T> & MemoryMarshal
- **[02 · Dynamic array & bukti amortized resizing](01-csharp/bagian-1-memori-dan-struktur-linear/02-dynamic-array-dan-amortized-resizing/README.md)** · 3 jam · Belum ditulis
  - Implementasi DynamicArray<T> · Bukti potential method doubling · Perbandingan dengan List<T>
- **[03 · Linked list & probabilistic skip list](01-csharp/bagian-1-memori-dan-struktur-linear/03-linked-list-dan-skip-list/README.md)** · 4 jam · Belum ditulis
  - Singly & doubly linked list · Analisis ekspektasi O(log n) Skip List · Perbandingan LinkedList<T>
- **[04 · Stack, queue, circular deque & monotonic structures](01-csharp/bagian-1-memori-dan-struktur-linear/04-stack-queue-deque-dan-monotonic/README.md)** · 3 jam · Belum ditulis
  - Circular ring buffer O(1) · Monotonic stack & monotonic deque · Perbandingan Queue<T> & Stack<T>
- **[05 · Hash table: chaining, open addressing & universal hashing](01-csharp/bagian-1-memori-dan-struktur-linear/05-hash-table-dan-universal-hashing/README.md)** · 4 jam · Belum ditulis
  - Separate chaining vs Robin Hood hashing · Load factor & universal hashing · Internal Dictionary<K,V>
- **[06 · Cache locality, memory pooling & constant factor](01-csharp/bagian-1-memori-dan-struktur-linear/06-cache-locality-dan-constant-factor/README.md)** · 3 jam · Belum ditulis
  - Matrix traversal row vs column major · ArrayPool<T> & struct of arrays · Benchmark empiris L1 cache

### Bagian II · [Sorting & order statistics](01-csharp/bagian-2-sorting-dan-order-statistics/README.md) · Fase 2 · ±20 jam

- **[07 · Insertion sort, merge sort & hibrida Timsort](01-csharp/bagian-2-sorting-dan-order-statistics/07-insertion-merge-dan-timsort/README.md)** · 3 jam · Belum ditulis
  - Loop invariant Insertion Sort · Merge Sort via Master Theorem · Ide galloping & run di Timsort
- **[08 · Quicksort, Hoare/Lomuto partition & randomized analysis](01-csharp/bagian-2-sorting-dan-order-statistics/08-quicksort-dan-randomized-analysis/README.md)** · 4 jam · Belum ditulis
  - Invariant partisi Lomuto & Hoare · Bukti ekspektasi O(n log n) via indicator RV · 3-way partition & Introsort
- **[09 · Binary heap, d-ary heap, Fibonacci heap & heapsort](01-csharp/bagian-2-sorting-dan-order-statistics/09-heap-heapsort-dan-priority-queue/README.md)** · 4 jam · Belum ditulis
  - Build-heap O(n) deret matematis · Heapsort & d-ary heap cache-friendly · Perbandingan PriorityQueue<TElement,TPriority>
- **[10 · Decision tree lower bound & linear-time sorting](01-csharp/bagian-2-sorting-dan-order-statistics/10-lower-bound-dan-linear-time-sorting/README.md)** · 3 jam · Belum ditulis
  - Bukti Omega(n log n) decision tree · Counting Sort stabil · Radix Sort & Bucket Sort
- **[11 · Order statistics: Quickselect & Median-of-Medians](01-csharp/bagian-2-sorting-dan-order-statistics/11-order-statistics-dan-median-of-medians/README.md)** · 3 jam · Belum ditulis
  - Quickselect ekspektasi O(n) · BFPRT Median-of-Medians deterministik O(n) · Pembuktian rekurensi T(n/5)+T(7n/10)+cn
- **[12 · External sorting, K-way merge & replacement selection](01-csharp/bagian-2-sorting-dan-order-statistics/12-external-sorting-dan-k-way-merge/README.md)** · 3 jam · Belum ditulis
  - Model I/O disk & multi-way merge · Min-heap K-way merge · Streaming buffer file besar .NET

### Bagian III · [Pohon seimbang & indexing](01-csharp/bagian-3-pohon-dan-indexing/README.md) · Fase 3 · ±23 jam

- **[13 · Binary Search Tree & Order-Statistic Tree](01-csharp/bagian-3-pohon-dan-indexing/13-bst-dan-order-statistic-tree/README.md)** · 3 jam · Belum ditulis
  - Invariant BST & traversal · Successor, predecessor & deletion · Augmentasi subtree size untuk Select/Rank
- **[14 · AVL Tree & rotasi seimbang](01-csharp/bagian-3-pohon-dan-indexing/14-avl-tree/README.md)** · 4 jam · Belum ditulis
  - Bukti tinggi h <= 1.44 log n (Fibonacci) · Single & double rotation (LL, RR, LR, RL) · Verifikasi balance factor invariant
- **[15 · Red-Black Tree & pembuktian invariant formal](01-csharp/bagian-3-pohon-dan-indexing/15-red-black-tree/README.md)** · 5 jam · Belum ditulis
  - 5 properti Red-Black & bukti tinggi <= 2 log(n+1) · Insert fixup (3 kasus) · Delete fixup & perbandingan SortedDictionary
- **[16 · B-Tree & B+Tree untuk disk & database indexing](01-csharp/bagian-3-pohon-dan-indexing/16-btree-dan-bplus-tree/README.md)** · 4 jam · Belum ditulis
  - Minimum degree t & analisis tinggi O(log_t n) · Node splitting, merging & range scan B+Tree · Koneksi ke page index database
- **[17 · Segment Tree (lazy propagation) & Fenwick Tree (BIT)](01-csharp/bagian-3-pohon-dan-indexing/17-segment-tree-dan-fenwick-bit/README.md)** · 4 jam · Belum ditulis
  - Range query & point/range update O(log n) · Lazy propagation · Fenwick Tree via bit manipulation x & -x
- **[18 · Trie, compressed radix tree & Patricia trie](01-csharp/bagian-3-pohon-dan-indexing/18-trie-dan-radix-tree/README.md)** · 3 jam · Belum ditulis
  - Prefix lookup O(L) · Kompresi edge pada Radix Tree · Optimasi memori node

### Bagian IV · [Paradigma perancangan algoritma](01-csharp/bagian-4-paradigma-algoritma/README.md) · Fase 4 · ±21 jam

- **[19 · Dynamic Programming: optimal substructure & memoization vs tabulation](01-csharp/bagian-4-paradigma-algoritma/19-dynamic-programming-dasar/README.md)** · 4 jam · Belum ditulis
  - Subproblem DAG · Top-down memoization vs bottom-up tabulation · LCS, Knapsack 0/1 & rekonstruksi solusi
- **[20 · DP lanjutan: interval, tree, bitmask & digit DP](01-csharp/bagian-4-paradigma-algoritma/20-dynamic-programming-lanjutan/README.md)** · 4 jam · Belum ditulis
  - Matrix Chain Multiplication (Interval DP) · Tree DP & rerooting · Bitmask TSP O(n^2 2^n) & Digit DP
- **[21 · Greedy algorithms & pengantar teori matroid](01-csharp/bagian-4-paradigma-algoritma/21-greedy-dan-teori-matroid/README.md)** · 4 jam · Belum ditulis
  - Greedy-choice property & exchange argument · Huffman coding & interval scheduling · Struktur matroid (hereditary & exchange)
- **[22 · Backtracking, pruning & branch-and-bound](01-csharp/bagian-4-paradigma-algoritma/22-backtracking-dan-branch-and-bound/README.md)** · 3 jam · Belum ditulis
  - Search space tree & constraint pruning · N-Queens & Sudoku solver · Lower-bound pruning di Branch-and-Bound
- **[23 · Two pointers, sliding window & binary search on answer](01-csharp/bagian-4-paradigma-algoritma/23-two-pointers-sliding-window-dan-binary-search/README.md)** · 3 jam · Belum ditulis
  - Bukti monotonisitas sliding window · Invariant binary search batas kiri/kanan · Parametric search pada fungsi monoton
- **[24 · Meet-in-the-Middle & optimasi Divide-and-Conquer DP](01-csharp/bagian-4-paradigma-algoritma/24-meet-in-the-middle-dan-dp-optimization/README.md)** · 3 jam · Belum ditulis
  - Pemangkasan O(2^n) ke O(2^(n/2)) · Convex Hull Trick dasar · Divide-and-Conquer DP optimization

### Bagian V · [Algoritma graf & network flow](01-csharp/bagian-5-graf-dan-network-flow/README.md) · Fase 5 · ±23 jam

- **[25 · Representasi graf, BFS, DFS & klasifikasi edge](01-csharp/bagian-5-graf-dan-network-flow/25-representasi-graf-bfs-dan-dfs/README.md)** · 3 jam · Belum ditulis
  - CSR / Adjacency List vs Matrix · BFS shortest path unweighted · DFS White-Gray-Black & Tree/Back/Forward/Cross edge
- **[26 · Topological sort, SCC (Kosaraju/Tarjan) & articulation points](01-csharp/bagian-5-graf-dan-network-flow/26-topological-sort-dan-scc/README.md)** · 4 jam · Belum ditulis
  - Kahn algorithm & DFS finish time · Kosaraju & Tarjan SCC O(V+E) · Bridges & articulation points
- **[27 · Disjoint Set Union (O(alpha(n))) & Minimum Spanning Tree](01-csharp/bagian-5-graf-dan-network-flow/27-dsu-dan-minimum-spanning-tree/README.md)** · 4 jam · Belum ditulis
  - Union by rank + path compression · Teorema cut property MST · Kruskal & Prim dengan binary heap
- **[28 · Single-source shortest paths: Bellman-Ford, Dijkstra & A*](01-csharp/bagian-5-graf-dan-network-flow/28-single-source-shortest-paths/README.md)** · 4 jam · Belum ditulis
  - Relaksasi & deteksi negative cycle (Bellman-Ford) · Bukti kebenaran Dijkstra bobot non-negatif · Admissible & consistent heuristic pada A*
- **[29 · All-pairs shortest paths: Floyd-Warshall & Johnson](01-csharp/bagian-5-graf-dan-network-flow/29-all-pairs-shortest-paths/README.md)** · 3 jam · Belum ditulis
  - Transitive closure & Floyd-Warshall O(V^3) · Reweighting Johnson untuk graf sparse · Rekonstruksi path matriks
- **[30 · Maximum flow & min-cut: Ford-Fulkerson, Edmonds-Karp & Dinic](01-csharp/bagian-5-graf-dan-network-flow/30-maximum-flow-dan-min-cut/README.md)** · 5 jam · Belum ditulis
  - Residual network & Max-Flow Min-Cut Theorem · Edmonds-Karp O(VE^2) · Level graph + blocking flow Dinic & Bipartite Matching

### Bagian VI · [String, geometri & struktur probabilistik](01-csharp/bagian-6-string-geometri-dan-probabilistik/README.md) · Fase 6 · ±23 jam

- **[31 · String matching: Rabin-Karp, KMP & Z-Algorithm](01-csharp/bagian-6-string-geometri-dan-probabilistik/31-string-matching-kmp-z-rabin-karp/README.md)** · 4 jam · Belum ditulis
  - Rolling hash & false-positive check Rabin-Karp · Prefix function pi & bukti O(n+m) KMP · Z-array & pencocokan linear
- **[32 · Aho-Corasick automaton, Suffix Array & LCP](01-csharp/bagian-6-string-geometri-dan-probabilistik/32-aho-corasick-dan-suffix-array/README.md)** · 4 jam · Belum ditulis
  - Failure links multi-pattern Aho-Corasick · Konstruksi Suffix Array O(n log n) · Kasai LCP array
- **[33 · Computational geometry: orientation, Convex Hull & Closest Pair](01-csharp/bagian-6-string-geometri-dan-probabilistik/33-computational-geometry/README.md)** · 4 jam · Belum ditulis
  - Cross product orientation & segment intersection · Graham Scan / Andrew Monotone Chain O(n log n) · Divide-and-Conquer Closest Pair of Points
- **[34 · Struktur data probabilistik: Bloom Filter, Count-Min Sketch & HyperLogLog](01-csharp/bagian-6-string-geometri-dan-probabilistik/34-probabilistic-data-structures/README.md)** · 4 jam · Belum ditulis
  - Analisis false-positive rate optimal Bloom Filter · Error bound Count-Min Sketch · Estimasi kardinalitas HyperLogLog
- **[35 · Consistent hashing & arsitektur LSM-Tree](01-csharp/bagian-6-string-geometri-dan-probabilistik/35-consistent-hashing-dan-lsm-tree/README.md)** · 4 jam · Belum ditulis
  - Virtual nodes & minimal key movement · MemTable, SSTable, Compaction & Write Amplification · Integrasi Bloom Filter di LSM-Tree
- **[36 · Persistent & immutable data structures](01-csharp/bagian-6-string-geometri-dan-probabilistik/36-persistent-data-structures/README.md)** · 3 jam · Belum ditulis
  - Path copying pada Persistent Array/Segment Tree · Structural sharing · Perbandingan System.Collections.Immutable

### Bagian VII · [Teori kompleksitas & optimasi runtime](01-csharp/bagian-7-kompleksitas-dan-topik-khusus/README.md) · Fase 7 · ±22 jam

- **[37 · Kelas P, NP, co-NP & verifikasi waktu polinomial](01-csharp/bagian-7-kompleksitas-dan-topik-khusus/37-kelas-p-np-dan-verifikasi/README.md)** · 3 jam · Belum ditulis
  - Decision problem vs optimization problem · Formalisme bahasa & polynomial verifier · Contoh sertifikat Hamiltonian Cycle & Subset Sum
- **[38 · NP-Completeness & reduksi polinomial formal](01-csharp/bagian-7-kompleksitas-dan-topik-khusus/38-np-completeness-dan-reduksi/README.md)** · 4 jam · Belum ditulis
  - Teorema Cook-Levin (intuisi) · Rantai reduksi SAT -> 3-SAT -> Clique -> Vertex Cover -> Subset Sum · Menghindari arah reduksi terbalik
- **[39 · Approximation algorithms, rasio aproksimasi & FPTAS](01-csharp/bagian-7-kompleksitas-dan-topik-khusus/39-approximation-algorithms/README.md)** · 4 jam · Belum ditulis
  - 2-approximation Vertex Cover · Metric TSP 2-approx & Christofides 1.5-approx · PTAS & FPTAS untuk Knapsack
- **[40 · Randomized (Las Vegas vs Monte Carlo) & online algorithms](01-csharp/bagian-7-kompleksitas-dan-topik-khusus/40-randomized-dan-online-algorithms/README.md)** · 3 jam · Belum ditulis
  - Amplifikasi probabilitas sukses · Miller-Rabin primality test · Competitive analysis: Ski Rental & LRU Paging
- **[41 · Algoritma paralel (Work-Span) & struktur data lock-free](01-csharp/bagian-7-kompleksitas-dan-topik-khusus/41-parallel-dan-lock-free-algorithms/README.md)** · 4 jam · Belum ditulis
  - Model DAG Work-Span & Hukum Brent · Parallel Merge Sort · CAS & Treiber Lock-Free Stack (.NET Interlocked)
- **[42 · Optimasi .NET: Span<T>, ArrayPool, SIMD Vector<T> & BenchmarkDotNet](01-csharp/bagian-7-kompleksitas-dan-topik-khusus/42-optimasi-span-simd-dan-benchmarkdotnet/README.md)** · 4 jam · Belum ditulis
  - Zero-allocation parsing dengan Span<T> · Vector128/256 SIMD dot product · Profiling alokasi dengan BenchmarkDotNet

### Capstone · [Mini Embedded Storage Engine](01-csharp/capstone-storage-engine/README.md) · Draft

| Milestone | Dikerjakan setelah | Fase | Estimasi | Isi |
|---|---|---|---|---|
| M1 | Bagian I | 2 | 4 jam | Struktur linear, buffer, dan index memori awal |
| M2 | Bagian III | 3 | 5 jam | Mesin indexing pohon seimbang / trie & query dasar |
| M3 | Bagian IV | 4 | 5 jam | Optimasi query, scoring DP / greedy, dan top-K |
| M4 | Bagian V | 5 | 5 jam | Integrasi graf/routing/compaction dan metrik kompleksitas |
| M5 | Bagian VII | 7 | 6 jam | Finalisasi engine, concurrency/aproksimasi, dan suite benchmark lengkap |

---

## 02 · Track [Java](02-java/README.md) (Java 25 / Maven)

**Runtime:** Object header, boxing, Collections Framework, JMH & ForkJoinPool · **Capstone:** [Mini Network & Routing Engine](02-java/capstone-routing-engine/README.md)

### Bagian I · [Memori & struktur data linear](02-java/bagian-1-memori-dan-struktur-linear/README.md) · Fase 2 · ±20 jam

- **[01 · Model memori runtime & representasi data](02-java/bagian-1-memori-dan-struktur-linear/01-model-memori-runtime/README.md)** · 3 jam · Belum ditulis
  - JVM object header & compressed OOPs · Primitive vs boxed types · Layout array di JVM
- **[02 · Dynamic array & bukti amortized resizing](02-java/bagian-1-memori-dan-struktur-linear/02-dynamic-array-dan-amortized-resizing/README.md)** · 3 jam · Belum ditulis
  - Implementasi DynamicArray<E> · Bukti potential method doubling · Perbandingan dengan ArrayList
- **[03 · Linked list & probabilistic skip list](02-java/bagian-1-memori-dan-struktur-linear/03-linked-list-dan-skip-list/README.md)** · 4 jam · Belum ditulis
  - Singly & doubly linked list · Analisis ekspektasi O(log n) Skip List · Perbandingan LinkedList & ConcurrentSkipListMap
- **[04 · Stack, queue, circular deque & monotonic structures](02-java/bagian-1-memori-dan-struktur-linear/04-stack-queue-deque-dan-monotonic/README.md)** · 3 jam · Belum ditulis
  - Circular ring buffer O(1) · Monotonic stack & monotonic deque · Perbandingan ArrayDeque
- **[05 · Hash table: chaining, open addressing & universal hashing](02-java/bagian-1-memori-dan-struktur-linear/05-hash-table-dan-universal-hashing/README.md)** · 4 jam · Belum ditulis
  - Separate chaining & treeification · Open addressing & probe sequence · Internal HashMap Java 25
- **[06 · Cache locality, memory pooling & constant factor](02-java/bagian-1-memori-dan-struktur-linear/06-cache-locality-dan-constant-factor/README.md)** · 3 jam · Belum ditulis
  - Matrix traversal row vs column major · Flat array vs object graph · Benchmark empiris JVM

### Bagian II · [Sorting & order statistics](02-java/bagian-2-sorting-dan-order-statistics/README.md) · Fase 2 · ±20 jam

- **[07 · Insertion sort, merge sort & hibrida Timsort](02-java/bagian-2-sorting-dan-order-statistics/07-insertion-merge-dan-timsort/README.md)** · 3 jam · Belum ditulis
  - Loop invariant Insertion Sort · Merge Sort via Master Theorem · TimSort di Arrays.sort
- **[08 · Quicksort, Hoare/Lomuto partition & randomized analysis](02-java/bagian-2-sorting-dan-order-statistics/08-quicksort-dan-randomized-analysis/README.md)** · 4 jam · Belum ditulis
  - Invariant partisi Lomuto & Hoare · Bukti ekspektasi O(n log n) via indicator RV · Dual-Pivot Quicksort
- **[09 · Binary heap, d-ary heap, Fibonacci heap & heapsort](02-java/bagian-2-sorting-dan-order-statistics/09-heap-heapsort-dan-priority-queue/README.md)** · 4 jam · Belum ditulis
  - Build-heap O(n) deret matematis · Heapsort & konsep Fibonacci heap · Perbandingan PriorityQueue
- **[10 · Decision tree lower bound & linear-time sorting](02-java/bagian-2-sorting-dan-order-statistics/10-lower-bound-dan-linear-time-sorting/README.md)** · 3 jam · Belum ditulis
  - Bukti Omega(n log n) decision tree · Counting Sort stabil · Radix Sort & Bucket Sort
- **[11 · Order statistics: Quickselect & Median-of-Medians](02-java/bagian-2-sorting-dan-order-statistics/11-order-statistics-dan-median-of-medians/README.md)** · 3 jam · Belum ditulis
  - Quickselect ekspektasi O(n) · BFPRT Median-of-Medians deterministik O(n) · Pembuktian rekurensi T(n/5)+T(7n/10)+cn
- **[12 · External sorting, K-way merge & replacement selection](02-java/bagian-2-sorting-dan-order-statistics/12-external-sorting-dan-k-way-merge/README.md)** · 3 jam · Belum ditulis
  - Model I/O disk & multi-way merge · Min-heap K-way merge · Buffered streams Java NIO

### Bagian III · [Pohon seimbang & indexing](02-java/bagian-3-pohon-dan-indexing/README.md) · Fase 3 · ±23 jam

- **[13 · Binary Search Tree & Order-Statistic Tree](02-java/bagian-3-pohon-dan-indexing/13-bst-dan-order-statistic-tree/README.md)** · 3 jam · Belum ditulis
  - Invariant BST & traversal · Successor, predecessor & deletion · Augmentasi subtree size untuk Select/Rank
- **[14 · AVL Tree & rotasi seimbang](02-java/bagian-3-pohon-dan-indexing/14-avl-tree/README.md)** · 4 jam · Belum ditulis
  - Bukti tinggi h <= 1.44 log n (Fibonacci) · Single & double rotation (LL, RR, LR, RL) · Verifikasi balance factor invariant
- **[15 · Red-Black Tree & pembuktian invariant formal](02-java/bagian-3-pohon-dan-indexing/15-red-black-tree/README.md)** · 5 jam · Belum ditulis
  - 5 properti Red-Black & bukti tinggi <= 2 log(n+1) · Insert & Delete fixup · Perbandingan TreeMap
- **[16 · B-Tree & B+Tree untuk disk & database indexing](02-java/bagian-3-pohon-dan-indexing/16-btree-dan-bplus-tree/README.md)** · 4 jam · Belum ditulis
  - Minimum degree t & analisis tinggi O(log_t n) · Node splitting, merging & range scan B+Tree · Koneksi ke page index database
- **[17 · Segment Tree (lazy propagation) & Fenwick Tree (BIT)](02-java/bagian-3-pohon-dan-indexing/17-segment-tree-dan-fenwick-bit/README.md)** · 4 jam · Belum ditulis
  - Range query & point/range update O(log n) · Lazy propagation · Fenwick Tree via bit manipulation x & -x
- **[18 · Trie, compressed radix tree & Patricia trie](02-java/bagian-3-pohon-dan-indexing/18-trie-dan-radix-tree/README.md)** · 3 jam · Belum ditulis
  - Prefix lookup O(L) · Kompresi edge pada Radix Tree · Optimasi memori node

### Bagian IV · [Paradigma perancangan algoritma](02-java/bagian-4-paradigma-algoritma/README.md) · Fase 4 · ±21 jam

- **[19 · Dynamic Programming: optimal substructure & memoization vs tabulation](02-java/bagian-4-paradigma-algoritma/19-dynamic-programming-dasar/README.md)** · 4 jam · Belum ditulis
  - Subproblem DAG · Top-down memoization vs bottom-up tabulation · LCS, Knapsack 0/1 & rekonstruksi solusi
- **[20 · DP lanjutan: interval, tree, bitmask & digit DP](02-java/bagian-4-paradigma-algoritma/20-dynamic-programming-lanjutan/README.md)** · 4 jam · Belum ditulis
  - Matrix Chain Multiplication (Interval DP) · Tree DP & rerooting · Bitmask TSP O(n^2 2^n) & Digit DP
- **[21 · Greedy algorithms & pengantar teori matroid](02-java/bagian-4-paradigma-algoritma/21-greedy-dan-teori-matroid/README.md)** · 4 jam · Belum ditulis
  - Greedy-choice property & exchange argument · Huffman coding & interval scheduling · Struktur matroid (hereditary & exchange)
- **[22 · Backtracking, pruning & branch-and-bound](02-java/bagian-4-paradigma-algoritma/22-backtracking-dan-branch-and-bound/README.md)** · 3 jam · Belum ditulis
  - Search space tree & constraint pruning · N-Queens & Sudoku solver · Lower-bound pruning di Branch-and-Bound
- **[23 · Two pointers, sliding window & binary search on answer](02-java/bagian-4-paradigma-algoritma/23-two-pointers-sliding-window-dan-binary-search/README.md)** · 3 jam · Belum ditulis
  - Bukti monotonisitas sliding window · Invariant binary search batas kiri/kanan · Parametric search pada fungsi monoton
- **[24 · Meet-in-the-Middle & optimasi Divide-and-Conquer DP](02-java/bagian-4-paradigma-algoritma/24-meet-in-the-middle-dan-dp-optimization/README.md)** · 3 jam · Belum ditulis
  - Pemangkasan O(2^n) ke O(2^(n/2)) · Convex Hull Trick dasar · Divide-and-Conquer DP optimization

### Bagian V · [Algoritma graf & network flow](02-java/bagian-5-graf-dan-network-flow/README.md) · Fase 5 · ±23 jam

- **[25 · Representasi graf, BFS, DFS & klasifikasi edge](02-java/bagian-5-graf-dan-network-flow/25-representasi-graf-bfs-dan-dfs/README.md)** · 3 jam · Belum ditulis
  - CSR / Adjacency List vs Matrix · BFS shortest path unweighted · DFS White-Gray-Black & klasifikasi edge
- **[26 · Topological sort, SCC (Kosaraju/Tarjan) & articulation points](02-java/bagian-5-graf-dan-network-flow/26-topological-sort-dan-scc/README.md)** · 4 jam · Belum ditulis
  - Kahn algorithm & DFS finish time · Kosaraju & Tarjan SCC O(V+E) · Bridges & articulation points
- **[27 · Disjoint Set Union (O(alpha(n))) & Minimum Spanning Tree](02-java/bagian-5-graf-dan-network-flow/27-dsu-dan-minimum-spanning-tree/README.md)** · 4 jam · Belum ditulis
  - Union by rank + path compression · Teorema cut property MST · Kruskal & Prim dengan binary heap
- **[28 · Single-source shortest paths: Bellman-Ford, Dijkstra & A*](02-java/bagian-5-graf-dan-network-flow/28-single-source-shortest-paths/README.md)** · 4 jam · Belum ditulis
  - Relaksasi & deteksi negative cycle (Bellman-Ford) · Bukti kebenaran Dijkstra bobot non-negatif · Admissible & consistent heuristic pada A*
- **[29 · All-pairs shortest paths: Floyd-Warshall & Johnson](02-java/bagian-5-graf-dan-network-flow/29-all-pairs-shortest-paths/README.md)** · 3 jam · Belum ditulis
  - Transitive closure & Floyd-Warshall O(V^3) · Reweighting Johnson untuk graf sparse · Rekonstruksi path matriks
- **[30 · Maximum flow & min-cut: Ford-Fulkerson, Edmonds-Karp & Dinic](02-java/bagian-5-graf-dan-network-flow/30-maximum-flow-dan-min-cut/README.md)** · 5 jam · Belum ditulis
  - Residual network & Max-Flow Min-Cut Theorem · Edmonds-Karp O(VE^2) · Level graph + blocking flow Dinic & Bipartite Matching

### Bagian VI · [String, geometri & struktur probabilistik](02-java/bagian-6-string-geometri-dan-probabilistik/README.md) · Fase 6 · ±23 jam

- **[31 · String matching: Rabin-Karp, KMP & Z-Algorithm](02-java/bagian-6-string-geometri-dan-probabilistik/31-string-matching-kmp-z-rabin-karp/README.md)** · 4 jam · Belum ditulis
  - Rolling hash & false-positive check Rabin-Karp · Prefix function pi & bukti O(n+m) KMP · Z-array & pencocokan linear
- **[32 · Aho-Corasick automaton, Suffix Array & LCP](02-java/bagian-6-string-geometri-dan-probabilistik/32-aho-corasick-dan-suffix-array/README.md)** · 4 jam · Belum ditulis
  - Failure links multi-pattern Aho-Corasick · Konstruksi Suffix Array O(n log n) · Kasai LCP array
- **[33 · Computational geometry: orientation, Convex Hull & Closest Pair](02-java/bagian-6-string-geometri-dan-probabilistik/33-computational-geometry/README.md)** · 4 jam · Belum ditulis
  - Cross product orientation & segment intersection · Graham Scan / Andrew Monotone Chain O(n log n) · Divide-and-Conquer Closest Pair of Points
- **[34 · Struktur data probabilistik: Bloom Filter, Count-Min Sketch & HyperLogLog](02-java/bagian-6-string-geometri-dan-probabilistik/34-probabilistic-data-structures/README.md)** · 4 jam · Belum ditulis
  - Analisis false-positive rate optimal Bloom Filter · Error bound Count-Min Sketch · Estimasi kardinalitas HyperLogLog
- **[35 · Consistent hashing & arsitektur LSM-Tree](02-java/bagian-6-string-geometri-dan-probabilistik/35-consistent-hashing-dan-lsm-tree/README.md)** · 4 jam · Belum ditulis
  - Virtual nodes & minimal key movement · MemTable, SSTable, Compaction & Write Amplification · Integrasi Bloom Filter di LSM-Tree
- **[36 · Persistent & immutable data structures](02-java/bagian-6-string-geometri-dan-probabilistik/36-persistent-data-structures/README.md)** · 3 jam · Belum ditulis
  - Path copying pada Persistent Array/Segment Tree · Structural sharing · Perbandingan List.copyOf / persistent tree

### Bagian VII · [Teori kompleksitas & optimasi runtime](02-java/bagian-7-kompleksitas-dan-topik-khusus/README.md) · Fase 7 · ±22 jam

- **[37 · Kelas P, NP, co-NP & verifikasi waktu polinomial](02-java/bagian-7-kompleksitas-dan-topik-khusus/37-kelas-p-np-dan-verifikasi/README.md)** · 3 jam · Belum ditulis
  - Decision problem vs optimization problem · Formalisme bahasa & polynomial verifier · Contoh sertifikat Hamiltonian Cycle & Subset Sum
- **[38 · NP-Completeness & reduksi polinomial formal](02-java/bagian-7-kompleksitas-dan-topik-khusus/38-np-completeness-dan-reduksi/README.md)** · 4 jam · Belum ditulis
  - Teorema Cook-Levin (intuisi) · Rantai reduksi SAT -> 3-SAT -> Clique -> Vertex Cover -> Subset Sum · Menghindari arah reduksi terbalik
- **[39 · Approximation algorithms, rasio aproksimasi & FPTAS](02-java/bagian-7-kompleksitas-dan-topik-khusus/39-approximation-algorithms/README.md)** · 4 jam · Belum ditulis
  - 2-approximation Vertex Cover · Metric TSP 2-approx & Christofides 1.5-approx · PTAS & FPTAS untuk Knapsack
- **[40 · Randomized (Las Vegas vs Monte Carlo) & online algorithms](02-java/bagian-7-kompleksitas-dan-topik-khusus/40-randomized-dan-online-algorithms/README.md)** · 3 jam · Belum ditulis
  - Amplifikasi probabilitas sukses · Miller-Rabin primality test · Competitive analysis: Ski Rental & LRU Paging
- **[41 · Algoritma paralel (Work-Span) & struktur data lock-free](02-java/bagian-7-kompleksitas-dan-topik-khusus/41-parallel-dan-lock-free-algorithms/README.md)** · 4 jam · Belum ditulis
  - Model DAG Work-Span & Hukum Brent · ForkJoinPool Parallel Merge Sort · CAS & Treiber Lock-Free Stack (AtomicReference)
- **[42 · Optimasi JVM: JMH microbenchmark, Escape Analysis & Vector API](02-java/bagian-7-kompleksitas-dan-topik-khusus/42-optimasi-jvm-jmh-dan-memory-layout/README.md)** · 4 jam · Belum ditulis
  - Blackhole & warm-up di JMH · Scalar replacement & escape analysis · Pemangkasan GC pressure pada hot loop

### Capstone · [Mini Network & Routing Engine](02-java/capstone-routing-engine/README.md) · Draft

| Milestone | Dikerjakan setelah | Fase | Estimasi | Isi |
|---|---|---|---|---|
| M1 | Bagian I | 2 | 4 jam | Struktur linear, buffer, dan index memori awal |
| M2 | Bagian III | 3 | 5 jam | Mesin indexing pohon seimbang / trie & query dasar |
| M3 | Bagian IV | 4 | 5 jam | Optimasi query, scoring DP / greedy, dan top-K |
| M4 | Bagian V | 5 | 5 jam | Integrasi graf/routing/compaction dan metrik kompleksitas |
| M5 | Bagian VII | 7 | 6 jam | Finalisasi engine, concurrency/aproksimasi, dan suite benchmark lengkap |

---

## 03 · Track [TypeScript](03-typescript/README.md) (TypeScript 7 / Node.js 24)

**Runtime:** V8 hidden class, TypedArray, custom Heap/BST & Worker Threads · **Capstone:** [Mini Full-Text Search Engine](03-typescript/capstone-search-engine/README.md)

### Bagian I · [Memori & struktur data linear](03-typescript/bagian-1-memori-dan-struktur-linear/README.md) · Fase 2 · ±20 jam

- **[01 · Model memori runtime & representasi data](03-typescript/bagian-1-memori-dan-struktur-linear/01-model-memori-runtime/README.md)** · 3 jam · Belum ditulis
  - V8 pointer tagging & Smis · Hidden classes (Shapes) · TypedArray & ArrayBuffer
- **[02 · Dynamic array & bukti amortized resizing](03-typescript/bagian-1-memori-dan-struktur-linear/02-dynamic-array-dan-amortized-resizing/README.md)** · 3 jam · Belum ditulis
  - Implementasi DynamicArray<T> · Bukti potential method doubling · Pertumbuhan Array V8
- **[03 · Linked list & probabilistic skip list](03-typescript/bagian-1-memori-dan-struktur-linear/03-linked-list-dan-skip-list/README.md)** · 4 jam · Belum ditulis
  - Singly & doubly linked list · Analisis ekspektasi O(log n) Skip List · Biaya pointer chasing di V8
- **[04 · Stack, queue, circular deque & monotonic structures](03-typescript/bagian-1-memori-dan-struktur-linear/04-stack-queue-deque-dan-monotonic/README.md)** · 3 jam · Belum ditulis
  - Circular ring buffer O(1) · Monotonic stack & monotonic deque · Kenapa Array.shift() lambat O(n)
- **[05 · Hash table: chaining, open addressing & universal hashing](03-typescript/bagian-1-memori-dan-struktur-linear/05-hash-table-dan-universal-hashing/README.md)** · 4 jam · Belum ditulis
  - Separate chaining & Robin Hood hashing · Universal hashing & anti-collision · Perbandingan Map & Set V8
- **[06 · Cache locality, memory pooling & constant factor](03-typescript/bagian-1-memori-dan-struktur-linear/06-cache-locality-dan-constant-factor/README.md)** · 3 jam · Belum ditulis
  - Matrix traversal row vs column major · Float64Array vs object array · Benchmark empiris V8

### Bagian II · [Sorting & order statistics](03-typescript/bagian-2-sorting-dan-order-statistics/README.md) · Fase 2 · ±20 jam

- **[07 · Insertion sort, merge sort & hibrida Timsort](03-typescript/bagian-2-sorting-dan-order-statistics/07-insertion-merge-dan-timsort/README.md)** · 3 jam · Belum ditulis
  - Loop invariant Insertion Sort · Merge Sort via Master Theorem · TimSort di V8 Array.prototype.sort
- **[08 · Quicksort, Hoare/Lomuto partition & randomized analysis](03-typescript/bagian-2-sorting-dan-order-statistics/08-quicksort-dan-randomized-analysis/README.md)** · 4 jam · Belum ditulis
  - Invariant partisi Lomuto & Hoare · Bukti ekspektasi O(n log n) via indicator RV · Mitigasi worst-case & stack depth
- **[09 · Binary heap, d-ary heap, Fibonacci heap & heapsort](03-typescript/bagian-2-sorting-dan-order-statistics/09-heap-heapsort-dan-priority-queue/README.md)** · 4 jam · Belum ditulis
  - Build-heap O(n) deret matematis · Heapsort & d-ary heap · Implementasi indexed priority queue
- **[10 · Decision tree lower bound & linear-time sorting](03-typescript/bagian-2-sorting-dan-order-statistics/10-lower-bound-dan-linear-time-sorting/README.md)** · 3 jam · Belum ditulis
  - Bukti Omega(n log n) decision tree · Counting Sort stabil · Radix Sort berbasis TypedArray
- **[11 · Order statistics: Quickselect & Median-of-Medians](03-typescript/bagian-2-sorting-dan-order-statistics/11-order-statistics-dan-median-of-medians/README.md)** · 3 jam · Belum ditulis
  - Quickselect ekspektasi O(n) · BFPRT Median-of-Medians deterministik O(n) · Pembuktian rekurensi T(n/5)+T(7n/10)+cn
- **[12 · External sorting, K-way merge & replacement selection](03-typescript/bagian-2-sorting-dan-order-statistics/12-external-sorting-dan-k-way-merge/README.md)** · 3 jam · Belum ditulis
  - Model I/O disk & multi-way merge · Min-heap K-way merge · Node.js stream chunk merging

### Bagian III · [Pohon seimbang & indexing](03-typescript/bagian-3-pohon-dan-indexing/README.md) · Fase 3 · ±23 jam

- **[13 · Binary Search Tree & Order-Statistic Tree](03-typescript/bagian-3-pohon-dan-indexing/13-bst-dan-order-statistic-tree/README.md)** · 3 jam · Belum ditulis
  - Invariant BST & traversal · Successor, predecessor & deletion · Augmentasi subtree size untuk Select/Rank
- **[14 · AVL Tree & rotasi seimbang](03-typescript/bagian-3-pohon-dan-indexing/14-avl-tree/README.md)** · 4 jam · Belum ditulis
  - Bukti tinggi h <= 1.44 log n (Fibonacci) · Single & double rotation (LL, RR, LR, RL) · Verifikasi balance factor invariant
- **[15 · Red-Black Tree & pembuktian invariant formal](03-typescript/bagian-3-pohon-dan-indexing/15-red-black-tree/README.md)** · 5 jam · Belum ditulis
  - 5 properti Red-Black & bukti tinggi <= 2 log(n+1) · Insert & Delete fixup · Test properti 5 invariant acak
- **[16 · B-Tree & B+Tree untuk disk & database indexing](03-typescript/bagian-3-pohon-dan-indexing/16-btree-dan-bplus-tree/README.md)** · 4 jam · Belum ditulis
  - Minimum degree t & analisis tinggi O(log_t n) · Node splitting, merging & range scan B+Tree · Koneksi ke page index database
- **[17 · Segment Tree (lazy propagation) & Fenwick Tree (BIT)](03-typescript/bagian-3-pohon-dan-indexing/17-segment-tree-dan-fenwick-bit/README.md)** · 4 jam · Belum ditulis
  - Range query & point/range update O(log n) · Lazy propagation · Fenwick Tree berbasis Int32Array
- **[18 · Trie, compressed radix tree & Patricia trie](03-typescript/bagian-3-pohon-dan-indexing/18-trie-dan-radix-tree/README.md)** · 3 jam · Belum ditulis
  - Prefix lookup O(L) · Kompresi edge pada Radix Tree · Basis autocomplete search engine

### Bagian IV · [Paradigma perancangan algoritma](03-typescript/bagian-4-paradigma-algoritma/README.md) · Fase 4 · ±21 jam

- **[19 · Dynamic Programming: optimal substructure & memoization vs tabulation](03-typescript/bagian-4-paradigma-algoritma/19-dynamic-programming-dasar/README.md)** · 4 jam · Belum ditulis
  - Subproblem DAG · Top-down memoization vs bottom-up tabulation · LCS, Knapsack 0/1 & rekonstruksi solusi
- **[20 · DP lanjutan: interval, tree, bitmask & digit DP](03-typescript/bagian-4-paradigma-algoritma/20-dynamic-programming-lanjutan/README.md)** · 4 jam · Belum ditulis
  - Matrix Chain Multiplication (Interval DP) · Tree DP & rerooting · Bitmask TSP O(n^2 2^n) & Digit DP
- **[21 · Greedy algorithms & pengantar teori matroid](03-typescript/bagian-4-paradigma-algoritma/21-greedy-dan-teori-matroid/README.md)** · 4 jam · Belum ditulis
  - Greedy-choice property & exchange argument · Huffman coding & interval scheduling · Struktur matroid (hereditary & exchange)
- **[22 · Backtracking, pruning & branch-and-bound](03-typescript/bagian-4-paradigma-algoritma/22-backtracking-dan-branch-and-bound/README.md)** · 3 jam · Belum ditulis
  - Search space tree & constraint pruning · N-Queens & Sudoku solver · Lower-bound pruning di Branch-and-Bound
- **[23 · Two pointers, sliding window & binary search on answer](03-typescript/bagian-4-paradigma-algoritma/23-two-pointers-sliding-window-dan-binary-search/README.md)** · 3 jam · Belum ditulis
  - Bukti monotonisitas sliding window · Invariant binary search batas kiri/kanan · Parametric search pada fungsi monoton
- **[24 · Meet-in-the-Middle & optimasi Divide-and-Conquer DP](03-typescript/bagian-4-paradigma-algoritma/24-meet-in-the-middle-dan-dp-optimization/README.md)** · 3 jam · Belum ditulis
  - Pemangkasan O(2^n) ke O(2^(n/2)) · Convex Hull Trick dasar · Divide-and-Conquer DP optimization

### Bagian V · [Algoritma graf & network flow](03-typescript/bagian-5-graf-dan-network-flow/README.md) · Fase 5 · ±23 jam

- **[25 · Representasi graf, BFS, DFS & klasifikasi edge](03-typescript/bagian-5-graf-dan-network-flow/25-representasi-graf-bfs-dan-dfs/README.md)** · 3 jam · Belum ditulis
  - TypedArray CSR vs Adjacency List · BFS shortest path unweighted · DFS iteratif & deteksi siklus
- **[26 · Topological sort, SCC (Kosaraju/Tarjan) & articulation points](03-typescript/bagian-5-graf-dan-network-flow/26-topological-sort-dan-scc/README.md)** · 4 jam · Belum ditulis
  - Kahn algorithm & DFS finish time · Kosaraju & Tarjan SCC O(V+E) · Bridges & articulation points
- **[27 · Disjoint Set Union (O(alpha(n))) & Minimum Spanning Tree](03-typescript/bagian-5-graf-dan-network-flow/27-dsu-dan-minimum-spanning-tree/README.md)** · 4 jam · Belum ditulis
  - Union by rank + path compression · Teorema cut property MST · Kruskal & Prim dengan binary heap
- **[28 · Single-source shortest paths: Bellman-Ford, Dijkstra & A*](03-typescript/bagian-5-graf-dan-network-flow/28-single-source-shortest-paths/README.md)** · 4 jam · Belum ditulis
  - Relaksasi & deteksi negative cycle (Bellman-Ford) · Bukti kebenaran Dijkstra bobot non-negatif · Admissible & consistent heuristic pada A*
- **[29 · All-pairs shortest paths: Floyd-Warshall & Johnson](03-typescript/bagian-5-graf-dan-network-flow/29-all-pairs-shortest-paths/README.md)** · 3 jam · Belum ditulis
  - Transitive closure & Floyd-Warshall O(V^3) · Reweighting Johnson untuk graf sparse · Rekonstruksi path matriks
- **[30 · Maximum flow & min-cut: Ford-Fulkerson, Edmonds-Karp & Dinic](03-typescript/bagian-5-graf-dan-network-flow/30-maximum-flow-dan-min-cut/README.md)** · 5 jam · Belum ditulis
  - Residual network & Max-Flow Min-Cut Theorem · Edmonds-Karp O(VE^2) · Level graph + blocking flow Dinic & Bipartite Matching

### Bagian VI · [String, geometri & struktur probabilistik](03-typescript/bagian-6-string-geometri-dan-probabilistik/README.md) · Fase 6 · ±23 jam

- **[31 · String matching: Rabin-Karp, KMP & Z-Algorithm](03-typescript/bagian-6-string-geometri-dan-probabilistik/31-string-matching-kmp-z-rabin-karp/README.md)** · 4 jam · Belum ditulis
  - Rolling hash & false-positive check Rabin-Karp · Prefix function pi & bukti O(n+m) KMP · Z-array & pencocokan linear
- **[32 · Aho-Corasick automaton, Suffix Array & LCP](03-typescript/bagian-6-string-geometri-dan-probabilistik/32-aho-corasick-dan-suffix-array/README.md)** · 4 jam · Belum ditulis
  - Failure links multi-pattern Aho-Corasick · Konstruksi Suffix Array O(n log n) · Kasai LCP array
- **[33 · Computational geometry: orientation, Convex Hull & Closest Pair](03-typescript/bagian-6-string-geometri-dan-probabilistik/33-computational-geometry/README.md)** · 4 jam · Belum ditulis
  - Cross product orientation & segment intersection · Graham Scan / Andrew Monotone Chain O(n log n) · Divide-and-Conquer Closest Pair of Points
- **[34 · Struktur data probabilistik: Bloom Filter, Count-Min Sketch & HyperLogLog](03-typescript/bagian-6-string-geometri-dan-probabilistik/34-probabilistic-data-structures/README.md)** · 4 jam · Belum ditulis
  - Analisis false-positive rate optimal Bloom Filter · Error bound Count-Min Sketch · Estimasi kardinalitas HyperLogLog
- **[35 · Consistent hashing & arsitektur LSM-Tree](03-typescript/bagian-6-string-geometri-dan-probabilistik/35-consistent-hashing-dan-lsm-tree/README.md)** · 4 jam · Belum ditulis
  - Virtual nodes & minimal key movement · MemTable, SSTable, Compaction & Write Amplification · Integrasi Bloom Filter di LSM-Tree
- **[36 · Persistent & immutable data structures](03-typescript/bagian-6-string-geometri-dan-probabilistik/36-persistent-data-structures/README.md)** · 3 jam · Belum ditulis
  - Path copying pada Persistent Array/Segment Tree · Structural sharing · Aplikasi undo/redo & snapshot

### Bagian VII · [Teori kompleksitas & optimasi runtime](03-typescript/bagian-7-kompleksitas-dan-topik-khusus/README.md) · Fase 7 · ±22 jam

- **[37 · Kelas P, NP, co-NP & verifikasi waktu polinomial](03-typescript/bagian-7-kompleksitas-dan-topik-khusus/37-kelas-p-np-dan-verifikasi/README.md)** · 3 jam · Belum ditulis
  - Decision problem vs optimization problem · Formalisme bahasa & polynomial verifier · Contoh sertifikat Hamiltonian Cycle & Subset Sum
- **[38 · NP-Completeness & reduksi polinomial formal](03-typescript/bagian-7-kompleksitas-dan-topik-khusus/38-np-completeness-dan-reduksi/README.md)** · 4 jam · Belum ditulis
  - Teorema Cook-Levin (intuisi) · Rantai reduksi SAT -> 3-SAT -> Clique -> Vertex Cover -> Subset Sum · Menghindari arah reduksi terbalik
- **[39 · Approximation algorithms, rasio aproksimasi & FPTAS](03-typescript/bagian-7-kompleksitas-dan-topik-khusus/39-approximation-algorithms/README.md)** · 4 jam · Belum ditulis
  - 2-approximation Vertex Cover · Metric TSP 2-approx & Christofides 1.5-approx · PTAS & FPTAS untuk Knapsack
- **[40 · Randomized (Las Vegas vs Monte Carlo) & online algorithms](03-typescript/bagian-7-kompleksitas-dan-topik-khusus/40-randomized-dan-online-algorithms/README.md)** · 3 jam · Belum ditulis
  - Amplifikasi probabilitas sukses · Miller-Rabin primality test · Competitive analysis: Ski Rental & LRU Paging
- **[41 · Algoritma paralel (Work-Span) & struktur data lock-free](03-typescript/bagian-7-kompleksitas-dan-topik-khusus/41-parallel-dan-lock-free-algorithms/README.md)** · 4 jam · Belum ditulis
  - Model DAG Work-Span & Hukum Brent · Worker Threads parallel divide-and-conquer · SharedArrayBuffer & Atomics.compareExchange
- **[42 · Optimasi V8: Monomorphic IC, TypedArray & pengantar WebAssembly](03-typescript/bagian-7-kompleksitas-dan-topik-khusus/42-optimasi-v8-typedarray-dan-wasm/README.md)** · 4 jam · Belum ditulis
  - Menjaga inline cache monomorphic · Batch numeric via Float64Array · Kapan memindahkan kernel CPU ke WebAssembly

### Capstone · [Mini Full-Text Search Engine](03-typescript/capstone-search-engine/README.md) · Draft

| Milestone | Dikerjakan setelah | Fase | Estimasi | Isi |
|---|---|---|---|---|
| M1 | Bagian I | 2 | 4 jam | Struktur linear, buffer, dan index memori awal |
| M2 | Bagian III | 3 | 5 jam | Mesin indexing pohon seimbang / trie & query dasar |
| M3 | Bagian IV | 4 | 5 jam | Optimasi query, scoring DP / greedy, dan top-K |
| M4 | Bagian V | 5 | 5 jam | Integrasi graf/routing/compaction dan metrik kompleksitas |
| M5 | Bagian VII | 7 | 6 jam | Finalisasi engine, concurrency/aproksimasi, dan suite benchmark lengkap |

---

## 04 · [Perbandingan](04-perbandingan/README.md) · Fase 8

- **[P01 · Model memori, value type vs reference type & overhead boxing](04-perbandingan/P01-model-memori-dan-boxing/README.md)** · 2 jam · Belum ditulis
- **[P02 · Rosetta Stone koleksi standar lintas C#, Java & TypeScript](04-perbandingan/P02-rosetta-koleksi-standar/README.md)** · 3 jam · Belum ditulis
- **[P03 · Cache locality, array layout & dampak GC terhadap constant factor](04-perbandingan/P03-cache-locality-dan-gc/README.md)** · 3 jam · Belum ditulis
- **[P04 · Implementasi custom vs standard library (Heap, BST, Hash Table)](04-perbandingan/P04-custom-ds-vs-stdlib/README.md)** · 2 jam · Belum ditulis
- **[P05 · Benchmark empiris kompleksitas & verifikasi rasio pertumbuhan](04-perbandingan/P05-benchmark-empiris-lintas-runtime/README.md)** · 3 jam · Belum ditulis
- **[P06 · Concurrency & paralelisme algoritma lintas runtime](04-perbandingan/P06-paralelisme-dan-sinkronisasi/README.md)** · 2 jam · Belum ditulis
- **[P07 · Strategi memilih bahasa & struktur data untuk sistem berkinerja tinggi](04-perbandingan/P07-memilih-bahasa-dan-struktur-data/README.md)** · 2 jam · Belum ditulis
- **[P08 · Peta pola interview & terjemahan cepat antar tiga bahasa](04-perbandingan/P08-peta-pola-interview/README.md)** · 2 jam · Belum ditulis

## 05 · [Lampiran](05-lampiran/README.md)

- **[Glosarium istilah & notasi formal](05-lampiran/glosarium.md)** · Fase 8 · Draft
- **[Tabel kompleksitas master (struktur data & algoritma)](05-lampiran/tabel-kompleksitas-master.md)** · Fase 8 · Belum ditulis
- **[Cheat sheet pembuktian, deret & Master Theorem](05-lampiran/cheat-sheet-pembuktian-dan-master-theorem.md)** · Fase 8 · Belum ditulis
- **[Bank soal interview DSA: C# (.NET 10)](05-lampiran/soal-interview-csharp.md)** · Fase 8 · Belum ditulis
- **[Bank soal interview DSA: Java 25](05-lampiran/soal-interview-java.md)** · Fase 8 · Belum ditulis
- **[Bank soal interview DSA: TypeScript (Node.js 24)](05-lampiran/soal-interview-typescript.md)** · Fase 8 · Belum ditulis
- **[Daftar referensi resmi & bacaan lanjutan (CLRS, TAOCP, MIT)](05-lampiran/referensi.md)** · Fase 8 · Belum ditulis
