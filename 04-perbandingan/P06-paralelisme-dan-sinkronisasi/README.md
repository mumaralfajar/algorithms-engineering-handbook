# P06 · Concurrency & paralelisme algoritma lintas runtime

> **Bagian:** 04 · Perbandingan · **Estimasi:** ±2 jam · **Prasyarat:** F02 tentang invariant, F03 tentang kompleksitas, serta dasar thread dan task.

Model matematika paralel **Work-Span ($T_1, T_\infty$)** dan **Hukum Brent** ($T_p \le T_1 / p + T_\infty$) berlaku universal, tetapi mekanisme eksekusi dan sinkronisasi bebas-kunci (lock-free) berbeda signifikan di .NET 10, Java 25, dan Node.js 24.

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Menghitung batas speedup teoritis dari work, span, dan jumlah worker.
2. Memilih mekanisme paralel sesuai model memori dan biaya komunikasi tiap runtime.
3. Mengidentifikasi race, false sharing, dan overhead scheduling sebelum mengukur speedup.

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

## Analisis dan pembuktian

Speedup dibatasi oleh $T_p\ge\max(T_1/p,T_\infty)$; paralelisme maksimum
yang tersedia adalah $T_1/T_\infty$. Untuk penjumlahan seimbang atas $n$
elemen, work $T_1=\Theta(n)$ dan span $T_\infty=\Theta(\log n)$, sehingga
Hukum Brent memberi batas $T_p=O(n/p+\log n)$. Pembagian data dan reduksi
parsial menghindari satu counter bersama pada setiap elemen, yang dapat
menjadi bottleneck sinkronisasi.

## Implementasi: reduksi paralel

```csharp
long sum = data.AsParallel().Sum(x => (long)x);
```

```java
long sum = Arrays.stream(data).parallel().asLongStream().sum();
```

```typescript
import { Worker } from "node:worker_threads";

const ranges = Array.from({ length: 4 }, (_, i) => [
  Math.floor(i * data.length / 4),
  Math.floor((i + 1) * data.length / 4),
]);
const shared = new Int32Array(new SharedArrayBuffer(data.length * 4));
shared.set(data);
const partials = await Promise.all(ranges.map(([start, end]) =>
  new Promise<number>((resolve, reject) => {
    const worker = new Worker(new URL("./sum-worker.js", import.meta.url), {
      workerData: { buffer: shared.buffer, start, end },
    });
    worker.once("message", resolve);
    worker.once("error", reject);
  }),
));
const sum = partials.reduce((a, b) => a + b, 0);
```

Isi `sum-worker.js`:

```javascript
const { parentPort, workerData } = require("node:worker_threads");
const values = new Int32Array(workerData.buffer);
let subtotal = 0;
for (let i = workerData.start; i < workerData.end; i++) subtotal += values[i];
parentPort.postMessage(subtotal);
```

Worker JS di atas menggunakan CommonJS; untuk proyek ESM, sesuaikan import
dan format module. `SharedArrayBuffer` memungkinkan pembacaan tanpa salin
per worker. Data sumber harus disalin ke buffer bersama sekali; hasil
subtotal dikirim sebagai pesan kecil. Pastikan total tetap dalam rentang
bilangan aman `number` atau gunakan representasi 64-bit yang sesuai. Ukur
ukuran minimum yang mengatasi biaya startup worker/task.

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

## Latihan

1. Untuk algoritma dengan $T_1=10^9$ operasi dan $T_\infty=10^6$, gunakan Hukum Brent untuk batas atas $T_p$ pada $p=8$ worker.
2. Jelaskan mengapa membagi array TypeScript ke empat worker dengan menyalin seluruh array pada tiap worker dapat menghapus keuntungan paralelisme.

Penyelesaian work-span dan analisis biaya data: [solusi P06](solusi/solusi.md).

## Ringkasan

- Speedup dibatasi baik oleh jumlah worker maupun span yang tidak dapat diparalelkan.
- Gunakan partisi dan reduksi lokal agar sinkronisasi bersama tetap jarang.
- Thread, task, worker, dan shared memory mempunyai biaya berbeda pada tiap runtime.

---

← [P05 · Benchmark empiris kompleksitas & verifikasi rasio pertumbuhan](../P05-benchmark-empiris-lintas-runtime/README.md) · [Perbandingan](../README.md) · [Silabus](../../SILABUS.md) · [P07 · Strategi memilih bahasa & struktur data untuk sistem berkinerja tinggi](../P07-memilih-bahasa-dan-struktur-data/README.md) →
