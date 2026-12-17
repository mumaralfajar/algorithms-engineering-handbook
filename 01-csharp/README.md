# Track C# (C# 14 / .NET 10)

> **Runtime:** Value type `struct`, `Span<T>`, `ArrayPool<T>`, zero-allocation & SIMD · **Capstone:** [Mini Embedded Storage Engine](capstone-storage-engine/README.md)

Track ini membedah struktur data dan algoritma dari sisi matematis gaya CLRS sekaligus menyoroti kekuatan unik .NET 10 CLR: value type `struct` tanpa object header, slicing memori nol-alokasi dengan `Span<T>`, serta `BenchmarkDotNet` untuk memverifikasi rasio pertumbuhan dan alokasi heap.

---

## Struktur materi (42 modul · 7 bagian)

- [Bagian I · Memori & struktur data linear](bagian-1-memori-dan-struktur-linear/README.md) (`M01`–`M06`)
- [Bagian II · Sorting & order statistics](bagian-2-sorting-dan-order-statistics/README.md) (`M07`–`M12`)
- [Bagian III · Pohon seimbang & indexing](bagian-3-pohon-dan-indexing/README.md) (`M13`–`M18`)
- [Bagian IV · Paradigma perancangan algoritma](bagian-4-paradigma-algoritma/README.md) (`M19`–`M24`)
- [Bagian V · Algoritma graf & network flow](bagian-5-graf-dan-network-flow/README.md) (`M25`–`M30`)
- [Bagian VI · String, geometri & struktur probabilistik](bagian-6-string-geometri-dan-probabilistik/README.md) (`M31`–`M36`)
- [Bagian VII · Teori kompleksitas & optimasi runtime](bagian-7-kompleksitas-dan-topik-khusus/README.md) (`M37`–`M42`)
- [Capstone · Mini Embedded Storage Engine](capstone-storage-engine/README.md) (`M1`–`M5`)

---

## Menjalankan satu modul

Setiap modul berisi solution `.slnx` mandiri dengan unit test, invariant test, dan benchmark mikro:

```powershell
Set-Location bagian-1-memori-dan-struktur-linear/02-dynamic-array-dan-amortized-resizing/kode
dotnet test -c Release
```

← [Silabus](../SILABUS.md) · [README](../README.md)
