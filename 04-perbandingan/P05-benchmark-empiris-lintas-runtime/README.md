# P05 · Benchmark empiris kompleksitas & verifikasi rasio pertumbuhan

> **Bagian:** 04 · Perbandingan · **Estimasi:** ±3 jam · **Prasyarat:** F03 tentang pertumbuhan asimtotik dan F08 tentang desain benchmark.

Analisis asimtotik memberi batas teoretis, sedangkan **empirical complexity testing** membuktikan bahwa implementasi nyata di .NET, JVM, dan V8 benar-benar mengikuti kelas pertumbuhan tersebut tanpa kebocoran $O(n^2)$ tersembunyi (seperti `Array.shift()` atau string concatenation dalam loop).

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Mengukur operasi yang sama pada input bertumbuh dan menghitung rasio doubling.
2. Merancang warm-up, pengulangan, dan konsumsi hasil yang mengurangi bias runtime.
3. Menafsirkan hasil benchmark sebagai bukti empiris terbatas, bukan bukti formal kompleksitas.

---

## Metode Doubling Ratio

Ukur waktu eksekusi $T(n)$ pada ukuran masukan yang digandakan secara berurutan ($n, 2n, 4n, 8n, \dots$), lalu hitung rasio $r = T(2n) / T(n)$ dan $\log_2 r$:

| Kelas Kompleksitas | Rasio $T(2n)/T(n)$ | $\log_2 r$ | Pola Praktis |
|---|---|---|---|
| $O(1)$ / $O(\log n)$ | $\approx 1.0$ | $\approx 0$ | Hampir datar; mudah tertutup noise scheduler |
| $O(n)$ | $\approx 2.0$ | $\approx 1.0$ | Waktu berlipat dua setiap masukan digandakan |
| $O(n \log n)$ | $\approx 2.0$–$2.3$ | $\approx 1.0$–$1.2$ | Sedikit di atas linear (Merge Sort, Heap Sort) |
| $O(n^2)$ | $\approx 4.0$ | $\approx 2.0$ | Waktu melonjak empat kali lipat setiap $2n$ |

---

## Metodologi microbenchmark di tiga runtime

| Aspek Benchmark | C# 14 (BenchmarkDotNet) | Java 25 (JMH) | TypeScript 7 (Node.js / V8) |
|---|---|---|---|
| **Warm-up JIT** | Otomatis (pilot + warm-up stages) | `@Warmup(iterations = ...)` | Wajib warm-up manual sebelum ukur waktu |
| **Anti Dead-Code Elimination** | Return nilai dari `[Benchmark]` atau `Consumer` | `Blackhole.consume(val)` | Akumulasi `checksum` dan kembalikan di akhir |
| **Isolasi proses** | Out-of-process per job | `@Fork(value = ...)` | Jalankan benchmark terpisah agar IC tidak tercemar |
| **Audit alokasi** | `[MemoryDiagnoser]` | `-prof gc` | `process.memoryUsage()` / `--trace-gc` |

## Analisis dan pembuktian

Untuk kerja linear, $T(n)=an+b$ sehingga
$T(2n)/T(n)=(2an+b)/(an+b)\to2$. Untuk kuadratik,
$T(n)=an^2+bn+c$ memberi rasio menuju $4$. Rasio yang terukur hanya
mendekati batas saat suku konstan, JIT, dan overhead timer kecil dibanding
kerja utama; karena itu perlu beberapa ukuran, distribusi input tercatat,
warm-up, pengulangan, dan hasil mentah.

## Implementasi: prosedur lintas runtime

Operasi pembanding adalah menjumlahkan array berisi $n$ integer dan mengembalikan checksum.

```csharp
[Benchmark] public long Sum() { long s = 0; foreach (var x in data) s += x; return s; }
```

```java
@Benchmark public long sum() { long s = 0; for (int x : data) s += x; return s; }
```

```typescript
function sum(data: Int32Array): number {
  let s = 0;
  for (const x of data) s += x;
  return s;
}
```

Di C# dan Java, jalankan melalui BenchmarkDotNet/JMH agar fork dan warm-up terkelola; di Node.js, panggil fungsi setelah warm-up dan gunakan `performance.now()` dengan banyak pengulangan. Ukur `n, 2n, 4n`, setidaknya 5 pengulangan independen, laporkan median serta seluruh sampel dan doubling ratio; timer tidak mencakup alokasi input.

```mermaid
flowchart TD
    Q1{"Apakah rasio doubling T(2n)/T(n) sesuai ekspektasi Big-O?"} -->|Ya| R1["Implementasi lolos verifikasi pertumbuhan asimtotik"]
    Q1 -->|Tidak| Q2{"Apakah ukuran input n masih terlalu kecil atau belum warm-up?"}
    Q2 -->|Ya| R2["Perbesar n dan tambahkan fase warm-up JIT"]
    Q2 -->|Tidak| R3["Periksa bug kompleksitas tersembunyi (boxing, copy, shift)"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Menggabungkan doubling-ratio test di CI atau suite profiling membantu mendeteksi regresi algoritmik (misalnya hash collision atau rescanning $O(n^2)$) jauh sebelum menyentuh produksi.

> [!WARNING]
> **Jebakan:** Mengukur waktu eksekusi hanya sekali di mode `Debug` atau tanpa warm-up menghasilkan angka yang didominasi oleh kompilasi JIT dan alokasi awal, bukan performa steady-state algoritma.

## Latihan

1. Operasi A memiliki median 2, 4.1, dan 8.3 ms pada $n$, $2n$, dan $4n$. Hitung dua rasio doubling dan nilai apakah bukti itu konsisten dengan linearitas.
2. Buat daftar metadata minimum yang harus dilaporkan agar hasil C#, Java, dan TypeScript dapat dibandingkan secara masuk akal.

Interpretasi angka dan protokol: [solusi P05](solusi/solusi.md).

## Ringkasan

- Pertumbuhan rasio membantu menemukan regresi, tetapi bukan pengganti analisis matematis.
- Input, operasi, warm-up, pengulangan, runtime, dan hasil mentah harus dicatat.
- Bandingkan statistik dan konfigurasi yang setara; jangan menyimpulkan dari satu timing.

---

← [P04 · Implementasi custom vs standard library (Heap, BST, Hash Table)](../P04-custom-ds-vs-stdlib/README.md) · [Perbandingan](../README.md) · [Silabus](../../SILABUS.md) · [P06 · Concurrency & paralelisme algoritma lintas runtime](../P06-paralelisme-dan-sinkronisasi/README.md) →
