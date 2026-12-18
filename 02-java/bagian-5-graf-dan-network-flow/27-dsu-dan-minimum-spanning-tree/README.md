# Modul 27 · Disjoint Set Union (O(alpha(n))) & Minimum Spanning Tree

> **Track:** Java (Java 25 / Maven) · **Bagian V:** Algoritma graf & network flow · **Estimasi:** ±4 jam · **Status:** Selesai
> **Prasyarat:** M25 (graf dan edge), sorting M07–M09, serta invariant struktur data.

Disjoint Set Union (DSU) dengan Union by Rank dan Path Compression mendukung operasi penggabungan dan pencarian komponen dalam waktu amortisasi $O(\alpha(n))$. Bersama Teorema Cut Property, DSU memungkinkan algoritma Kruskal membangun Minimum Spanning Tree (MST) dalam $O(E \log E)$.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Mengimplementasikan `DisjointSetUnion` dengan Path Compression iteratif dan memverifikasi `assertInvariants()`.
2. Membuktikan kebenaran Kruskal dan Prim lewat Cut Property pada graf berbobot tak-berarah.
3. Memilih antara Kruskal ($O(E \log E)$) dan Prim dengan `PriorityQueue` ($O((V + E) \log V)$).

---

## Teorema Cut Property & perbandingan MST

| Algoritma | Struktur Data Utama | Kompleksitas | Paling Cocok Untuk |
|---|---|---|---|
| Kruskal | Daftar edge terurut + DSU | $O(E \log E)$ | Graf sparse & daftar edge siap pakai |
| Prim | Adjacency list + `PriorityQueue` | $O((V + E) \log V)$ | Graf padat |

```mermaid
flowchart TD
    M{"Apakah graf berupa daftar edge sparse yang sudah tersedia?"}
    M -- "Ya" --> KR["Kruskal + DSU O(E log E)"]
    M -- "Tidak" --> PR{"Apakah ingin menumbuhkan pohon dari satu simpul sumber?"}
    PR -- "Ya" --> PM["Prim + PriorityQueue O((V + E) log V)"]
    PR -- "Tidak" --> KR
```

> [!IMPORTANT]
> **Di dunia nyata:** Perencanaan jaringan backbone serat optik, clustering hierarkis berbasis jarak minimum, dan manajemen konektivitas komponen pada sistem terdistribusi mengandalkan DSU dan MST.

> [!WARNING]
> **Jebakan:** Menggunakan `PriorityQueue` standar Java untuk Prim membutuhkan object wrapper `PrimEntry` pada setiap push dan lazy deletion saat pop (`if (inMst[top.node()]) continue`). Untuk graf sangat padat, pastikan memakai `IndexedBinaryHeap` berbasis array primitif agar terhindar dari tekanan Garbage Collector.

---

## Implementasi & kompleksitas

Implementasi tersedia di [MstDsuAlgorithms.java](kode/src/main/java/com/handbook/dsa/mst/MstDsuAlgorithms.java) dan diuji pada [MstDsuAlgorithmsTest.java](kode/src/test/java/com/handbook/dsa/mst/MstDsuAlgorithmsTest.java).

```powershell
Set-Location kode
.\mvnw.cmd -B test
```

---

## Ringkasan

- DSU mencapai kompleksitas amortisasi $O(\alpha(n))$ dengan memadukan Union by Rank dan Path Compression.
- Kruskal dan Prim selalu menghasilkan total bobot MST yang identik untuk graf terhubung yang sama.

---

## Bukti dan analisis

**Cut property Kruskal.** Pada setiap langkah, edge minimum yang melintasi cut aman untuk MST. Ambil cut yang memisahkan komponen DSU sebelum penggabungan; edge yang dipilih adalah edge minimum pada cut tersebut. Setiap spanning tree harus melintasi cut. Jika suatu MST tidak memuat edge pilihan, penambahannya membentuk siklus; mengganti edge lain pada siklus yang melintasi cut tidak menambah bobot. Argumen pertukaran mempertahankan MST yang memuat seluruh pilihan Kruskal. Sorting memberi `O(E log E)` dan operasi DSU amortisasi `O(α(V))`.

## Latihan

Gunakan edge `AB=1, BC=2, AC=3, CD=4, BD=5`. Tulis keputusan union/reject Kruskal, bobot MST, dan alasan `AC` ditolak. Kemudian tambahkan self-loop dan edge paralel yang lebih berat: jelaskan dampaknya.

**Praktik:** acak urutan input edge secara deterministik dan pastikan bobot MST tetap; periksa invariant DSU setelah setiap union.

**Rujukan Java:** semantik [`PriorityQueue`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/PriorityQueue.html) didokumentasikan, tetapi kapasitas dan footprint internal bukan jaminan API.

Solusi lengkap: [solusi modul 27](solusi/README.md).

---

← [26 · Topological sort, SCC (Kosaraju/Tarjan) & articulation points](../26-topological-sort-dan-scc/README.md) · [Bagian V](../README.md) · [Silabus](../../../SILABUS.md) · [28 · Single-source shortest paths: Bellman-Ford, Dijkstra & A*](../28-single-source-shortest-paths/README.md) →
