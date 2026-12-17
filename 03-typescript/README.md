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

← [Silabus](../SILABUS.md) · [README](../README.md)
