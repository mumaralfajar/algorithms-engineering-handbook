# Modul 42 · Optimasi .NET: Span<T>, ArrayPool, SIMD Vector<T> & BenchmarkDotNet

> **Track:** C# (C# 14 / .NET 10) · **Bagian VII:** Teori kompleksitas & optimasi runtime · **Estimasi:** ±4 jam · **Status:** Selesai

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
| `ReadOnlySpan<T>` / `Span<T>` | Alokasi `string.Substring` & `Split` berulang | 0 byte heap allocation |
| `ArrayPool<T>.Shared` | Tekanan GC Gen-2 / Large Object Heap ($\ge 85$ KB) | Penggunaan ulang buffer |
| `System.Numerics.Vector<T>` | Loop skalar 1 elemen per instruksi | 2×–8× throughput (AVX2/AVX-512/NEON) |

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
> **Di dunia nyata:** Server web ber-performa tinggi seperti ASP.NET Core Kestrel dan System.Text.Json bertumpu penuh pada `Span<byte>`, `ArrayPool<byte>`, dan instruksi vektor SIMD `SearchValues<T>` agar dapat memproses jutaan request tanpa GC pause.

> [!WARNING]
> **Jebakan:** `ArrayPool<T>.Shared.Rent(n)` dapat mengembalikan array dengan panjang **lebih besar** dari `n` (dibulatkan ke bucket power-of-two) dan mungkin masih berisi data bekas pakai sebelumnya. Selalu potong dengan `.AsSpan(0, n)` dan pastikan `Return` selalu berada di blok `finally`.

---

## Implementasi & kompleksitas

Implementasi tersedia di [DotNetPerfKernels.cs](kode/src/DotNetPerfLab/DotNetPerfKernels.cs) dan diuji pada [DotNetPerfTests.cs](kode/tests/DotNetPerfLab.Tests/DotNetPerfTests.cs).

```powershell
Set-Location kode
dotnet test -c Release
```

---

## Ringkasan

- `ReadOnlySpan<char>` memungkinkan parsing CSV bebas alokasi yang terverifikasi 0 byte di test unit.
- Selalu jalankan benchmark di build `Release` dengan warm-up JIT agar pengukuran tidak terdistorsi oleh Tier-0 JIT compilation.

---

← [41 · Algoritma paralel (Work-Span) & struktur data lock-free](../41-parallel-dan-lock-free-algorithms/README.md) · [Bagian VII](../README.md) · [Silabus](../../../SILABUS.md)
