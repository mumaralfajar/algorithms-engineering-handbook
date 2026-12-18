# Track C# (C# 14 / .NET 10)

> **Runtime:** Value type `struct`, `Span<T>`, `ArrayPool<T>`, zero-allocation & SIMD · **Capstone:** [Mini Embedded Storage Engine](capstone-storage-engine/README.md)

Track ini membedah struktur data dan algoritma dari sisi matematis gaya CLRS sekaligus menyoroti kekuatan .NET 10 CLR: value type, slicing memori dengan `Span<T>`, dan pengukuran performa yang harus divalidasi pada runtime/mesin target.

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

## Benchmark seluruh lab (CI / Linux)

Dari root repository, jalankan perintah non-interaktif berikut; direktori hasil wajib diberikan dan sebaiknya berada di luar source tree:

```sh
node 01-csharp/scripts/run-benchmarks.mjs --output-dir artifacts/csharp
```

Runner memanggil operasi algoritma spesifik setiap lab dan menyiapkan input mutabel baru di luar bagian yang diukur (input untuk operasi read-only dipakai ulang). Sebelum kalibrasi, setiap ukuran `n` mendapat 5 batch warm-up awal berisi 32 pemanggilan; lalu tiga pilot memanggil algoritma sesungguhnya, dan median-nya menentukan batch terukur. Batch sampel berisi 32–8192 pemanggilan untuk operasi dengan input mutabel, atau hingga 262144 untuk input read-only yang dapat dipakai ulang; ukuran dikalibrasi dengan target sekitar 15 ms per batch. Hasil divalidasi setelah setiap batch. Default-nya 9 sampel per ukuran. `samplesMs` dan `meanMs` melaporkan milidetik per pemanggilan, bukan waktu total batch. Ukuran default `16,32,64` wajib meningkat dua kali lipat setiap langkah. JSON `artifacts/csharp/benchmark-results.json` mengikuti kontrak `{ "track": "CSharp", "generatedAt": "...", "results": [{ "moduleId": "M01", "operation": "...", "measurements": [{ "n": 16, "samplesMs": [], "meanMs": 0, "doublingRatio": null }] }] }` dan berisi tepat 42 modul. JSON, project runner yang dibuat, dan binary build ditulis di bawah `--output-dir`; SDK masih dapat menyimpan cache intermediate `obj/` standar (di-ignore Git) pada project sumber. Rasio adalah observasi, bukan ambang lulus/gagal; exit code non-zero hanya untuk kegagalan setup/build atau validasi correctness. Opsi tambahan: `--sizes 32,64,128 --warmups 7 --repeats 9`.

← [Silabus](../SILABUS.md) · [README](../README.md)
