# P07 · Strategi memilih bahasa & struktur data untuk sistem berkinerja tinggi

> **Bagian:** 04 · Perbandingan · **Estimasi:** ±2 jam · **Prasyarat:** P01–P06 atau pengalaman dasar menggunakan koleksi dan benchmark.

Tidak ada bahasa atau struktur data yang unggul mutlak untuk semua skenario. Pemilihan arsitektur harus diturunkan dari profil beban kerja: **tail latency ($p_{99}$)**, **anggaran memori**, **pola baca vs tulis**, dan **ekosistem runtime**.

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Mengubah kebutuhan sistem menjadi metrik terukur seperti throughput, $p_{99}$, dan batas memori.
2. Memilih bahasa dan struktur data dari trade-off konkret, bukan peringkat performa umum.
3. Membandingkan implementasi operasi yang sama pada tiga runtime sebelum mengambil keputusan.

---

## Pembelajaran dari tiga Capstone Engine

| Sistem & Capstone | Track | Struktur Data & Algoritma Inti | Alasan Kesesuaian Runtime |
|---|---|---|---|
| **Mini Embedded Storage Engine** | C# 14 (.NET 10) | B+Tree, LSM-Tree, Bloom Filter, LRU, WAL | `struct`, `Span<byte>`, dan zero-alloc parsing meminimalkan tekanan GC pada I/O storage |
| **Mini Network & Routing Engine** | Java 25 (JVM) | CSR Graph (`int[]`/`long[]`), `IndexedBinaryHeap`, Dinic, 2-Opt TSP, `ForkJoinPool` | JIT C2 sangat matang untuk loop numerik graf padat & work-stealing `ForkJoinPool` |
| **Mini Full-Text Search Engine** | TypeScript 7 (Node.js 24) | Inverted Index (`Uint32Array`), Radix Tree, Aho-Corasick, Suffix Array, BM25 | Ekosistem web/API cepat; `TypedArray` menjaga performa postings & PageRank |

---

## Panduan keputusan arsitektural

## Analisis dan pembuktian

Misalkan tersedia $n$ elemen dan dilakukan $q$ pemeriksaan keanggotaan. Pencarian linear memerlukan worst-case $\Theta(qn)$; membangun hash set memerlukan ekspektasi $\Theta(n)$ dan total pemeriksaan ekspektasi $\Theta(q)$, sehingga biaya keseluruhan $\Theta(n+q)$ dengan ruang $\Theta(n)$. Jika hanya satu query atau memori sangat ketat, set tidak otomatis lebih baik; titik impas juga dipengaruhi constant factor runtime.

## Implementasi: membership query yang setara

```csharp
var seen = new HashSet<int>(values);
bool found = seen.Contains(target);
```

```java
Set<Integer> seen = new HashSet<>(values);
boolean found = seen.contains(target);
```

```typescript
const seen = new Set(values);
const found = seen.has(target);
```

Kode setara secara semantik untuk data integer; ketiganya membutuhkan ruang $\Theta(n)$ dan lookup hash rata-rata $O(1)$, dengan kemungkinan worst-case bergantung implementasi dan hash. Jika hanya satu lookup, bandingkan terhadap scan langsung dan ukur konstruksi koleksi terpisah dari query.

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

## Latihan

1. Sistem memuat 10 juta ID sekali, menjalankan 50 juta query membership, dan memiliki batas memori ketat. Tentukan kandidat struktur per bahasa dan data yang masih perlu diukur.
2. Sebutkan tiga metrik dan dua risiko yang harus diuji sebelum memilih satu runtime untuk layanan p99-sensitive.

Analisis titik impas dan pilihan desain: [solusi P07](solusi/solusi.md).

## Ringkasan

- Profil beban menentukan kompromi memori, latency, throughput, dan kompleksitas implementasi.
- Struktur yang tepat dapat lebih berpengaruh daripada pilihan bahasa.
- Uji operasi dan distribusi nyata pada runtime target sebelum menetapkan keputusan.

---

← [P06 · Concurrency & paralelisme algoritma lintas runtime](../P06-paralelisme-dan-sinkronisasi/README.md) · [Perbandingan](../README.md) · [Silabus](../../SILABUS.md) · [P08 · Peta pola interview & terjemahan cepat antar tiga bahasa](../P08-peta-pola-interview/README.md) →
