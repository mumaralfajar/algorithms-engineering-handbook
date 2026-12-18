# Modul 42 · Optimasi .NET: Span<T>, ArrayPool, SIMD Vector<T> & BenchmarkDotNet

> **Track:** C# (C# 14 / .NET 10) · **Bagian VII:** Teori kompleksitas & optimasi runtime · **Estimasi:** ±4 jam · **Status:** Selesai · **Prasyarat:** M01/M06 (layout memori/cache), Span, alokasi .NET, dan dasar pengukuran Release.

Kompleksitas asimtotik $O(n)$ belum cukup untuk menjelaskan selisih kecepatan 10×–50× di produksi. Dengan memotong alokasi heap menggunakan `Span<T>`, menyewa buffer dari `ArrayPool<T>`, dan mengeksekusi operasi vektor paralel lewat `System.Numerics.Vector<T>` (SIMD), kita menekan GC pressure sekaligus memaksimalkan lebar register CPU.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Menulis parser zero-allocation di atas `ReadOnlySpan<char>` dan memverifikasi 0 byte alokasi via `GC.GetAllocatedBytesForCurrentThread()`.
2. Mengakselerasi kernel numerik dengan `Vector<double>` portabel beserta tail loop untuk sisa elemen.
3. Meminjam dan mengembalikan buffer besar secara aman melalui `ArrayPool<T>.Shared` serta merancang micro-benchmark dengan `BenchmarkDotNet`.

---

## Teknik optimasi runtime .NET 10

| Teknik | Masalah yang Diatasi | Dampak Utama |
|---|---|---|
| `ReadOnlySpan<T>` / `Span<T>` | Alokasi `string.Substring` & `Split` berulang | Dapat menghindari alokasi untuk slicing; ukur alokasi keseluruhan operasi |
| `ArrayPool<T>.Shared` | Alokasi buffer sementara berulang | Potensi penggunaan ulang buffer; rent selalu perlu dikembalikan |
| `System.Numerics.Vector<T>` | Loop skalar 1 elemen per instruksi | Dapat memproses beberapa lane; speedup tergantung hardware, runtime dan ukuran input |

`Vector<T>.Count` dan `Vector<T>.IsHardwareAccelerated` bergantung pada runtime/ISA aktif; angka speedup bukan kontrak performa. Lihat dokumentasi [.NET 10 `Vector<T>.IsHardwareAccelerated`](https://learn.microsoft.com/dotnet/api/system.numerics.vector-1.ishardwareaccelerated?view=net-10.0), [`ArrayPool<T>.Shared`](https://learn.microsoft.com/dotnet/api/system.buffers.arraypool-1.shared?view=net-10.0), dan [`Span<T>`](https://learn.microsoft.com/dotnet/api/system.span-1?view=net-10.0). Batas Large Object Heap sekitar 85,000 byte adalah perilaku runtime yang didokumentasikan, bukan ukuran buffer pool ([Large Object Heap](https://learn.microsoft.com/dotnet/standard/garbage-collection/large-object-heap)).

```mermaid
flowchart TD
    HOT{"Apakah profiling menunjukkan bottleneck di alokasi GC atau komputasi numerik?"}
    HOT -- "Ya, alokasi tinggi" --> SP["Gunakan ReadOnlySpan dan ArrayPool.Shared"]
    HOT -- "Tidak" --> SIMD{"Apakah operasi berupa loop aritmetika paralel pada array primitif?"}
    SIMD -- "Ya" --> VEC["Gunakan Vector<T> SIMD + tail loop"]
    SIMD -- "Tidak" --> ALG["Perbaiki kompleksitas asimtotik atau cache locality lebih dulu"]
```

### Contoh konfigurasi `BenchmarkDotNet`

```csharp
[MemoryDiagnoser]
public class DotProductBenchmarks
{
    private double[] _a = [];
    private double[] _b = [];

    [GlobalSetup]
    public void Setup() { _a = new double[4096]; _b = new double[4096]; }

    [Benchmark(Baseline = true)]
    public double Scalar() => DotNetPerfKernels.DotProductScalar(_a, _b);

    [Benchmark]
    public double Simd() => DotNetPerfKernels.DotProductSimd(_a, _b);
}
```

> [!IMPORTANT]
> **Di dunia nyata:** API performa .NET seperti parsing [`System.Text.Json`](https://learn.microsoft.com/dotnet/standard/serialization/system-text-json/overview) dan pipeline server [ASP.NET Core](https://learn.microsoft.com/aspnet/core/fundamentals/best-practices?view=aspnetcore-10.0) menggunakan abstraksi buffer/span dalam jalur pemrosesan. Detail implementasi, pemakaian pool, dan hasil throughput bergantung pada versi serta skenario; jangan mengasumsikan semua jalur memproses tanpa alokasi atau GC pause.

> [!WARNING]
> **Jebakan:** `ArrayPool<T>.Shared.Rent(n)` dapat mengembalikan array dengan panjang **setidaknya** `n` dan mungkin masih berisi data bekas pakai sebelumnya. Selalu batasi akses dengan `.AsSpan(0, n)` dan pastikan `Return` selalu berada di blok `finally`; bentuk bucket internal bukan kontrak publik.

---

## Implementasi & kompleksitas

Implementasi tersedia di [DotNetPerfKernels.cs](kode/src/DotNetPerfLab/DotNetPerfKernels.cs) dan diuji pada [DotNetPerfTests.cs](kode/tests/DotNetPerfLab.Tests/DotNetPerfTests.cs).

```powershell
Set-Location kode
dotnet test -c Release
```

---

## Bukti dan analisis

Dot product scalar dan SIMD sama-sama melakukan kerja Θ(N); SIMD memproses beberapa lane per instruksi, tetapi tail, dispatch, bandwidth dan ukuran vector menentukan hasil. Benchmark valid harus memverifikasi checksum sama, melakukan warm-up, dan membandingkan beberapa sampel untuk N dan 2N. Rasio waktu adalah pengamatan, bukan jaminan lintas perangkat.

Untuk konfigurasi benchmark dan diagnosis alokasi, rujuk [dokumentasi BenchmarkDotNet](https://benchmarkdotnet.org/articles/overview.html). Versi SDK/runtime, arsitektur CPU, tiered compilation, dan kondisi mesin perlu dicatat bersama hasil.

## Latihan

1. Rancang perbandingan scalar/SIMD pada N dan 2N: invariants apa yang dicek sebelum membandingkan waktu?
2. Kapan `ArrayPool<T>.Shared` berguna dan apa kewajiban pemakainya?

[Solusi lengkap dan pembahasan langkah demi langkah](solusi/README.md).

---

## Ringkasan

- `ReadOnlySpan<char>` memungkinkan parsing CSV bebas alokasi yang terverifikasi 0 byte di test unit.
- Selalu jalankan benchmark di build `Release` dengan warm-up JIT agar pengukuran tidak terdistorsi oleh Tier-0 JIT compilation.

---

← [41 · Algoritma paralel (Work-Span) & struktur data lock-free](../41-parallel-dan-lock-free-algorithms/README.md) · [Bagian VII](../README.md) · [Silabus](../../../SILABUS.md)
