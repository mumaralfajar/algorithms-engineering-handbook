# Modul 21 · Greedy algorithms & pengantar teori matroid

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian IV:** Paradigma perancangan algoritma · **Estimasi:** ±4 jam · **Status:** Selesai
> **Prasyarat:** M07 (sorting) dan bukti exchange argument dasar.

Algoritma greedy memilih opsi yang tampak paling menguntungkan secara lokal pada setiap langkah tanpa meninjau ulang keputusan sebelumnya. Karena bersifat miopik, algoritma greedy hanya sah secara matematis bila kita membuktikan bahwa pilihan lokal tersebut selalu merupakan bagian dari setidaknya satu solusi optimal global.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Membuktikan kebenaran algoritma greedy menggunakan Greedy-Choice Property dan Exchange Argument.
2. Mengenali struktur matroid $(S, \mathcal{I})$ (sifat hereditary dan exchange) sebagai jaminan formal bahwa strategi greedy berbobot selalu optimal.
3. Mengimplementasikan Interval Scheduling, Huffman Coding prefix-free, dan Unit-Time Job Scheduling berbasis Disjoint Set Union dalam $O(n \log n)$.

---

## Bukti kebenaran: Exchange Argument & Teori Matroid

Sebuah pasangan $(S, \mathcal{I})$ dengan $S$ himpunan hingga dan $\mathcal{I} \subseteq 2^S$ disebut **matroid** apabila memenuhi:

1. **Hereditary property:** Jika $B \in \mathcal{I}$ dan $A \subseteq B$, maka $A \in \mathcal{I}$.
2. **Exchange property:** Jika $A, B \in \mathcal{I}$ dan $|A| < |B|$, maka terdapat $x \in B \setminus A$ sehingga $A \cup \{x\} \in \mathcal{I}$.

Setiap matroid berbobot menjamin algoritma greedy (urutkan elemen berdasarkan bobot terbaik lalu ambil jika tetap independen) menghasilkan himpunan independen berbobot maksimum.

```mermaid
flowchart TD
    G["Usulkan Aturan Pemilihan Lokal Greedy"] --> EX{"Apakah Exchange Argument berhasil menukar pilihan optimal ke pilihan greedy?"}
    EX -- "Ya" --> OK["Greedy Optimal secara Global"]
    EX -- "Tidak" --> MAT{"Apakah masalah membentuk Matroid berbobot?"}
    MAT -- "Ya" --> OK
    MAT -- "Tidak" --> DP["Gunakan Dynamic Programming atau Branch-and-Bound"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Kompresi data (DEFLATE/gzip menggabungkan LZ77 dengan Huffman Coding), algoritma MST Kruskal dan Prim (berbasis graphic matroid), serta penjadwalan CPU dengan deadline menggunakan prinsip greedy matroid.

> [!WARNING]
> **Jebakan:** Banyak masalah terlihat cocok untuk greedy padahal tidak. Contoh klasik adalah 0/1 Knapsack (mengurutkan rasio nilai per berat gagal saat sisa kapasitas terbuang) dan Coin Change dengan pecahan non-kanonik seperti $\{1, 3, 4\}$ untuk target $6$ (greedy memilih $4 + 1 + 1 = 3$ koin, sedangkan optimalnya $3 + 3 = 2$ koin).

---

## Implementasi & kompleksitas

Implementasi tersedia di [kode/src/greedyMatroid.ts](kode/src/greedyMatroid.ts) dan diuji pada [kode/tests/greedyMatroid.test.ts](kode/tests/greedyMatroid.test.ts).

| Algoritma | Strategi Greedy | Kompleksitas |
|---|---|---|
| `maxNonOverlappingIntervals` | Urutkan berdasarkan waktu selesai terawal | $O(n \log n)$ |
| `buildHuffmanCodes` | Gabungkan dua simpul frekuensi terkecil via Min-Heap | $O(k \log k)$ untuk $k$ simbol |
| `scheduleJobsWithDeadlines` | Urutkan profit menurun, tempatkan di slot kosong $\le d$ via DSU | $O(n \log n)$ |

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

---

## Ringkasan

- Pilihan greedy harus dibuktikan lewat Exchange Argument atau pemetaan ke struktur matroid, bukan sekadar intuisi.
- Untuk Interval Scheduling tak-berbobot, Earliest Finish Time selalu menyisakan ruang waktu maksimal bagi interval berikutnya.
- Untuk Unit-Time Job Scheduling, himpunan job yang dapat dijadwalkan membentuk matroid sehingga DSU dapat mencari slot bebas terdekat secara amortisasi hampir $O(1)$.

---

## Latihan

> Pembahasan lengkap: [solusi latihan](solusi/README.md).

1. Untuk interval `[1,4]`, `[3,5]`, `[0,6]`, `[5,7]`, dan `[8,9]`, jalankan aturan earliest-finish-time dan buktikan dengan exchange argument bahwa pilihan pertama dapat menggantikan interval pertama dalam solusi optimal.
2. Dengan koin `{1, 3, 4}` dan target `6`, bandingkan hasil greedy dengan solusi minimum. Nyatakan mengapa memilih denominasi terbesar yang muat tidak memiliki exchange argument yang mempertahankan solusi minimum untuk sistem koin ini.

← [20 · DP lanjutan: interval, tree, bitmask & digit DP](../20-dynamic-programming-lanjutan/README.md) · [Bagian IV](../README.md) · [Silabus](../../../SILABUS.md) · [22 · Backtracking, pruning & branch-and-bound](../22-backtracking-dan-branch-and-bound/README.md) →
