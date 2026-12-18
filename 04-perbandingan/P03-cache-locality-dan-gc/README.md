# P03 · Cache locality, array layout & dampak GC terhadap constant factor

> **Bagian:** 04 · Perbandingan · **Estimasi:** ±3 jam · **Prasyarat:** F07 tentang cache line, array, dan model memori eksternal.

CPU modern mengeksekusi instruksi aritmetika dalam $< 1\text{ ns}$, tetapi satu **L3 / RAM cache miss** memakan waktu $40$–$100\text{ ns}$. Karena itu, tata letak data di memori (**cache line 64 byte**) dan tekanan terhadap **Garbage Collector (GC)** sering lebih menentukan performa nyata daripada perbedaan faktor $\log n$.

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Menghitung perkiraan elemen per cache line untuk layout data yang diberikan.
2. Membandingkan Array-of-Structs, Array-of-Objects, dan Structure-of-Arrays untuk pola scan tertentu.
3. Menghubungkan alokasi temporer dengan tekanan GC dan memilih eksperimen untuk menguji dampaknya.

---

## Tata letak memori & pemanfaatan Cache Line

1. **Array-of-Structs / Value Types (C# `struct[]`):** Field `x, y, weight` tersimpan berdampingan dalam satu blok 64 byte. Satu kali fetch cache line memuat beberapa elemen sekaligus.
2. **Array-of-Objects (Java `Node[]`, TS `Point[]`):** Array hanya menyimpan pointer; setiap elemen berada di alamat heap yang tersebar sehingga iterasi memicu cache miss beruntun.
3. **Structure-of-Arrays (SoA):** Memecah field menjadi array primitif paralel (`double[] xs`, `double[] ys` di Java; `Float64Array` di TS). Menghilangkan pointer chasing dan memungkinkan auto-vectorization SIMD di .NET, JIT C2, serta V8 TurboFan.
4. **Compressed Sparse Row (CSR) vs Adjacency List:** Untuk graf dengan $|V| = 10^6$ dan $|E| = 5 \cdot 10^6$, CSR hanya memakai 2–3 array primitif kontigu tanpa $10^6$ objek `List` terpisah.

---

## Perbandingan mekanisme Garbage Collector

| Aspek GC | .NET 10 (CLR GC) | Java 25 (G1 / ZGC) | Node.js 24 / V8 (Orinoco) |
|---|---|---|---|
| **Alokasi cepat** | Bump-pointer di SOH Gen 0 | TLAB (Thread-Local Allocation Buffer) | Bump-pointer di Young Generation (Semi-space) |
| **Objek besar** | LOH ($\ge 85\text{ KB}$) / POH | Humongous regions (G1) | Large Object Space |
| **Strategi pengurangan GC** | `Span<T>`, `stackalloc`, `ArrayPool<T>.Shared` | Array primitif, Escape Analysis, buffer reuse | `TypedArray` pool, parser `charCodeAt` zero-alloc |

## Analisis dan pembuktian

Jika cache line berukuran $L$ byte dan tiap elemen kontigu memakai $s$ byte, satu line memuat $\lfloor L/s\rfloor$ elemen. Scan $n$ elemen memerlukan sekitar $\lceil ns/L\rceil$ line fetch, sedangkan pointer chasing dapat menyentuh hingga $\Theta(n)$ line bila node tersebar. Kedua representasi sama-sama $O(n)$ waktu aritmetika, tetapi jumlah transfer memori berbeda. SoA unggul saat hanya sebagian field dibaca; AoS bisa lebih baik bila setiap operasi selalu memakai seluruh field.

## Implementasi: scan primitif kontigu

```csharp
long sum = 0;
foreach (int value in values) sum += value;
```

```java
long sum = 0;
for (int value : values) sum += value;
```

```typescript
let sum = 0;
for (let i = 0; i < values.length; i++) sum += values[i];
```

Gunakan array primitif (`int[]` atau `Int32Array`) untuk eksperimen scan yang sama; jangan mengukur konstruksi array di dalam loop timer. Bandingkan dengan node objek berantai dengan data dan jumlah operasi identik, lalu catat cache miss/throughput melalui profiler yang tersedia. Hasilnya bergantung CPU, GC, JIT, dan ukuran working set.

```mermaid
flowchart TD
    Q1{"Apakah hot loop mengalokasikan objek sementara?"} -->|Tidak| R1["Tekanan GC minimal"]
    Q1 -->|Ya| Q2{"Dapatkah diganti ke buffer primitif / ArrayPool / stackalloc?"}
    Q2 -->|Ya| R2["Ubah ke SoA / buffer reuse untuk memangkas pause GC"]
    Q2 -->|Tidak| R3["Kurangi ukuran objek dan perpendek masa hidup referensi"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Mesin pencari seperti Lucene (Java), database embedded, dan game engine menghindari alokasi objek per-item pada hot path agar tail latency $p_{99}$ tidak melonjak akibat stop-the-world GC.

> [!WARNING]
> **Jebakan:** Di .NET, mengalokasikan array $\ge 85.000$ byte secara berulang tanpa `ArrayPool<T>` langsung masuk ke **Large Object Heap (LOH)** yang mahal untuk dikompaksi dan cepat memicu GC penuh Gen 2.

## Latihan

1. Dengan cache line 64 byte, hitung transfer minimum untuk scan 1.000.000 integer 4-byte kontigu.
2. Sebuah loop membaca hanya koordinat `x` dari jutaan titik `(x,y,z)`. Bandingkan AoS dan SoA untuk pola tersebut serta sebutkan kompleksitas asimtotik keduanya.

Solusi hitung dan alasan layout: [solusi P03](solusi/solusi.md).

## Ringkasan

- Jumlah cache line yang disentuh menjelaskan perbedaan constant factor meski kompleksitas tetap linear.
- SoA cocok saat loop hanya mengakses subset field; layout yang tepat mengikuti pola akses.
- Kurangi alokasi pada hot path, lalu verifikasi efeknya dengan profiler dan benchmark berulang.

---

← [P02 · Rosetta Stone koleksi standar lintas C#, Java & TypeScript](../P02-rosetta-koleksi-standar/README.md) · [Perbandingan](../README.md) · [Silabus](../../SILABUS.md) · [P04 · Implementasi custom vs standard library (Heap, BST, Hash Table)](../P04-custom-ds-vs-stdlib/README.md) →
