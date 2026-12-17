// Sumber data tunggal untuk scripts/generate-kerangka.mjs

export const tracks = [
  {
    key: 'csharp',
    folder: '01-csharp',
    name: 'C#',
    lang: 'C# 14 / .NET 10',
    runtime: 'Value type struct, Span<T>, ArrayPool, zero-allocation & SIMD',
    capstone: {
      slug: 'capstone-storage-engine',
      title: 'Mini Embedded Storage Engine',
    },
  },
  {
    key: 'java',
    folder: '02-java',
    name: 'Java',
    lang: 'Java 25 / Maven',
    runtime: 'Object header, boxing, Collections Framework, JMH & ForkJoinPool',
    capstone: {
      slug: 'capstone-routing-engine',
      title: 'Mini Network & Routing Engine',
    },
  },
  {
    key: 'typescript',
    folder: '03-typescript',
    name: 'TypeScript',
    lang: 'TypeScript 7 / Node.js 24',
    runtime: 'V8 hidden class, TypedArray, custom Heap/BST & Worker Threads',
    capstone: {
      slug: 'capstone-search-engine',
      title: 'Mini Full-Text Search Engine',
    },
  },
];

const ROMAN = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV', 5: 'V', 6: 'VI', 7: 'VII' };

export const bagian = [
  {
    no: 1,
    roman: ROMAN[1],
    fase: 2,
    slug: () => 'memori-dan-struktur-linear',
    title: () => 'Memori & struktur data linear',
    deskripsi: 'Model memori runtime, dynamic array, linked list, skip list, stack/queue/deque, hash table, serta dampak cache locality terhadap constant factor.',
  },
  {
    no: 2,
    roman: ROMAN[2],
    fase: 2,
    slug: () => 'sorting-dan-order-statistics',
    title: () => 'Sorting & order statistics',
    deskripsi: 'Algoritma pengurutan berbasis perbandingan dan linear-time, randomized analysis Quicksort, binary/d-ary/Fibonacci heap, order statistics, dan external sorting.',
  },
  {
    no: 3,
    roman: ROMAN[3],
    fase: 3,
    slug: () => 'pohon-dan-indexing',
    title: () => 'Pohon seimbang & indexing',
    deskripsi: 'Binary Search Tree, AVL Tree, Red-Black Tree beserta pembuktian invariant, B-Tree dan B+Tree untuk page I/O, Segment Tree, Fenwick Tree, serta Trie dan Radix Tree.',
  },
  {
    no: 4,
    roman: ROMAN[4],
    fase: 4,
    slug: () => 'paradigma-algoritma',
    title: () => 'Paradigma perancangan algoritma',
    deskripsi: 'Dynamic Programming (dasar hingga bitmask/digit/tree DP), Greedy Algorithms & teori matroid, Backtracking & Branch-and-Bound, Two Pointers/Sliding Window, dan Meet-in-the-Middle.',
  },
  {
    no: 5,
    roman: ROMAN[5],
    fase: 5,
    slug: () => 'graf-dan-network-flow',
    title: () => 'Algoritma graf & network flow',
    deskripsi: 'Representasi graf, BFS/DFS, Topological Sort, SCC, Disjoint Set Union (O(alpha(n))) & MST, Shortest Paths (Bellman-Ford, Dijkstra, A*, Floyd-Warshall, Johnson), serta Max-Flow/Min-Cut.',
  },
  {
    no: 6,
    roman: ROMAN[6],
    fase: 6,
    slug: () => 'string-geometri-dan-probabilistik',
    title: () => 'String, geometri & struktur probabilistik',
    deskripsi: 'String matching (Rabin-Karp, KMP, Z-Algorithm), Aho-Corasick & Suffix Array, Computational Geometry, Bloom Filter/Count-Min Sketch/HyperLogLog, Consistent Hashing & LSM-Tree, dan Persistent DS.',
  },
  {
    no: 7,
    roman: ROMAN[7],
    fase: 7,
    slug: () => 'kompleksitas-dan-topik-khusus',
    title: () => 'Teori kompleksitas & optimasi runtime',
    deskripsi: 'Kelas P dan NP, reduksi NP-Completeness formal, Approximation Algorithms, Randomized & Online Algorithms, Parallel/Lock-Free DS, serta optimasi runtime spesifik C#, Java, dan TypeScript.',
  },
];

export const fondasi = [
  {
    id: 'F01',
    slug: 'logika-induksi-dan-teknik-pembuktian',
    title: 'Logika proposisional, induksi matematis & teknik pembuktian',
    jam: 3,
    scope: ['Kuantor & implikasi', 'Direct proof & kontradiksi', 'Weak vs Strong Induction', 'Structural induction pada tree'],
  },
  {
    id: 'F02',
    slug: 'loop-invariant-dan-kebenaran-algoritma',
    title: 'Loop invariant & pembuktian kebenaran algoritma',
    jam: 3,
    scope: ['Initialization, Maintenance, Termination', 'Pembuktian binary search & insertion sort', 'Termination via variant function'],
  },
  {
    id: 'F03',
    slug: 'notasi-asimtotik-dan-pertumbuhan-fungsi',
    title: 'Notasi asimtotik (O, Omega, Theta, o, omega) & pertumbuhan fungsi',
    jam: 3,
    scope: ['Definisi formal batas atas, bawah & ketat', 'Little-o dan little-omega', 'Hierarki laju pertumbuhan & Stirling approximation'],
  },
  {
    id: 'F04',
    slug: 'rekurensi-dan-master-theorem',
    title: 'Relasi rekurensi, pohon rekursi, Master Theorem & Akra-Bazzi',
    jam: 4,
    scope: ['Substitution method', 'Recursion tree', '3 kasus Master Theorem', 'Pengantar Akra-Bazzi untuk partisi tak seimbang'],
  },
  {
    id: 'F05',
    slug: 'probabilitas-diskrit-dan-algoritma-acak',
    title: 'Probabilitas diskrit, variabel acak & analisis algoritma acak',
    jam: 3,
    scope: ['Linearity of expectation', 'Indicator random variables', 'Tail bounds (Markov & Chernoff)'],
  },
  {
    id: 'F06',
    slug: 'amortized-analysis',
    title: 'Amortized analysis (Aggregate, Accounting & Potential Method)',
    jam: 4,
    scope: ['Aggregate method', 'Accounting method', 'Potential function Phi(D_i)', 'Studi kasus multipop stack & binary counter'],
  },
  {
    id: 'F07',
    slug: 'model-ram-dan-hierarki-memori',
    title: 'Model komputasi RAM, hierarki memori & algoritma cache-oblivious',
    jam: 3,
    scope: ['Word-RAM vs External Memory (DAM)', 'L1/L2/L3 cache line & spatial locality', 'Pengaruh pointer chasing terhadap throughput'],
  },
  {
    id: 'F08',
    slug: 'pengujian-invariant-dan-benchmark-empiris',
    title: 'Metodologi pengujian invariant & benchmark kompleksitas empiris',
    jam: 3,
    scope: ['Property-based & invariant assertions', 'Doubling ratio test T(2n)/T(n)', 'Menghindari bias JIT/GC pada mikrobenchmark'],
  },
];

export const modules = [
  // Bagian I (M01-M06)
  {
    no: 1,
    bagian: 1,
    jam: 3,
    slug: 'model-memori-runtime',
    title: 'Model memori runtime & representasi data',
    scope: {
      csharp: ['Stack vs Heap di .NET 10', 'Value type struct vs class', 'Span<T> & MemoryMarshal'],
      java: ['JVM object header & compressed OOPs', 'Primitive vs boxed types', 'Layout array di JVM'],
      typescript: ['V8 pointer tagging & Smis', 'Hidden classes (Shapes)', 'TypedArray & ArrayBuffer'],
    },
  },
  {
    no: 2,
    bagian: 1,
    jam: 3,
    slug: 'dynamic-array-dan-amortized-resizing',
    title: 'Dynamic array & bukti amortized resizing',
    scope: {
      csharp: ['Implementasi DynamicArray<T>', 'Bukti potential method doubling', 'Perbandingan dengan List<T>'],
      java: ['Implementasi DynamicArray<E>', 'Bukti potential method doubling', 'Perbandingan dengan ArrayList'],
      typescript: ['Implementasi DynamicArray<T>', 'Bukti potential method doubling', 'Pertumbuhan Array V8'],
    },
  },
  {
    no: 3,
    bagian: 1,
    jam: 4,
    slug: 'linked-list-dan-skip-list',
    title: 'Linked list & probabilistic skip list',
    scope: {
      csharp: ['Singly & doubly linked list', 'Analisis ekspektasi O(log n) Skip List', 'Perbandingan LinkedList<T>'],
      java: ['Singly & doubly linked list', 'Analisis ekspektasi O(log n) Skip List', 'Perbandingan LinkedList & ConcurrentSkipListMap'],
      typescript: ['Singly & doubly linked list', 'Analisis ekspektasi O(log n) Skip List', 'Biaya pointer chasing di V8'],
    },
  },
  {
    no: 4,
    bagian: 1,
    jam: 3,
    slug: 'stack-queue-deque-dan-monotonic',
    title: 'Stack, queue, circular deque & monotonic structures',
    scope: {
      csharp: ['Circular ring buffer O(1)', 'Monotonic stack & monotonic deque', 'Perbandingan Queue<T> & Stack<T>'],
      java: ['Circular ring buffer O(1)', 'Monotonic stack & monotonic deque', 'Perbandingan ArrayDeque'],
      typescript: ['Circular ring buffer O(1)', 'Monotonic stack & monotonic deque', 'Kenapa Array.shift() lambat O(n)'],
    },
  },
  {
    no: 5,
    bagian: 1,
    jam: 4,
    slug: 'hash-table-dan-universal-hashing',
    title: 'Hash table: chaining, open addressing & universal hashing',
    scope: {
      csharp: ['Separate chaining vs Robin Hood hashing', 'Load factor & universal hashing', 'Internal Dictionary<K,V>'],
      java: ['Separate chaining & treeification', 'Open addressing & probe sequence', 'Internal HashMap Java 25'],
      typescript: ['Separate chaining & Robin Hood hashing', 'Universal hashing & anti-collision', 'Perbandingan Map & Set V8'],
    },
  },
  {
    no: 6,
    bagian: 1,
    jam: 3,
    slug: 'cache-locality-dan-constant-factor',
    title: 'Cache locality, memory pooling & constant factor',
    scope: {
      csharp: ['Matrix traversal row vs column major', 'ArrayPool<T> & struct of arrays', 'Benchmark empiris L1 cache'],
      java: ['Matrix traversal row vs column major', 'Flat array vs object graph', 'Benchmark empiris JVM'],
      typescript: ['Matrix traversal row vs column major', 'Float64Array vs object array', 'Benchmark empiris V8'],
    },
  },

  // Bagian II (M07-M12)
  {
    no: 7,
    bagian: 2,
    jam: 3,
    slug: 'insertion-merge-dan-timsort',
    title: 'Insertion sort, merge sort & hibrida Timsort',
    scope: {
      csharp: ['Loop invariant Insertion Sort', 'Merge Sort via Master Theorem', 'Ide galloping & run di Timsort'],
      java: ['Loop invariant Insertion Sort', 'Merge Sort via Master Theorem', 'TimSort di Arrays.sort'],
      typescript: ['Loop invariant Insertion Sort', 'Merge Sort via Master Theorem', 'TimSort di V8 Array.prototype.sort'],
    },
  },
  {
    no: 8,
    bagian: 2,
    jam: 4,
    slug: 'quicksort-dan-randomized-analysis',
    title: 'Quicksort, Hoare/Lomuto partition & randomized analysis',
    scope: {
      csharp: ['Invariant partisi Lomuto & Hoare', 'Bukti ekspektasi O(n log n) via indicator RV', '3-way partition & Introsort'],
      java: ['Invariant partisi Lomuto & Hoare', 'Bukti ekspektasi O(n log n) via indicator RV', 'Dual-Pivot Quicksort'],
      typescript: ['Invariant partisi Lomuto & Hoare', 'Bukti ekspektasi O(n log n) via indicator RV', 'Mitigasi worst-case & stack depth'],
    },
  },
  {
    no: 9,
    bagian: 2,
    jam: 4,
    slug: 'heap-heapsort-dan-priority-queue',
    title: 'Binary heap, d-ary heap, Fibonacci heap & heapsort',
    scope: {
      csharp: ['Build-heap O(n) deret matematis', 'Heapsort & d-ary heap cache-friendly', 'Perbandingan PriorityQueue<TElement,TPriority>'],
      java: ['Build-heap O(n) deret matematis', 'Heapsort & konsep Fibonacci heap', 'Perbandingan PriorityQueue'],
      typescript: ['Build-heap O(n) deret matematis', 'Heapsort & d-ary heap', 'Implementasi indexed priority queue'],
    },
  },
  {
    no: 10,
    bagian: 2,
    jam: 3,
    slug: 'lower-bound-dan-linear-time-sorting',
    title: 'Decision tree lower bound & linear-time sorting',
    scope: {
      csharp: ['Bukti Omega(n log n) decision tree', 'Counting Sort stabil', 'Radix Sort & Bucket Sort'],
      java: ['Bukti Omega(n log n) decision tree', 'Counting Sort stabil', 'Radix Sort & Bucket Sort'],
      typescript: ['Bukti Omega(n log n) decision tree', 'Counting Sort stabil', 'Radix Sort berbasis TypedArray'],
    },
  },
  {
    no: 11,
    bagian: 2,
    jam: 3,
    slug: 'order-statistics-dan-median-of-medians',
    title: 'Order statistics: Quickselect & Median-of-Medians',
    scope: {
      csharp: ['Quickselect ekspektasi O(n)', 'BFPRT Median-of-Medians deterministik O(n)', 'Pembuktian rekurensi T(n/5)+T(7n/10)+cn'],
      java: ['Quickselect ekspektasi O(n)', 'BFPRT Median-of-Medians deterministik O(n)', 'Pembuktian rekurensi T(n/5)+T(7n/10)+cn'],
      typescript: ['Quickselect ekspektasi O(n)', 'BFPRT Median-of-Medians deterministik O(n)', 'Pembuktian rekurensi T(n/5)+T(7n/10)+cn'],
    },
  },
  {
    no: 12,
    bagian: 2,
    jam: 3,
    slug: 'external-sorting-dan-k-way-merge',
    title: 'External sorting, K-way merge & replacement selection',
    scope: {
      csharp: ['Model I/O disk & multi-way merge', 'Min-heap K-way merge', 'Streaming buffer file besar .NET'],
      java: ['Model I/O disk & multi-way merge', 'Min-heap K-way merge', 'Buffered streams Java NIO'],
      typescript: ['Model I/O disk & multi-way merge', 'Min-heap K-way merge', 'Node.js stream chunk merging'],
    },
  },

  // Bagian III (M13-M18)
  {
    no: 13,
    bagian: 3,
    jam: 3,
    slug: 'bst-dan-order-statistic-tree',
    title: 'Binary Search Tree & Order-Statistic Tree',
    scope: {
      csharp: ['Invariant BST & traversal', 'Successor, predecessor & deletion', 'Augmentasi subtree size untuk Select/Rank'],
      java: ['Invariant BST & traversal', 'Successor, predecessor & deletion', 'Augmentasi subtree size untuk Select/Rank'],
      typescript: ['Invariant BST & traversal', 'Successor, predecessor & deletion', 'Augmentasi subtree size untuk Select/Rank'],
    },
  },
  {
    no: 14,
    bagian: 3,
    jam: 4,
    slug: 'avl-tree',
    title: 'AVL Tree & rotasi seimbang',
    scope: {
      csharp: ['Bukti tinggi h <= 1.44 log n (Fibonacci)', 'Single & double rotation (LL, RR, LR, RL)', 'Verifikasi balance factor invariant'],
      java: ['Bukti tinggi h <= 1.44 log n (Fibonacci)', 'Single & double rotation (LL, RR, LR, RL)', 'Verifikasi balance factor invariant'],
      typescript: ['Bukti tinggi h <= 1.44 log n (Fibonacci)', 'Single & double rotation (LL, RR, LR, RL)', 'Verifikasi balance factor invariant'],
    },
  },
  {
    no: 15,
    bagian: 3,
    jam: 5,
    slug: 'red-black-tree',
    title: 'Red-Black Tree & pembuktian invariant formal',
    scope: {
      csharp: ['5 properti Red-Black & bukti tinggi <= 2 log(n+1)', 'Insert fixup (3 kasus)', 'Delete fixup & perbandingan SortedDictionary'],
      java: ['5 properti Red-Black & bukti tinggi <= 2 log(n+1)', 'Insert & Delete fixup', 'Perbandingan TreeMap'],
      typescript: ['5 properti Red-Black & bukti tinggi <= 2 log(n+1)', 'Insert & Delete fixup', 'Test properti 5 invariant acak'],
    },
  },
  {
    no: 16,
    bagian: 3,
    jam: 4,
    slug: 'btree-dan-bplus-tree',
    title: 'B-Tree & B+Tree untuk disk & database indexing',
    scope: {
      csharp: ['Minimum degree t & analisis tinggi O(log_t n)', 'Node splitting, merging & range scan B+Tree', 'Koneksi ke page index database'],
      java: ['Minimum degree t & analisis tinggi O(log_t n)', 'Node splitting, merging & range scan B+Tree', 'Koneksi ke page index database'],
      typescript: ['Minimum degree t & analisis tinggi O(log_t n)', 'Node splitting, merging & range scan B+Tree', 'Koneksi ke page index database'],
    },
  },
  {
    no: 17,
    bagian: 3,
    jam: 4,
    slug: 'segment-tree-dan-fenwick-bit',
    title: 'Segment Tree (lazy propagation) & Fenwick Tree (BIT)',
    scope: {
      csharp: ['Range query & point/range update O(log n)', 'Lazy propagation', 'Fenwick Tree via bit manipulation x & -x'],
      java: ['Range query & point/range update O(log n)', 'Lazy propagation', 'Fenwick Tree via bit manipulation x & -x'],
      typescript: ['Range query & point/range update O(log n)', 'Lazy propagation', 'Fenwick Tree berbasis Int32Array'],
    },
  },
  {
    no: 18,
    bagian: 3,
    jam: 3,
    slug: 'trie-dan-radix-tree',
    title: 'Trie, compressed radix tree & Patricia trie',
    scope: {
      csharp: ['Prefix lookup O(L)', 'Kompresi edge pada Radix Tree', 'Optimasi memori node'],
      java: ['Prefix lookup O(L)', 'Kompresi edge pada Radix Tree', 'Optimasi memori node'],
      typescript: ['Prefix lookup O(L)', 'Kompresi edge pada Radix Tree', 'Basis autocomplete search engine'],
    },
  },

  // Bagian IV (M19-M24)
  {
    no: 19,
    bagian: 4,
    jam: 4,
    slug: 'dynamic-programming-dasar',
    title: 'Dynamic Programming: optimal substructure & memoization vs tabulation',
    scope: {
      csharp: ['Subproblem DAG', 'Top-down memoization vs bottom-up tabulation', 'LCS, Knapsack 0/1 & rekonstruksi solusi'],
      java: ['Subproblem DAG', 'Top-down memoization vs bottom-up tabulation', 'LCS, Knapsack 0/1 & rekonstruksi solusi'],
      typescript: ['Subproblem DAG', 'Top-down memoization vs bottom-up tabulation', 'LCS, Knapsack 0/1 & rekonstruksi solusi'],
    },
  },
  {
    no: 20,
    bagian: 4,
    jam: 4,
    slug: 'dynamic-programming-lanjutan',
    title: 'DP lanjutan: interval, tree, bitmask & digit DP',
    scope: {
      csharp: ['Matrix Chain Multiplication (Interval DP)', 'Tree DP & rerooting', 'Bitmask TSP O(n^2 2^n) & Digit DP'],
      java: ['Matrix Chain Multiplication (Interval DP)', 'Tree DP & rerooting', 'Bitmask TSP O(n^2 2^n) & Digit DP'],
      typescript: ['Matrix Chain Multiplication (Interval DP)', 'Tree DP & rerooting', 'Bitmask TSP O(n^2 2^n) & Digit DP'],
    },
  },
  {
    no: 21,
    bagian: 4,
    jam: 4,
    slug: 'greedy-dan-teori-matroid',
    title: 'Greedy algorithms & pengantar teori matroid',
    scope: {
      csharp: ['Greedy-choice property & exchange argument', 'Huffman coding & interval scheduling', 'Struktur matroid (hereditary & exchange)'],
      java: ['Greedy-choice property & exchange argument', 'Huffman coding & interval scheduling', 'Struktur matroid (hereditary & exchange)'],
      typescript: ['Greedy-choice property & exchange argument', 'Huffman coding & interval scheduling', 'Struktur matroid (hereditary & exchange)'],
    },
  },
  {
    no: 22,
    bagian: 4,
    jam: 3,
    slug: 'backtracking-dan-branch-and-bound',
    title: 'Backtracking, pruning & branch-and-bound',
    scope: {
      csharp: ['Search space tree & constraint pruning', 'N-Queens & Sudoku solver', 'Lower-bound pruning di Branch-and-Bound'],
      java: ['Search space tree & constraint pruning', 'N-Queens & Sudoku solver', 'Lower-bound pruning di Branch-and-Bound'],
      typescript: ['Search space tree & constraint pruning', 'N-Queens & Sudoku solver', 'Lower-bound pruning di Branch-and-Bound'],
    },
  },
  {
    no: 23,
    bagian: 4,
    jam: 3,
    slug: 'two-pointers-sliding-window-dan-binary-search',
    title: 'Two pointers, sliding window & binary search on answer',
    scope: {
      csharp: ['Bukti monotonisitas sliding window', 'Invariant binary search batas kiri/kanan', 'Parametric search pada fungsi monoton'],
      java: ['Bukti monotonisitas sliding window', 'Invariant binary search batas kiri/kanan', 'Parametric search pada fungsi monoton'],
      typescript: ['Bukti monotonisitas sliding window', 'Invariant binary search batas kiri/kanan', 'Parametric search pada fungsi monoton'],
    },
  },
  {
    no: 24,
    bagian: 4,
    jam: 3,
    slug: 'meet-in-the-middle-dan-dp-optimization',
    title: 'Meet-in-the-Middle & optimasi Divide-and-Conquer DP',
    scope: {
      csharp: ['Pemangkasan O(2^n) ke O(2^(n/2))', 'Convex Hull Trick dasar', 'Divide-and-Conquer DP optimization'],
      java: ['Pemangkasan O(2^n) ke O(2^(n/2))', 'Convex Hull Trick dasar', 'Divide-and-Conquer DP optimization'],
      typescript: ['Pemangkasan O(2^n) ke O(2^(n/2))', 'Convex Hull Trick dasar', 'Divide-and-Conquer DP optimization'],
    },
  },

  // Bagian V (M25-M30)
  {
    no: 25,
    bagian: 5,
    jam: 3,
    slug: 'representasi-graf-bfs-dan-dfs',
    title: 'Representasi graf, BFS, DFS & klasifikasi edge',
    scope: {
      csharp: ['CSR / Adjacency List vs Matrix', 'BFS shortest path unweighted', 'DFS White-Gray-Black & Tree/Back/Forward/Cross edge'],
      java: ['CSR / Adjacency List vs Matrix', 'BFS shortest path unweighted', 'DFS White-Gray-Black & klasifikasi edge'],
      typescript: ['TypedArray CSR vs Adjacency List', 'BFS shortest path unweighted', 'DFS iteratif & deteksi siklus'],
    },
  },
  {
    no: 26,
    bagian: 5,
    jam: 4,
    slug: 'topological-sort-dan-scc',
    title: 'Topological sort, SCC (Kosaraju/Tarjan) & articulation points',
    scope: {
      csharp: ['Kahn algorithm & DFS finish time', 'Kosaraju & Tarjan SCC O(V+E)', 'Bridges & articulation points'],
      java: ['Kahn algorithm & DFS finish time', 'Kosaraju & Tarjan SCC O(V+E)', 'Bridges & articulation points'],
      typescript: ['Kahn algorithm & DFS finish time', 'Kosaraju & Tarjan SCC O(V+E)', 'Bridges & articulation points'],
    },
  },
  {
    no: 27,
    bagian: 5,
    jam: 4,
    slug: 'dsu-dan-minimum-spanning-tree',
    title: 'Disjoint Set Union (O(alpha(n))) & Minimum Spanning Tree',
    scope: {
      csharp: ['Union by rank + path compression', 'Teorema cut property MST', 'Kruskal & Prim dengan binary heap'],
      java: ['Union by rank + path compression', 'Teorema cut property MST', 'Kruskal & Prim dengan binary heap'],
      typescript: ['Union by rank + path compression', 'Teorema cut property MST', 'Kruskal & Prim dengan binary heap'],
    },
  },
  {
    no: 28,
    bagian: 5,
    jam: 4,
    slug: 'single-source-shortest-paths',
    title: 'Single-source shortest paths: Bellman-Ford, Dijkstra & A*',
    scope: {
      csharp: ['Relaksasi & deteksi negative cycle (Bellman-Ford)', 'Bukti kebenaran Dijkstra bobot non-negatif', 'Admissible & consistent heuristic pada A*'],
      java: ['Relaksasi & deteksi negative cycle (Bellman-Ford)', 'Bukti kebenaran Dijkstra bobot non-negatif', 'Admissible & consistent heuristic pada A*'],
      typescript: ['Relaksasi & deteksi negative cycle (Bellman-Ford)', 'Bukti kebenaran Dijkstra bobot non-negatif', 'Admissible & consistent heuristic pada A*'],
    },
  },
  {
    no: 29,
    bagian: 5,
    jam: 3,
    slug: 'all-pairs-shortest-paths',
    title: 'All-pairs shortest paths: Floyd-Warshall & Johnson',
    scope: {
      csharp: ['Transitive closure & Floyd-Warshall O(V^3)', 'Reweighting Johnson untuk graf sparse', 'Rekonstruksi path matriks'],
      java: ['Transitive closure & Floyd-Warshall O(V^3)', 'Reweighting Johnson untuk graf sparse', 'Rekonstruksi path matriks'],
      typescript: ['Transitive closure & Floyd-Warshall O(V^3)', 'Reweighting Johnson untuk graf sparse', 'Rekonstruksi path matriks'],
    },
  },
  {
    no: 30,
    bagian: 5,
    jam: 5,
    slug: 'maximum-flow-dan-min-cut',
    title: 'Maximum flow & min-cut: Ford-Fulkerson, Edmonds-Karp & Dinic',
    scope: {
      csharp: ['Residual network & Max-Flow Min-Cut Theorem', 'Edmonds-Karp O(VE^2)', 'Level graph + blocking flow Dinic & Bipartite Matching'],
      java: ['Residual network & Max-Flow Min-Cut Theorem', 'Edmonds-Karp O(VE^2)', 'Level graph + blocking flow Dinic & Bipartite Matching'],
      typescript: ['Residual network & Max-Flow Min-Cut Theorem', 'Edmonds-Karp O(VE^2)', 'Level graph + blocking flow Dinic & Bipartite Matching'],
    },
  },

  // Bagian VI (M31-M36)
  {
    no: 31,
    bagian: 6,
    jam: 4,
    slug: 'string-matching-kmp-z-rabin-karp',
    title: 'String matching: Rabin-Karp, KMP & Z-Algorithm',
    scope: {
      csharp: ['Rolling hash & false-positive check Rabin-Karp', 'Prefix function pi & bukti O(n+m) KMP', 'Z-array & pencocokan linear'],
      java: ['Rolling hash & false-positive check Rabin-Karp', 'Prefix function pi & bukti O(n+m) KMP', 'Z-array & pencocokan linear'],
      typescript: ['Rolling hash & false-positive check Rabin-Karp', 'Prefix function pi & bukti O(n+m) KMP', 'Z-array & pencocokan linear'],
    },
  },
  {
    no: 32,
    bagian: 6,
    jam: 4,
    slug: 'aho-corasick-dan-suffix-array',
    title: 'Aho-Corasick automaton, Suffix Array & LCP',
    scope: {
      csharp: ['Failure links multi-pattern Aho-Corasick', 'Konstruksi Suffix Array O(n log n)', 'Kasai LCP array'],
      java: ['Failure links multi-pattern Aho-Corasick', 'Konstruksi Suffix Array O(n log n)', 'Kasai LCP array'],
      typescript: ['Failure links multi-pattern Aho-Corasick', 'Konstruksi Suffix Array O(n log n)', 'Kasai LCP array'],
    },
  },
  {
    no: 33,
    bagian: 6,
    jam: 4,
    slug: 'computational-geometry',
    title: 'Computational geometry: orientation, Convex Hull & Closest Pair',
    scope: {
      csharp: ['Cross product orientation & segment intersection', 'Graham Scan / Andrew Monotone Chain O(n log n)', 'Divide-and-Conquer Closest Pair of Points'],
      java: ['Cross product orientation & segment intersection', 'Graham Scan / Andrew Monotone Chain O(n log n)', 'Divide-and-Conquer Closest Pair of Points'],
      typescript: ['Cross product orientation & segment intersection', 'Graham Scan / Andrew Monotone Chain O(n log n)', 'Divide-and-Conquer Closest Pair of Points'],
    },
  },
  {
    no: 34,
    bagian: 6,
    jam: 4,
    slug: 'probabilistic-data-structures',
    title: 'Struktur data probabilistik: Bloom Filter, Count-Min Sketch & HyperLogLog',
    scope: {
      csharp: ['Analisis false-positive rate optimal Bloom Filter', 'Error bound Count-Min Sketch', 'Estimasi kardinalitas HyperLogLog'],
      java: ['Analisis false-positive rate optimal Bloom Filter', 'Error bound Count-Min Sketch', 'Estimasi kardinalitas HyperLogLog'],
      typescript: ['Analisis false-positive rate optimal Bloom Filter', 'Error bound Count-Min Sketch', 'Estimasi kardinalitas HyperLogLog'],
    },
  },
  {
    no: 35,
    bagian: 6,
    jam: 4,
    slug: 'consistent-hashing-dan-lsm-tree',
    title: 'Consistent hashing & arsitektur LSM-Tree',
    scope: {
      csharp: ['Virtual nodes & minimal key movement', 'MemTable, SSTable, Compaction & Write Amplification', 'Integrasi Bloom Filter di LSM-Tree'],
      java: ['Virtual nodes & minimal key movement', 'MemTable, SSTable, Compaction & Write Amplification', 'Integrasi Bloom Filter di LSM-Tree'],
      typescript: ['Virtual nodes & minimal key movement', 'MemTable, SSTable, Compaction & Write Amplification', 'Integrasi Bloom Filter di LSM-Tree'],
    },
  },
  {
    no: 36,
    bagian: 6,
    jam: 3,
    slug: 'persistent-data-structures',
    title: 'Persistent & immutable data structures',
    scope: {
      csharp: ['Path copying pada Persistent Array/Segment Tree', 'Structural sharing', 'Perbandingan System.Collections.Immutable'],
      java: ['Path copying pada Persistent Array/Segment Tree', 'Structural sharing', 'Perbandingan List.copyOf / persistent tree'],
      typescript: ['Path copying pada Persistent Array/Segment Tree', 'Structural sharing', 'Aplikasi undo/redo & snapshot'],
    },
  },

  // Bagian VII (M37-M42)
  {
    no: 37,
    bagian: 7,
    jam: 3,
    slug: 'kelas-p-np-dan-verifikasi',
    title: 'Kelas P, NP, co-NP & verifikasi waktu polinomial',
    scope: {
      csharp: ['Decision problem vs optimization problem', 'Formalisme bahasa & polynomial verifier', 'Contoh sertifikat Hamiltonian Cycle & Subset Sum'],
      java: ['Decision problem vs optimization problem', 'Formalisme bahasa & polynomial verifier', 'Contoh sertifikat Hamiltonian Cycle & Subset Sum'],
      typescript: ['Decision problem vs optimization problem', 'Formalisme bahasa & polynomial verifier', 'Contoh sertifikat Hamiltonian Cycle & Subset Sum'],
    },
  },
  {
    no: 38,
    bagian: 7,
    jam: 4,
    slug: 'np-completeness-dan-reduksi',
    title: 'NP-Completeness & reduksi polinomial formal',
    scope: {
      csharp: ['Teorema Cook-Levin (intuisi)', 'Rantai reduksi SAT -> 3-SAT -> Clique -> Vertex Cover -> Subset Sum', 'Menghindari arah reduksi terbalik'],
      java: ['Teorema Cook-Levin (intuisi)', 'Rantai reduksi SAT -> 3-SAT -> Clique -> Vertex Cover -> Subset Sum', 'Menghindari arah reduksi terbalik'],
      typescript: ['Teorema Cook-Levin (intuisi)', 'Rantai reduksi SAT -> 3-SAT -> Clique -> Vertex Cover -> Subset Sum', 'Menghindari arah reduksi terbalik'],
    },
  },
  {
    no: 39,
    bagian: 7,
    jam: 4,
    slug: 'approximation-algorithms',
    title: 'Approximation algorithms, rasio aproksimasi & FPTAS',
    scope: {
      csharp: ['2-approximation Vertex Cover', 'Metric TSP 2-approx & Christofides 1.5-approx', 'PTAS & FPTAS untuk Knapsack'],
      java: ['2-approximation Vertex Cover', 'Metric TSP 2-approx & Christofides 1.5-approx', 'PTAS & FPTAS untuk Knapsack'],
      typescript: ['2-approximation Vertex Cover', 'Metric TSP 2-approx & Christofides 1.5-approx', 'PTAS & FPTAS untuk Knapsack'],
    },
  },
  {
    no: 40,
    bagian: 7,
    jam: 3,
    slug: 'randomized-dan-online-algorithms',
    title: 'Randomized (Las Vegas vs Monte Carlo) & online algorithms',
    scope: {
      csharp: ['Amplifikasi probabilitas sukses', 'Miller-Rabin primality test', 'Competitive analysis: Ski Rental & LRU Paging'],
      java: ['Amplifikasi probabilitas sukses', 'Miller-Rabin primality test', 'Competitive analysis: Ski Rental & LRU Paging'],
      typescript: ['Amplifikasi probabilitas sukses', 'Miller-Rabin primality test', 'Competitive analysis: Ski Rental & LRU Paging'],
    },
  },
  {
    no: 41,
    bagian: 7,
    jam: 4,
    slug: 'parallel-dan-lock-free-algorithms',
    title: 'Algoritma paralel (Work-Span) & struktur data lock-free',
    scope: {
      csharp: ['Model DAG Work-Span & Hukum Brent', 'Parallel Merge Sort', 'CAS & Treiber Lock-Free Stack (.NET Interlocked)'],
      java: ['Model DAG Work-Span & Hukum Brent', 'ForkJoinPool Parallel Merge Sort', 'CAS & Treiber Lock-Free Stack (AtomicReference)'],
      typescript: ['Model DAG Work-Span & Hukum Brent', 'Worker Threads parallel divide-and-conquer', 'SharedArrayBuffer & Atomics.compareExchange'],
    },
  },
  {
    no: 42,
    bagian: 7,
    jam: 4,
    slug: 'optimasi-runtime-khusus',
    perTrack: {
      csharp: {
        slug: 'optimasi-span-simd-dan-benchmarkdotnet',
        title: 'Optimasi .NET: Span<T>, ArrayPool, SIMD Vector<T> & BenchmarkDotNet',
        scope: ['Zero-allocation parsing dengan Span<T>', 'Vector128/256 SIMD dot product', 'Profiling alokasi dengan BenchmarkDotNet'],
      },
      java: {
        slug: 'optimasi-jvm-jmh-dan-memory-layout',
        title: 'Optimasi JVM: JMH microbenchmark, Escape Analysis & Vector API',
        scope: ['Blackhole & warm-up di JMH', 'Scalar replacement & escape analysis', 'Pemangkasan GC pressure pada hot loop'],
      },
      typescript: {
        slug: 'optimasi-v8-typedarray-dan-wasm',
        title: 'Optimasi V8: Monomorphic IC, TypedArray & pengantar WebAssembly',
        scope: ['Menjaga inline cache monomorphic', 'Batch numeric via Float64Array', 'Kapan memindahkan kernel CPU ke WebAssembly'],
      },
    },
  },
];

export const capstoneMilestones = [
  { id: 'M1', setelah: 1, fase: 2, jam: 4, title: 'Struktur linear, buffer, dan index memori awal' },
  { id: 'M2', setelah: 3, fase: 3, jam: 5, title: 'Mesin indexing pohon seimbang / trie & query dasar' },
  { id: 'M3', setelah: 4, fase: 4, jam: 5, title: 'Optimasi query, scoring DP / greedy, dan top-K' },
  { id: 'M4', setelah: 5, fase: 5, jam: 5, title: 'Integrasi graf/routing/compaction dan metrik kompleksitas' },
  { id: 'M5', setelah: 7, fase: 7, jam: 6, title: 'Finalisasi engine, concurrency/aproksimasi, dan suite benchmark lengkap' },
];

export const perbandingan = [
  { id: 'P01', slug: 'model-memori-dan-boxing', title: 'Model memori, value type vs reference type & overhead boxing', jam: 2 },
  { id: 'P02', slug: 'rosetta-koleksi-standar', title: 'Rosetta Stone koleksi standar lintas C#, Java & TypeScript', jam: 3 },
  { id: 'P03', slug: 'cache-locality-dan-gc', title: 'Cache locality, array layout & dampak GC terhadap constant factor', jam: 3 },
  { id: 'P04', slug: 'custom-ds-vs-stdlib', title: 'Implementasi custom vs standard library (Heap, BST, Hash Table)', jam: 2 },
  { id: 'P05', slug: 'benchmark-empiris-lintas-runtime', title: 'Benchmark empiris kompleksitas & verifikasi rasio pertumbuhan', jam: 3 },
  { id: 'P06', slug: 'paralelisme-dan-sinkronisasi', title: 'Concurrency & paralelisme algoritma lintas runtime', jam: 2 },
  { id: 'P07', slug: 'memilih-bahasa-dan-struktur-data', title: 'Strategi memilih bahasa & struktur data untuk sistem berkinerja tinggi', jam: 2 },
  { id: 'P08', slug: 'peta-pola-interview', title: 'Peta pola interview & terjemahan cepat antar tiga bahasa', jam: 2 },
];

export const lampiran = [
  { file: 'glosarium.md', title: 'Glosarium istilah & notasi formal', fase: 8 },
  { file: 'tabel-kompleksitas-master.md', title: 'Tabel kompleksitas master (struktur data & algoritma)', fase: 8 },
  { file: 'cheat-sheet-pembuktian-dan-master-theorem.md', title: 'Cheat sheet pembuktian, deret & Master Theorem', fase: 8 },
  { file: 'soal-interview-csharp.md', title: 'Bank soal interview DSA: C# (.NET 10)', fase: 8 },
  { file: 'soal-interview-java.md', title: 'Bank soal interview DSA: Java 25', fase: 8 },
  { file: 'soal-interview-typescript.md', title: 'Bank soal interview DSA: TypeScript (Node.js 24)', fase: 8 },
  { file: 'referensi.md', title: 'Daftar referensi resmi & bacaan lanjutan (CLRS, TAOCP, MIT)', fase: 8 },
];
