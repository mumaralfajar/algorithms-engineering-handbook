# Capstone · Mini Full-Text Search Engine

> **Track:** TypeScript 7 (Node.js 24) · Dibangun bertahap dalam 5 milestone (`M1`–`M5`)

Proyek akhir Track TypeScript adalah membangun **Mini Full-Text Search Engine** yang mendukung autocomplete instan, pencarian multi-frasa, pemeringkatan BM25, dan koreksi typo berbasis edit distance.

---

## Peta milestone (`M1`–`M5`)

| Milestone | Dikerjakan setelah | Fase | Komponen & Algoritma yang Dibangun |
|---|---|---|---|
| **M1** | Bagian I | 2 | Tokenizer + Inverted Index (Hash Map + `Uint32Array` postings list) |
| **M2** | Bagian III | 3 | Radix Tree untuk prefix autocomplete & Fenwick Tree untuk skor popularitas dinamis |
| **M3** | Bagian IV | 4 | Fuzzy matching via Levenshtein Edit Distance DP & Min-Heap Top-$K$ hasil pencarian |
| **M4** | Bagian V | 5 | PageRank / Graph ranking keterkaitan dokumen menggunakan Power Iteration |
| **M5** | Bagian VII | 7 | KMP, Aho-Corasick multi-phrase scanner, Suffix Array + LCP, BM25 scoring, & suite benchmark |

---

## Status implementasi

- **Milestone M1 (Selesai):** Implementasi tersedia di [kode/package.json](kode/package.json) mencakup `tokenize` (normalisasi NFKC + lowercase + filter stop-word), `InvertedIndex` berbasis `Uint32Array` postings list terurut ketat beserta irisan/gabungan $O(m + n)$ dan `assertInvariants()`, serta fasad `SearchEngineM1`.
- **Milestone M2 (Selesai):** Menambahkan `RadixAutocomplete` (Compressed Radix Tree berbobot untuk autocomplete prefix instan), `PopularityFenwick` berbasis `Int32Array` untuk skor klik & query rentang $O(\log N)$, serta fasad `SearchEngineM2`.
- **Milestone M3 (Selesai):** Menambahkan `levenshteinDistance` & `fuzzyMatchTerms` (Levenshtein Edit Distance DP space-optimized $O(\min(m, n))$ dengan early cutoff), `TopKMinHeap` ($O(N \log K)$ tanpa sort penuh), serta fasad `SearchEngineM3` untuk pencarian toleran typo dan pemeringkatan Top-$K$.
- **Milestone M4 (Selesai):** Menambahkan `computePageRank` (Power Iteration pada `Float64Array` ganda dengan penanganan dangling nodes untuk kekekalan massa probabilitas $\sum PR = 1.0$) serta fasad `SearchEngineM4` yang menggabungkan relevansi fuzzy, popularitas Fenwick, dan otoritas graf PageRank.
- **Milestone M5 (Selesai):** Menambahkan `kmpSearch`, `AhoCorasickScanner` untuk pemindaian multi-frasa $O(n + z)$, `buildSuffixArrayAndLcp` (Suffix Array + Kasai LCP), `Bm25Index` (Okapi BM25), serta fasad final `SearchEngineM5` dengan suite micro-benchmark.

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

```mermaid
flowchart LR
    Q["Query Pengguna"] --> AC["Radix Tree Autocomplete"]
    Q --> FZ["Levenshtein Fuzzy DP"]
    Q --> IDX["Inverted Index + Aho-Corasick"]
    IDX --> TOPK["BM25 + Min-Heap Top-K"]
```

---

← [Track TypeScript](../README.md) · [Silabus](../../SILABUS.md)
