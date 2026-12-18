# Daftar referensi resmi & bacaan lanjutan (CLRS, TAOCP, MIT)

> Referensi akademis, dokumentasi runtime resmi, dan paper fundamental yang menjadi rujukan handbook ini.

← [Lampiran](README.md) · [Silabus](../SILABUS.md)

---

## 1. Buku teks utama (Algoritma & Teori Kompleksitas)

1. **Cormen, T. H., Leiserson, C. E., Rivest, R. L., & Stein, C.** — "Introduction to Algorithms" (4th ed., MIT Press, 2022). Rujukan utama untuk pembuktian formal, Master Theorem, Red-Black Tree, DP, Graf, dan NP-Completeness.
2. **Kleinberg, J., & Tardos, É.** — "Algorithm Design" (Pearson, 2005). Rujukan desain algoritma greedy (exchange argument), DP, dan network flow.
3. **Erickson, J.** — "Algorithms" (2019, tersedia bebas di jeffe.cs.illinois.edu). Penjelasan tajam untuk rekursi, DP, dan reduksi.
4. **Knuth, D. E.** — "The Art of Computer Programming", Vol. 1–4A (Addison-Wesley). Rujukan klasik analisis algoritmik eksak dan struktur data tingkat lanjut.
5. **Sipser, M.** — "Introduction to the Theory of Computation" (3rd ed., Cengage, 2012). Rujukan formal kelas P, NP, co-NP, dan Teorema Cook-Levin.
6. **Sedgewick, R., & Wayne, K.** — "Algorithms" (4th ed., Addison-Wesley, 2011).

---

## 2. Materi kuliah & arsitektur performa sistem

- **MIT 6.006 / 6.046J / 6.172 (MIT OpenCourseWare):** Introduction to Algorithms, Design and Analysis of Algorithms, dan Performance Engineering of Software Systems (Work-Span, Cache-Oblivious, Lock-Free).
- **Stanford CS166 (Keith Schwarz):** Data Structures (Suffix Array, RMQ, Fenwick, Order-Statistic Trees).
- **.NET Runtime & Memory Management:** Dokumentasi resmi Microsoft `.NET Performance Tips` (`Span<T>`, `Memory<T>`, `ArrayPool<T>`, `BenchmarkDotNet`) dan Konrad Kokosa — "Pro .NET Memory Management".
- **JVM & JMH Performance:** Aleksey Shipilëv — "JVM Anatomy Quarks" & dokumentasi resmi OpenJDK JMH (Java Microbenchmark Harness).
- **V8 & TypeScript Internals:** Blog resmi V8 (`v8.dev/blog`) mengenai Hidden Classes (Maps), Inline Caches, TurboFan JIT, dan TypedArray/WebAssembly.

---

## 3. Paper fundamental yang diimplementasikan

- **Tarjan, R. E. (1972 / 1975):** Depth-First Search, Strongly Connected Components, dan analisis Inverse Ackermann $\alpha(n)$ pada Disjoint Set Union.
- **Dinic, E. A. (1970):** Algorithm for solution of a problem of maximum flow in networks with power estimation.
- **CP-Algorithms contributors:** [Dinic's algorithm](https://cp-algorithms.com/graph/dinic.html). Ringkasan analisis batas untuk graf umum, unit network, dan unit-capacity network.
- **Pugh, W. (1990):** Skip Lists: A Probabilistic Alternative to Balanced Trees.
- **Kasai, T., Lee, G., Arimura, H., Arikawa, S., & Park, K. (2001):** [Linear-Time Longest-Common-Prefix Computation in Suffix Arrays and Its Applications](https://doi.org/10.1007/3-540-48194-X_17). *CPM 2001*. Algoritmanya membangun informasi LCP dalam waktu linear ketika teks dan suffix array sudah tersedia.
- **Aho, A. V., & Corasick, M. J. (1975):** Efficient String Matching: An Aid to Bibliographic Search.
- **Robertson, S. E., & Zaragoza, H. (2009):** The Probabilistic Relevance Framework: BM25 and Beyond.
- **Page, L., Brin, S., Motwani, R., & Winograd, T. (1999):** The PageRank Citation Ranking: Bringing Order to the Web.
- **Treiber, R. K. (1986):** Systems Programming: Coping with Parallelism (Treiber Lock-Free Stack).

---

← [Lampiran](README.md) · [Silabus](../SILABUS.md)
