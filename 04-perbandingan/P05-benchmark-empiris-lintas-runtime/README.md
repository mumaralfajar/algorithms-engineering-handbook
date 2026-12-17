# P05 · Benchmark empiris kompleksitas & verifikasi rasio pertumbuhan

> **Bagian:** 04 · Perbandingan · **Estimasi:** ±3 jam

Analisis asimtotik memberi batas teoretis, sedangkan **empirical complexity testing** membuktikan bahwa implementasi nyata di .NET, JVM, dan V8 benar-benar mengikuti kelas pertumbuhan tersebut tanpa kebocoran $O(n^2)$ tersembunyi (seperti `Array.shift()` atau string concatenation dalam loop).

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

---

← [P04 · Implementasi custom vs standard library (Heap, BST, Hash Table)](../P04-custom-ds-vs-stdlib/README.md) · [Perbandingan](../README.md) · [Silabus](../../SILABUS.md) · [P06 · Concurrency & paralelisme algoritma lintas runtime](../P06-paralelisme-dan-sinkronisasi/README.md) →
