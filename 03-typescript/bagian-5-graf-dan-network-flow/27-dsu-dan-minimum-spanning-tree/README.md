# Modul 27 · Disjoint Set Union (O(alpha(n))) & Minimum Spanning Tree

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian V:** Algoritma graf & network flow · **Estimasi:** ±4 jam · **Status:** Selesai
> **Prasyarat:** M05 (himpunan/hash) dan M09 (heap).

Disjoint Set Union (DSU) berbasis `Int32Array` mengelola himpunan saling lepas dalam waktu amortisasi $O(\alpha(n))$ dengan alokasi memori minimal di V8. Bersama Teorema Cut Property, DSU menjadi mesin penggerak algoritma Kruskal untuk membangun Minimum Spanning Tree (MST) dalam $O(E \log E)$.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Mengimplementasikan `DisjointSetUnion` dengan `Int32Array` (`parent` dan `rank`) serta Path Compression iteratif.
2. Membuktikan kebenaran Kruskal dan Prim menggunakan Cut Property pada graf berbobot tak-berarah.
3. Membandingkan kapan Kruskal lebih cocok daripada Prim dengan Min-Heap biner.

---

## Teorema Cut Property & perbandingan MST

| Algoritma | Struktur Data Utama | Kompleksitas | Paling Cocok Untuk |
|---|---|---|---|
| Kruskal | Array edge terurut + DSU | $O(E \log E)$ | Graf sparse & daftar edge siap pakai |
| Prim | Adjacency list + Min-Heap biner | $O((V + E) \log V)$ | Graf padat |

```mermaid
flowchart TD
    M{"Apakah graf sparse dengan daftar edge siap urut?"}
    M -- "Ya" --> KR["Kruskal + DSU O(E log E)"]
    M -- "Tidak" --> PR{"Apakah ingin menumbuhkan MST dari satu simpul sumber?"}
    PR -- "Ya" --> PM["Prim + Binary Min-Heap O((V + E) log V)"]
    PR -- "Tidak" --> KR
```

> [!IMPORTANT]
> **Di dunia nyata:** Clustering jarak minimum (Single-Linkage), perancangan jaringan kabel, dan deteksi komponen terhubung dinamis menggunakan DSU dan MST.

> [!WARNING]
> **Jebakan:** Karena JavaScript/TypeScript tidak memiliki built-in `PriorityQueue` standar di runtime, mengurutkan array edge sekali lalu memanggil `DSU.union` pada Kruskal sering kali lebih cepat dan lebih rendah alokasi daripada implementasi Prim berbasis objek heap yang sering melakukan push.

---

## Implementasi & kompleksitas

Implementasi tersedia di [kode/src/mstDsu.ts](kode/src/mstDsu.ts) dan diuji pada [kode/tests/mstDsu.test.ts](kode/tests/mstDsu.test.ts).

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

---

## Ringkasan

- Union by Rank + Path Compression menjaga tinggi pohon DSU tetap datar sehingga biaya per operasi $O(\alpha(n))$.
- Kruskal dan Prim selalu menghasilkan total bobot MST yang identik pada graf terhubung yang sama.

---

## Analisis, bukti, dan latihan

### Bukti dan analisis MST/DSU

**Cut property.** Untuk cut $(S,V\setminus S)$ yang menghormati edge-edge yang telah dipilih, edge minimum yang melintasi cut aman: jika suatu MST belum memuatnya, tambahkan edge itu sehingga terbentuk siklus; siklus tersebut memiliki edge lain yang melintasi cut dengan bobot tidak lebih kecil. Mengganti edge itu tidak menaikkan bobot dan menghasilkan MST yang memuat edge pilihan. Kruskal selalu memilih edge minimum yang menghubungkan dua komponen; DSU menjaga bahwa edge yang membentuk siklus ditolak. Kompleksitas pengurutan $O(E\log E)$ dan operasi DSU amortized $O(\alpha(V))$.

## Latihan
1. Untuk edge berbobot `AB=1, BC=2, AC=3, CD=4, BD=5`, telusuri keputusan Kruskal dan total bobot MST.
2. Jelaskan mengapa edge yang menghubungkan dua komponen DSU aman dipilih, tetapi edge dalam satu komponen harus ditolak.
3. Jika semua bobot sama dan graf terhubung, apakah MST unik? Berikan contoh dan dua MST.

[Solusi langkah demi langkah](solusi/README.md).

## Referensi runtime dan implementasi

**Runtime version-sensitive:** dokumentasi [`Array.prototype.sort`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort) menetapkan stabilitas ECMAScript modern, tetapi bukan biaya implementasi/engine; benchmark track mencatat versi Node/V8 untuk menghindari asumsi lintas versi.

---

← [26 · Topological sort, SCC (Kosaraju/Tarjan) & articulation points](../26-topological-sort-dan-scc/README.md) · [Bagian V](../README.md) · [Silabus](../../../SILABUS.md) · [28 · Single-source shortest paths: Bellman-Ford, Dijkstra & A*](../28-single-source-shortest-paths/README.md) →
