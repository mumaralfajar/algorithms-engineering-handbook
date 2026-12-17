# P06 · Concurrency & paralelisme algoritma lintas runtime

> **Bagian:** 04 · Perbandingan · **Estimasi:** ±2 jam

Model matematika paralel **Work-Span ($T_1, T_\infty$)** dan **Hukum Brent** ($T_p \le T_1 / p + T_\infty$) berlaku universal, tetapi mekanisme eksekusi dan sinkronisasi bebas-kunci (lock-free) berbeda signifikan di .NET 10, Java 25, dan Node.js 24.

---

## Perbandingan primitif paralel & lock-free

| Fitur Paralelisme | C# 14 (.NET 10) | Java 25 (JVM) | TypeScript 7 (Node.js 24) |
|---|---|---|---|
| **Task parallelism (Work-Stealing)** | `Parallel.Invoke`, TPL (`Task.Run`) | `ForkJoinPool` (`RecursiveAction` / `RecursiveTask`) | `worker_threads` (harus partisi manual) |
| **Shared Memory antar thread** | Seluruh heap terbagi secara default | Seluruh heap terbagi secara default | Terisolasi; wajib `SharedArrayBuffer` eksplisit |
| **Compare-And-Swap (CAS)** | `Interlocked.CompareExchange(ref target, newVal, comparand)` | `AtomicReference.compareAndSet` / `VarHandle` | `Atomics.compareExchange(typedArray, idx, expected, replacement)` |
| **Mitigasi ABA Problem** | GC melindungi referensi objek; index pakai 64-bit tag | GC melindungi objek; `AtomicStampedReference` untuk tag | Wajib packing `(abaTag << 16) \| index` di `Int32Array` |
| **Komunikasi berurutan** | `System.Threading.Channels` (`Channel<T>`) | `BlockingQueue` / `CompletableFuture` | `MessageChannel` / ring buffer `Atomics.wait` |

---

## Pertimbangan desain lintas runtime

- **C# & Java:** Pembagian tugas rekursif (`ParallelMergeSort`) sangat alami karena seluruh thread berbagi ruang alamat yang sama, cukup menambahkan sequential cutoff `threshold` agar overhead scheduling tidak melebihi kerja komputasi.
- **Node.js / TypeScript:** Karena setiap Worker memiliki V8 isolate terpisah, hindari mengirim array besar melalui `postMessage` (menyalin memori). Gunakan `SharedArrayBuffer` + `Int32Array` agar nol-salinan.

```mermaid
flowchart TD
    Q1{"Apakah komputasi memiliki Work T1 besar dan Span T_inf kecil?"} -->|Tidak| R1["Eksekusi sekuensial (overhead paralelisme lebih besar)"]
    Q1 -->|Ya| Q2{"Apakah membutuhkan shared state antar thread?"}
    Q2 -->|Tidak| R2["Gunakan divide-and-conquer fork-join pada slice terpisah"]
    Q2 -->|Ya| R3["Gunakan CAS / Atomics dengan mitigasi ABA"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Mesin routing (`ParallelBatchRouter` di Java), concurrent MemTable (`LockFreeMemTable` di C#), dan audio/compute worker (`SharedAtomicTreiberStack` di TS) menerapkan pola ini secara langsung.

> [!WARNING]
> **Jebakan:** Membuat struktur data lock-free tanpa kesadaran false sharing (dua counter atomik panas yang sering ditulis oleh core berbeda berada di satu cache line 64 byte yang sama) menyebabkan cache-line bouncing sehingga performa paralel justru lebih lambat dari sekuensial.

---

← [P05 · Benchmark empiris kompleksitas & verifikasi rasio pertumbuhan](../P05-benchmark-empiris-lintas-runtime/README.md) · [Perbandingan](../README.md) · [Silabus](../../SILABUS.md) · [P07 · Strategi memilih bahasa & struktur data untuk sistem berkinerja tinggi](../P07-memilih-bahasa-dan-struktur-data/README.md) →
