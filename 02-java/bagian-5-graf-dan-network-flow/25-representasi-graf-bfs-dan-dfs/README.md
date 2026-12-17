# Modul 25 · Representasi graf, BFS, DFS & klasifikasi edge

> **Track:** Java (Java 25 / Maven) · **Bagian V:** Algoritma graf & network flow · **Estimasi:** ±3 jam · **Status:** Selesai

Di JVM, menyimpan graf berjuta-juta edge sebagai `List<List<Integer>>` memicu object header 12–16 byte per objek `Integer` dan pointer chasing ke heap yang tersebar. Format Compressed Sparse Row (CSR) memampatkan seluruh ketetanggaan ke dua array primitif `int[]` (`offsets` dan `targets`) sehingga traversal BFS dan DFS menjadi sangat ramah CPU cache.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Membandingkan layout memori JVM antara Adjacency Matrix, `List<List<Integer>>`, dan Compressed Sparse Row (CSR).
2. Membuktikan invariant Breadth-First Search (BFS) dalam menghitung jarak terpendek pada graf tak-berbobot.
3. Mengklasifikasikan edge DFS (Tree, Back, Forward, Cross) menggunakan pewarnaan White-Gray-Black dan Parenthesis Theorem.

---

## Perbandingan representasi graf di JVM

| Representasi | Ruang Memori | Overhead Object JVM | Iterasi Tetangga $u$ |
|---|---|---|---|
| Adjacency Matrix `boolean[][]` | $\Theta(V^2)$ | $V$ objek baris | $\Theta(V)$ |
| `List<List<Integer>>` | $\Theta(V + E)$ | Sangat tinggi (boxing `Integer`) | $O(\deg(u))$ |
| Compressed Sparse Row (`int[]`) | $\Theta(V + E)$ | Nol boxing, 2 array primitif | $O(\deg(u))$ |

```mermaid
flowchart TD
    G{"Apakah graf sangat padat (E mendekati V^2)?"}
    G -- "Ya" --> MAT["Gunakan Adjacency Matrix"]
    G -- "Tidak" --> DYN{"Apakah edge sering ditambah atau dihapus saat runtime?"}
    DYN -- "Ya" --> ADJ["Gunakan Adjacency List berbasis ArrayList"]
    DYN -- "Tidak" --> CSR["Gunakan Compressed Sparse Row (CSR) dengan int[]"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Mesin routing jalan raya seperti GraphHopper dan layanan analitik graf berbasis JVM (Neo4j Graph Data Science) menggunakan CSR atau array primitif kontigu untuk menghindari tekanan Garbage Collector saat melakukan jutaan traversal per detik.

> [!WARNING]
> **Jebakan:** Menggunakan `ArrayList<Integer>` untuk setiap edge menyebabkan autoboxing `int` ke `Integer` (16 byte per elemen di HotSpot 64-bit). Untuk graf statis skala besar, selalu gunakan `int[]` primitif CSR.

---

## Implementasi & kompleksitas

Implementasi tersedia di [CsrGraph.java](kode/src/main/java/com/handbook/dsa/graph/CsrGraph.java) dan diuji pada [CsrGraphTest.java](kode/src/test/java/com/handbook/dsa/graph/CsrGraphTest.java).

```powershell
Set-Location kode
.\mvnw.cmd -B test
```

---

## Ringkasan

- CSR memungkinkan iterasi tetangga melalui rentang indeks `[edgeStart(u), edgeEnd(u))` tanpa alokasi per simpul.
- BFS menjamin panjang lintasan terpendek tak-berbobot dalam $\Theta(V + E)$.
- Back edge pada DFS White-Gray-Black menandakan keberadaan siklus berarah.

---

← [24 · Meet-in-the-Middle & optimasi Divide-and-Conquer DP](../../bagian-4-paradigma-algoritma/24-meet-in-the-middle-dan-dp-optimization/README.md) · [Bagian V](../README.md) · [Silabus](../../../SILABUS.md) · [26 · Topological sort, SCC (Kosaraju/Tarjan) & articulation points](../26-topological-sort-dan-scc/README.md) →
