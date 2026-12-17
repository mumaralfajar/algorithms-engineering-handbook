# P07 · Strategi memilih bahasa & struktur data untuk sistem berkinerja tinggi

> **Bagian:** 04 · Perbandingan · **Estimasi:** ±2 jam

Tidak ada bahasa atau struktur data yang unggul mutlak untuk semua skenario. Pemilihan arsitektur harus diturunkan dari profil beban kerja: **tail latency ($p_{99}$)**, **anggaran memori**, **pola baca vs tulis**, dan **ekosistem runtime**.

---

## Pembelajaran dari tiga Capstone Engine

| Sistem & Capstone | Track | Struktur Data & Algoritma Inti | Alasan Kesesuaian Runtime |
|---|---|---|---|
| **Mini Embedded Storage Engine** | C# 14 (.NET 10) | B+Tree, LSM-Tree, Bloom Filter, LRU, WAL | `struct`, `Span<byte>`, dan zero-alloc parsing meminimalkan tekanan GC pada I/O storage |
| **Mini Network & Routing Engine** | Java 25 (JVM) | CSR Graph (`int[]`/`long[]`), `IndexedBinaryHeap`, Dinic, 2-Opt TSP, `ForkJoinPool` | JIT C2 sangat matang untuk loop numerik graf padat & work-stealing `ForkJoinPool` |
| **Mini Full-Text Search Engine** | TypeScript 7 (Node.js 24) | Inverted Index (`Uint32Array`), Radix Tree, Aho-Corasick, Suffix Array, BM25 | Ekosistem web/API cepat; `TypedArray` menjaga performa postings & PageRank |

---

## Panduan keputusan arsitektural

```mermaid
flowchart TD
    Q1{"Apakah sistem menuntut kontrol layout memori value-type & zero-alloc ketat?"} -->|Ya| R1["Pertimbangkan C# (.NET 10 Span/struct) atau bahasa native/Wasm"]
    Q1 -->|Tidak| Q2{"Apakah beban kerja berupa batch graf/routing CPU-bound multi-core?"}
    Q2 -->|Ya| R2["Java 25 (JIT C2 + ForkJoinPool + array primitif) sangat optimal"]
    Q2 -->|Tidak| R3["TypeScript 7 + TypedArray memadai untuk search/orchestration API"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Sistem produksi besar sering memadukan dua dunia: misalnya control plane dan API Gateway di TypeScript/Node.js, sementara mesin indeks atau komputasi graf berat berjalan di .NET, JVM, atau modul WebAssembly/Rust.

> [!WARNING]
> **Jebakan:** Memilih bahasa tercepat di atas kertas tidak akan menyelamatkan arsitektur yang memakai struktur data ber-kompleksitas salah (misalnya memakai `List.Contains` $O(n)$ di dalam loop $O(n)$ alih-alih `HashSet` $O(1)$).

---

← [P06 · Concurrency & paralelisme algoritma lintas runtime](../P06-paralelisme-dan-sinkronisasi/README.md) · [Perbandingan](../README.md) · [Silabus](../../SILABUS.md) · [P08 · Peta pola interview & terjemahan cepat antar tiga bahasa](../P08-peta-pola-interview/README.md) →
