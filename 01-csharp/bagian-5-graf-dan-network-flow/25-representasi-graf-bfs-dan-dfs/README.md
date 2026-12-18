# Modul 25 · Representasi graf, BFS, DFS & klasifikasi edge

> **Track:** C# (C# 14 / .NET 10) · **Bagian V:** Algoritma graf & network flow · **Estimasi:** ±3 jam · **Status:** Selesai · **Prasyarat:** Dasar graf berarah/tak-berarah, kompleksitas O(V+E), queue dan stack (lihat M04, M23).

Pilihan representasi graf menentukan konsumsi memori dan cache locality saat traversal. Dalam rekayasa performa tinggi di .NET, format Compressed Sparse Row (CSR) memadatkan seluruh daftar ketetanggaan menjadi dua array kontigu sehingga iterasi tetangga melalui `ReadOnlySpan<int>` berjalan tanpa alokasi heap per simpul.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Membandingkan trade-off memori dan waktu akses antara Adjacency Matrix, Adjacency List, dan Compressed Sparse Row (CSR).
2. Membuktikan invariant Breadth-First Search (BFS) dalam menghitung jarak terpendek pada graf tak-berbobot.
3. Mengklasifikasikan edge DFS (Tree, Back, Forward, Cross) menggunakan pewarnaan White-Gray-Black dan Parenthesis Theorem.

---

## Perbandingan representasi graf

| Representasi | Ruang Memori | Cek Edge $(u, v)$ | Iterasi Tetangga $u$ | Karakteristik di .NET 10 |
|---|---|---|---|---|
| Adjacency Matrix | $\Theta(V^2)$ | $O(1)$ | $\Theta(V)$ | Boros untuk graf sparse |
| `List<int>[]` | $\Theta(V + E)$ | $O(\deg(u))$ | $O(\deg(u))$ | Banyak pointer chase & objek heap |
| Compressed Sparse Row | $\Theta(V + E)$ | $O(\deg(u))$ | $O(\deg(u))$ | Kontigu; `ReadOnlySpan<int>` zero-allocation |

```mermaid
flowchart TD
    G{"Apakah graf sangat padat (E mendekati V^2)?"}
    G -- "Ya" --> MAT["Gunakan Adjacency Matrix atau Bitset"]
    G -- "Tidak" --> DYN{"Apakah topologi graf sering berubah dinamis?"}
    DYN -- "Ya" --> ADJ["Gunakan Adjacency List berbasis List"]
    DYN -- "Tidak" --> CSR["Gunakan Compressed Sparse Row (CSR) + ReadOnlySpan"]
```

---

## Invariant BFS & klasifikasi DFS

1. **BFS Shortest-Path Invariant:** Queue BFS selalu menyimpan simpul dalam urutan jarak menaik dari sumber $s$ dengan selisih jarak maksimal $1$. Karena setiap edge berbobot $1$, simpul $v$ yang pertama kali ditemukan dari $u$ pasti berjarak $\delta(s, u) + 1$.
2. **Klasifikasi Edge DFS $(u, v)$ saat dikunjungi dari simpul `u`:**
   - `v` berwarna **White** (`0`): **Tree edge**.
   - `v` berwarna **Gray** (`1`): **Back edge** (menandakan adanya siklus berarah).
   - `v` berwarna **Black** (`2`) dan `discovery[u] < discovery[v]`: **Forward edge**.
   - `v` berwarna **Black** (`2`) dan `discovery[u] > discovery[v]`: **Cross edge**.

> [!IMPORTANT]
> **Di dunia nyata:** Mesin analitik graf (seperti GraphChi, Ligra, dan router jaringan statis) menyimpan graf berjuta-juta edge dalam CSR agar traversal paralel bebas dari garbage collection pause.

> [!WARNING]
> **Jebakan:** Pada graf tak-berarah, DFS rekursif berisiko mengalami `StackOverflowException` jika kedalaman graf mencapai puluhan ribu (misalnya graf rantai). Untuk graf produksi sangat dalam, ubah DFS menjadi iteratif menggunakan `Stack<T>` eksplisit.

---

## Implementasi & kompleksitas

Implementasi tersedia di [kode/src/GraphTraversalLab/CsrGraph.cs](kode/src/GraphTraversalLab/CsrGraph.cs) dan diuji pada [kode/tests/GraphTraversalLab.Tests/GraphTraversalTests.cs](kode/tests/GraphTraversalLab.Tests/GraphTraversalTests.cs).

```powershell
Set-Location kode
dotnet test -c Release
```

---

## Bukti dan analisis

Dalam CSR, `offset` memiliki V+1 elemen dan `target` memiliki E elemen (2E untuk graf tak-berarah). BFS menandai simpul saat enqueue sehingga tiap simpul masuk antrean paling sekali. FIFO memproses jarak tak-menurun; karena itu jarak pertama yang ditemukan adalah jarak terpendek. Traversal membaca setiap simpul dan edge sekali: Θ(V+E).

Rujukan teknis: [Breadth-first search dan shortest path pada graf tak-berbobot](https://cp-algorithms.com/graph/breadth-first-search.html).

## Latihan

1. Untuk `0→1, 0→2, 1→3, 2→3`, tulis jarak BFS dari 0 dan jelaskan mengapa 3 tidak di-enqueue dua kali.
2. Hitung panjang array CSR graf tak-berarah V=5 dengan edge `(0,1),(1,2),(1,3)`; bandingkan dengan matriks adjacency.

[Solusi lengkap dan pembahasan langkah demi langkah](solusi/README.md).

---

## Ringkasan

- CSR menyimpan offset awal setiap simpul di `_offsets` dan seluruh target edge di `_targets` secara kontigu.
- BFS menjamin panjang lintasan terpendek untuk graf tak-berbobot dalam $\Theta(V + E)$.
- Keberadaan Back edge pada graf berarah ekuivalen dengan keberadaan siklus.

---

← [24 · Meet-in-the-Middle & optimasi Divide-and-Conquer DP](../../bagian-4-paradigma-algoritma/24-meet-in-the-middle-dan-dp-optimization/README.md) · [Bagian V](../README.md) · [Silabus](../../../SILABUS.md) · [26 · Topological sort, SCC (Kosaraju/Tarjan) & articulation points](../26-topological-sort-dan-scc/README.md) →
