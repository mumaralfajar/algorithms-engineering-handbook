# Track TypeScript (TypeScript 7 / Node.js 24)

> **Runtime:** V8 hidden class, `TypedArray`, custom Heap/BST & Worker Threads · **Capstone:** [Mini Full-Text Search Engine](capstone-search-engine/README.md)

Track ini membekali developer TypeScript dengan kedalaman algoritmik gaya CLRS sekaligus pemahaman internal engine V8: mengapa `Array.prototype.shift()` berbiaya $O(n)$, kapan `TypedArray` memangkas alokasi drastis, serta bagaimana membangun struktur data yang tidak tersedia di standard library JavaScript seperti Priority Queue, Red-Black Tree, dan Disjoint Set Union.

---

## Struktur materi (42 modul · 7 bagian)

- [Bagian I · Memori & struktur data linear](bagian-1-memori-dan-struktur-linear/README.md) (`M01`–`M06`)
- [Bagian II · Sorting & order statistics](bagian-2-sorting-dan-order-statistics/README.md) (`M07`–`M12`)
- [Bagian III · Pohon seimbang & indexing](bagian-3-pohon-dan-indexing/README.md) (`M13`–`M18`)
- [Bagian IV · Paradigma perancangan algoritma](bagian-4-paradigma-algoritma/README.md) (`M19`–`M24`)
- [Bagian V · Algoritma graf & network flow](bagian-5-graf-dan-network-flow/README.md) (`M25`–`M30`)
- [Bagian VI · String, geometri & struktur probabilistik](bagian-6-string-geometri-dan-probabilistik/README.md) (`M31`–`M36`)
- [Bagian VII · Teori kompleksitas & optimasi runtime](bagian-7-kompleksitas-dan-topik-khusus/README.md) (`M37`–`M42`)
- [Capstone · Mini Full-Text Search Engine](capstone-search-engine/README.md) (`M1`–`M5`)

---

## Menjalankan satu modul

Setiap modul berisi `package.json` mandiri dengan Vitest dan TypeScript strict typecheck:

```powershell
Set-Location bagian-1-memori-dan-struktur-linear/02-dynamic-array-dan-amortized-resizing/kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

## Benchmark semua 42 lab

Dari root repository, Node.js 24 dapat menjalankan harness bersama tanpa instalasi dependensi tambahan:

```sh
node 03-typescript/scripts/run-benchmarks.mjs --output-dir artifacts/typescript
```

`--output-dir` wajib dan harus berada di luar `03-typescript`; pada contoh CI, hasil machine-readable ditulis ke `artifacts/typescript/benchmark-results.json`. JSON mengikuti kontrak `{ track: "TypeScript", generatedAt, results }`; `results` berisi tepat 42 entri M01–M42, masing-masing dengan `moduleId`, `operation`, serta sedikitnya tiga ukuran `n` yang berlipat dua. Setiap pengukuran menyimpan `samplesMs` (waktu per pemanggilan), `meanMs`, dan `doublingRatio` (null untuk ukuran pertama atau bila mean sebelumnya nol). Pengukuran memanggil algoritma modul secara langsung dengan input deterministik—bukan waktu eksekusi test suite; pembuatan input/struktur yang berada di dalam operasi ikut terukur, sementara fixture read-only M01/M06 disiapkan di luar timer dan operasi mutatif memperoleh input/struktur baru per pemanggilan. Pemeriksaan hasil dilakukan di luar timer. Default-nya sepuluh warm-up dan tujuh sampel (minimum lima); setiap sampel membatch jumlah pemanggilan yang dikalibrasi untuk mendekati 50 ms. Pemeriksaan kebenaran/kesalahan setup menggagalkan command; tidak ada ambang timing.

← [Silabus](../SILABUS.md) · [README](../README.md)
