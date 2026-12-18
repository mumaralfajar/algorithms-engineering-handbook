# Rencana Kurikulum — Algorithms Engineering Handbook

Dokumen ini mendefinisikan desain pedagogis, cakupan topik, metodologi pembuktian, proyek akhir, serta standar verifikasi CI untuk seluruh materi di **algorithms-engineering-handbook**.

---

## 1. Tujuan dan filosofi pembelajaran

Sebagian besar materi struktur data dan algoritma (DSA) di internet terbagi menjadi dua kutub ekstrem: buku teks yang berhenti di pseudocode tanpa menyentuh realitas runtime modern, atau kumpulan trik coding interview tanpa bukti matematis. Handbook ini menjembatani keduanya:

1. **Pembuktian formal gaya CLRS terlebih dahulu:** Setiap algoritma inti dianalisis menggunakan loop invariant (Initialization, Maintenance, Termination), batas asimtotik ketat ($O, \Omega, \Theta$), relasi rekurensi (Master Theorem / pohon rekursi), atau potential function untuk amortized analysis.
2. **Implementasi idiomatis dari nol di 3 bahasa:** Pembaca menulis struktur data tanpa menyembunyikan mekanismenya di balik library siap pakai, lalu membandingkannya dengan koleksi standar bahasa masing-masing.
3. **Verifikasi invariant & kompleksitas empiris:** Setiap modul kode memiliki unit test kebenaran dan property/invariant test (misalnya verifikasi properti Red-Black Tree setelah serangkaian insert/delete acak). Runner benchmark per track mengukur ukuran input bertingkat untuk seluruh 126 lab dan mencatat doubling ratio; hasil disimpan sebagai artifact CI untuk analisis, bukan hard gate timing yang rentan noise.

---

## 2. Struktur kurikulum (Fase 0–8)

### A. `00-fondasi` (8 Modul — Fase 1)
- `F01`: Logika Proposisional, Induksi Matematis & Teknik Pembuktian
- `F02`: Loop Invariant & Pembuktian Kebenaran Algoritma
- `F03`: Notasi Asimtotik ($O, \Omega, \Theta, o, \omega$) & Pertumbuhan Fungsi
- `F04`: Relasi Rekurensi, Pohon Rekursi, Master Theorem & Akra-Bazzi
- `F05`: Probabilitas Diskrit, Variabel Acak & Analisis Algoritma Acak
- `F06`: Amortized Analysis (Aggregate, Accounting & Potential Method)
- `F07`: Model Komputasi RAM, Hierarki Memori & Algoritma Cache-Oblivious
- `F08`: Metodologi Pengujian Invariant & Benchmark Kompleksitas Empiris

### B. 7 Bagian Sejajar × 3 Track (`01-csharp`, `02-java`, `03-typescript`) — 42 Modul per Track
1. **Bagian I — Memori & Struktur Linear (M01–M06, Fase 2):**
   Model Memori Runtime (`M01`), Dynamic Array & Amortized Resizing (`M02`), Linked List & Skip List (`M03`), Stack, Queue, Deque & Monotonic Structures (`M04`), Hash Table: Chaining, Open Addressing & Universal Hashing (`M05`), Cache Locality & Constant Factor (`M06`).
2. **Bagian II — Sorting & Order Statistics (M07–M12, Fase 2):**
   Insertion Sort, Merge Sort & Timsort (`M07`), Quicksort & Randomized Analysis (`M08`), Binary, d-ary & Fibonacci Heap + Heapsort (`M09`), Lower Bound $\Omega(n \log n)$ & Linear-Time Sorting (`M10`), Order Statistics & Median-of-Medians (`M11`), External Sorting & K-Way Merge (`M12`).
3. **Bagian III — Pohon & Indexing (M13–M18, Fase 3):**
   Binary Search Tree & Order-Statistic Augmentation (`M13`), AVL Tree & Rotasi Seimbang (`M14`), Red-Black Tree & Formal Invariants (`M15`), B-Tree & B+Tree untuk Disk/Page I/O (`M16`), Segment Tree (Lazy Propagation) & Fenwick/BIT (`M17`), Trie & Radix/Patricia Tree (`M18`).
4. **Bagian IV — Paradigma Algoritma (M19–M24, Fase 4):**
   Dynamic Programming: Optimal Substructure & Memoization vs Tabulation (`M19`), DP Lanjutan: Interval, Tree, Bitmask & Digit DP (`M20`), Greedy Algorithms & Teori Matroid (`M21`), Backtracking, Pruning & Branch-and-Bound (`M22`), Two Pointers, Sliding Window & Binary Search on Answer (`M23`), Meet-in-the-Middle & Optimasi Divide-and-Conquer DP (`M24`).
5. **Bagian V — Graf & Network Flow (M25–M30, Fase 5):**
   Representasi Graf, BFS/DFS & Klasifikasi Edge (`M25`), Topological Sort & Strongly Connected Components (`M26`), Disjoint Set Union ($O(\alpha(n))$) & Minimum Spanning Tree (`M27`), Single-Source Shortest Paths: Bellman-Ford, Dijkstra & A* (`M28`), All-Pairs Shortest Paths: Floyd-Warshall & Johnson (`M29`), Maximum Flow & Min-Cut: Edmonds-Karp, Dinic & Bipartite Matching (`M30`).
6. **Bagian VI — String, Geometri & Struktur Probabilistik (M31–M36, Fase 6):**
   String Matching: Rabin-Karp, KMP & Z-Algorithm (`M31`), Multi-Pattern & Suffix Structures: Aho-Corasick, Suffix Array & LCP (`M32`), Computational Geometry: Orientation, Line Intersection, Convex Hull & Closest Pair (`M33`), Probabilistic & Sketching DS: Bloom Filter, Count-Min Sketch & HyperLogLog (`M34`), Consistent Hashing & LSM-Tree (`M35`), Persistent & Immutable Data Structures (`M36`).
7. **Bagian VII — Teori Kompleksitas & Topik Khusus (M37–M42, Fase 7):**
   Kelas P, NP & Polynomial-Time Verification (`M37`), NP-Completeness & Reduksi Formal (`M38`), Approximation Algorithms & PTAS (`M39`), Randomized & Online Algorithms (`M40`), Parallel/Concurrent Algorithms & Lock-Free DS (`M41`), Optimasi Runtime Khusus Bahasa (`M42`: `Span<T>`/SIMD di C#, JMH/Memory Layout di Java, V8 JIT/`TypedArray`/Wasm di TypeScript).

### C. 3 Capstone Engine Berbeda (Milestone M1–M5)
- **Track C# (`01-csharp/capstone-storage-engine`):** Mini Embedded Storage Engine (Memtable SkipList, B+Tree Page Index, Bloom Filter, LRU Page Cache, Write-Ahead Log & Compaction).
- **Track Java (`02-java/capstone-routing-engine`):** Mini Network & Routing Engine (Road/Network Graph, Dijkstra/A* Landmark Heuristic, MST Backbone, Dinic Max-Flow Bottleneck, 2-Opt/Christofides TSP Approximation).
- **Track TypeScript (`03-typescript/capstone-search-engine`):** Mini Full-Text Search Engine (Trie Autocomplete, Aho-Corasick Phrase Scanner, Suffix Array, Inverted Index + BM25 Scoring, Min-Heap Top-K, Levenshtein Fuzzy DP).

### D. `04-perbandingan` (8 Modul) & `05-lampiran` (7 Dokumen) — Fase 8
- Membandingkan perilaku memori, layout koleksi standar, cache locality, overhead GC, strategi konkurensi, dan pola wawancara teknis lintas C#, Java, dan TypeScript.

---

## 3. Arsitektur verifikasi & CI

- Setiap modul `M01`–`M42` memiliki 1 project mandiri (`.slnx`, `pom.xml`, `package.json`).
- Di GitHub Actions (`.github/workflows/ci-handbook.yml`), verifikasi kode dijalankan menggunakan **batch job per Bagian** dengan cache lokal dan mekanisme retry Maven untuk mencegah rate-limit HTTP 429 serta menjaga pipeline selalu cepat dan bersih.
- Job benchmark menjalankan runner masing-masing track untuk seluruh 42 lab dan mengunggah hasil mesin-baca sebagai artifact. Nilai waktu/doubling ratio bersifat observasional dan tidak menjadi ambang lulus/gagal karena variabilitas runner.
