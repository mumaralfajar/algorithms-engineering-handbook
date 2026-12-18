# Modul 41 · Algoritma paralel (Work-Span) & struktur data lock-free

> **Track:** C# (C# 14 / .NET 10) · **Bagian VII:** Teori kompleksitas & optimasi runtime · **Estimasi:** ±4 jam · **Status:** Selesai · **Prasyarat:** M04 (struktur linear), M23 (analisis kompleksitas), serta dasar concurrency C#.

Untuk menganalisis algoritma paralel, kita mengukur **Work** ($T_1$, total operasi bila dijalankan pada 1 core) dan **Span** ($T_\infty$, panjang lintasan kritis DAG ketergantungan). Menurut Hukum Brent, waktu eksekusi pada $p$ prosesor memenuhi $T_p \le T_1 / p + T_\infty$. Di tingkat struktur data, Compare-And-Swap (`Interlocked.CompareExchange`) memungkinkan progres tanpa lock.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Menghitung Work $T_1$, Span $T_\infty$, dan parallelism $T_1 / T_\infty$ pada Parallel Merge Sort.
2. Menerapkan threshold sekuensial (`sequentialThreshold`) agar overhead penjadwalan task tidak menelan keuntungan paralelisme.
3. Mengimplementasikan Treiber Lock-Free Stack menggunakan `Interlocked.CompareExchange` dan memahami mitigasi ABA problem di runtime ber-Garbage Collector.

---

## Work-Span & Lock-Free CAS

| Konsep / Algoritma | Work ($T_1$) | Span ($T_\infty$) | Catatan Praktis .NET |
|---|---|---|---|
| Parallel Merge Sort (sequential merge) | $\Theta(n \log n)$ | $\Theta(n)$ | Bottleneck di merge akhir; threshold $\approx 2048$ elemen |
| Treiber Stack (`Interlocked.CompareExchange`) | $O(1)$ uncontended | — | CAS atomik; lifetime reference dikelola GC, bukan jaminan universal bebas ABA |

```mermaid
flowchart TD
    LEN{"Apakah panjang sub-array <= sequentialThreshold?"}
    LEN -- "Ya" --> SEQ["Jalankan Array.Sort sekuensial untuk hindari overhead Task"]
    LEN -- "Tidak" --> PAR["Parallel.Invoke untuk kiri dan kanan, lalu Merge"]
```

> [!IMPORTANT]
> **Di dunia nyata:** [Task Parallel Library (TPL)](https://learn.microsoft.com/dotnet/standard/parallel-programming/task-parallel-library-tpl) menyediakan abstraksi paralel berbasis task di .NET; struktur lock-free dapat memakai primitif CAS seperti [`Interlocked.CompareExchange`](https://learn.microsoft.com/dotnet/api/system.threading.interlocked.compareexchange?view=net-10.0). Performa dan kebijakan scheduler tetap bergantung pada runtime dan beban kerja.

> [!WARNING]
> **Jebakan:** GC menghindari use-after-free/reuse objek yang masih reachable melalui referensi lokal ([fundamentals pengelolaan objek .NET](https://learn.microsoft.com/dotnet/standard/garbage-collection/fundamentals)), tetapi jangan menyimpulkan bahwa setiap varian Treiber stack otomatis bebas dari semua bentuk ABA (misalnya node object yang sama di-pop lalu didorong kembali). Untuk kebutuhan itu, pertimbangkan version-tagged head atau protokol reclamation yang sesuai. [`Interlocked.CompareExchange`](https://learn.microsoft.com/dotnet/api/system.threading.interlocked.compareexchange?view=net-10.0) memberi operasi atomik compare-and-swap; jaminan atomisitas itu sendiri bukan mekanisme versioning.

---

## Implementasi & kompleksitas

Implementasi tersedia di [ParallelAndLockFree.cs](kode/src/ParallelLockFreeLab/ParallelAndLockFree.cs) dan diuji pada [ParallelLockFreeTests.cs](kode/tests/ParallelLockFreeLab.Tests/ParallelLockFreeTests.cs).

```powershell
Set-Location kode
dotnet test -c Release
```

---

## Bukti dan analisis

Work-span memberi lower bound `Tₚ≥max(T₁/P,T∞)`: work dibagi paling banyak P prosesor dan critical path tak bisa diparalelkan. CAS loop lock-free menjamin progres sistem jika kegagalan CAS berarti thread lain mengubah head, tetapi tidak menjamin bebas starvation per thread. Semantik pengelolaan reference/GC adalah properti runtime; GC bukan pengganti desain mitigasi ABA.

## Latihan

1. Work=120, span=20. Hitung lower bound waktu untuk P=4 dan P=16.
2. Dua thread membaca head A; satu mengubah stack lalu head kembali A. Mengapa CAS thread lain mungkin tertipu, dan apa mitigasinya?

[Solusi lengkap dan pembahasan langkah demi langkah](solusi/README.md).

---

## Ringkasan

- `Parallel.Invoke` memetakan submasalah divide-and-conquer ke .NET ThreadPool dengan mekanisme work-stealing.
- CAS loop `TreiberStack<T>` menjamin setidaknya satu thread selalu berhasil membuat progres (lock-free).

---

← [40 · Randomized (Las Vegas vs Monte Carlo) & online algorithms](../40-randomized-dan-online-algorithms/README.md) · [Bagian VII](../README.md) · [Silabus](../../../SILABUS.md) · [42 · Optimasi .NET: Span<T>, ArrayPool, SIMD Vector<T> & BenchmarkDotNet](../42-optimasi-span-simd-dan-benchmarkdotnet/README.md) →
