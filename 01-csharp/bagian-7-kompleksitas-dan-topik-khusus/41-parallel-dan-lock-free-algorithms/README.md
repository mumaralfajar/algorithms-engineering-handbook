# Modul 41 · Algoritma paralel (Work-Span) & struktur data lock-free

> **Track:** C# (C# 14 / .NET 10) · **Bagian VII:** Teori kompleksitas & optimasi runtime · **Estimasi:** ±4 jam · **Status:** Selesai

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
| Treiber Stack (`Interlocked.CompareExchange`) | $O(1)$ uncontended | — | Bebas deadlock; GC mencegah ABA pada node baru |

```mermaid
flowchart TD
    LEN{"Apakah panjang sub-array <= sequentialThreshold?"}
    LEN -- "Ya" --> SEQ["Jalankan Array.Sort sekuensial untuk hindari overhead Task"]
    LEN -- "Tidak" --> PAR["Parallel.Invoke untuk kiri dan kanan, lalu Merge"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Thread-pool work-stealing (.NET TPL), antrean lock-free pada logger asinkron, dan MemTable/channel ber-throughput tinggi menggunakan primitif CAS (`Interlocked`) untuk meminimalkan contention lock.

> [!WARNING]
> **Jebakan:** Pada bahasa dengan manajemen memori manual (C/C++), Treiber Stack rentan terkena **ABA problem** (memori node lama yang di-pop didaur ulang di alamat yang sama sebelum CAS selesai). Di .NET/JVM, selama referensi `currentHead` masih dipegang di stack thread, GC tidak akan pernah mengalokasikan ulang alamat tersebut ke objek baru.

---

## Implementasi & kompleksitas

Implementasi tersedia di [ParallelAndLockFree.cs](kode/src/ParallelLockFreeLab/ParallelAndLockFree.cs) dan diuji pada [ParallelLockFreeTests.cs](kode/tests/ParallelLockFreeLab.Tests/ParallelLockFreeTests.cs).

```powershell
Set-Location kode
dotnet test -c Release
```

---

## Ringkasan

- `Parallel.Invoke` memetakan submasalah divide-and-conquer ke .NET ThreadPool dengan mekanisme work-stealing.
- CAS loop `TreiberStack<T>` menjamin setidaknya satu thread selalu berhasil membuat progres (lock-free).

---

← [40 · Randomized (Las Vegas vs Monte Carlo) & online algorithms](../40-randomized-dan-online-algorithms/README.md) · [Bagian VII](../README.md) · [Silabus](../../../SILABUS.md) · [42 · Optimasi .NET: Span<T>, ArrayPool, SIMD Vector<T> & BenchmarkDotNet](../42-optimasi-span-simd-dan-benchmarkdotnet/README.md) →
