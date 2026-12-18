# Modul 19 · Dynamic Programming: optimal substructure & memoization vs tabulation

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian IV:** Paradigma perancangan algoritma · **Estimasi:** ±4 jam · **Status:** Selesai
> **Prasyarat:** M07 (rekurensi dasar) dan relasi matematika.

Dynamic Programming (DP) memecahkan masalah optimasi atau pencacahan dengan memecahnya menjadi submasalah yang saling tumpang tindih (overlapping subproblems tidak lagi dihitung berulang kali) dan menyimpannya dalam struktur tabel atau memo. Kunci utamanya adalah merumuskan state sedemikian rupa sehingga graf ketergantungan antar-state membentuk Directed Acyclic Graph (DAG).

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Membuktikan dua syarat formal DP: optimal substructure dan overlapping subproblems.
2. Membandingkan top-down memoization dan bottom-up tabulation dari sudut pandang call stack, cache locality di V8, dan pruning state yang tidak terjangkau.
3. Mengimplementasikan Longest Common Subsequence (LCS), 0/1 Knapsack beserta rekonstruksi solusi, dan Edit Distance dengan space optimization $O(\min(m, n))$.

---

## Syarat formal Dynamic Programming

Sebuah masalah dapat diselesaikan dengan DP apabila memenuhi dua properti berikut:

1. **Optimal Substructure:** Solusi optimal masalah berukuran $n$ dapat dikonstruksi secara langsung dari solusi optimal submasalah yang lebih kecil. Jika kita memotong sebuah solusi optimal, potongan tersebut harus tetap optimal untuk submasalahnya (argumen cut-and-paste).
2. **Overlapping Subproblems:** Rekursi naif mengunjungi submasalah yang sama berulang kali secara eksponensial. Dengan menyimpan hasil setiap state unik sekali saja, kompleksitas turun dari eksponensial menjadi polinomial terhadap jumlah state.

```mermaid
flowchart TD
    S["Rumuskan State dan Relasi Rekurensi"] --> DAG{"Apakah graf state membentuk DAG tanpa siklus?"}
    DAG -- "Tidak" --> FIX["Ubah definisi state atau gunakan Shortest Path umum"]
    DAG -- "Ya" --> REACH{"Apakah mayoritas state jarang terjangkau?"}
    REACH -- "Ya" --> TD["Top-Down Memoization untuk menghindari state mati"]
    REACH -- "Tidak" --> BU["Bottom-Up Tabulation pada TypedArray datar"]
    BU --> OPT{"Apakah baris i hanya bergantung pada baris i-1?"}
    OPT -- "Ya" --> ROLL["Terapkan Rolling Array O(min(m, n))"]
    OPT -- "Tidak" --> FULL["Simpan tabel penuh untuk rekonstruksi solusi"]
```

---

## Top-Down Memoization vs Bottom-Up Tabulation di V8

| Aspek | Top-Down Memoization | Bottom-Up Tabulation |
|---|---|---|
| Arah evaluasi | Rekursif dari state tujuan ke base case | Iteratif sesuai topological order DAG |
| Risiko stack overflow | Ada bila kedalaman rekursi $\ge 10^4$ | Tidak ada (iterasi murni) |
| State yang dievaluasi | Hanya state yang benar-benar terjangkau | Seluruh domain tabel |
| Cache locality di TypeScript | Baik jika memakai `Int32Array` datar | Sangat baik dengan loop berurutan pada `TypedArray` |

> [!IMPORTANT]
> **Di dunia nyata:** Mesin diff kode (Git `diff`), koreksi ejaan (spell checker), dan penyelarasan sekuens bioinformatika semuanya bertumpu pada variasi LCS dan Edit Distance dengan optimasi memori baris bergulir agar mampu memproses string panjang dalam milidetik.

> [!WARNING]
> **Jebakan:** Menggunakan array 2D bersarang `number[][]` di JavaScript/TypeScript mengalokasikan $m + 1$ objek array terpisah di heap V8 dan berpotensi memicu holey elements jika diisi tidak berurutan. Untuk tabel DP berukuran besar, alokasikan satu `Int32Array` atau `Float64Array` datar berukuran $(m + 1) \times (n + 1)$ dengan indeks `i * cols + j`.

---

## Implementasi & kompleksitas

Implementasi lengkap tersedia di [kode/src/dpBasics.ts](kode/src/dpBasics.ts) dan diuji pada [kode/tests/dpBasics.test.ts](kode/tests/dpBasics.test.ts).

| Algoritma | Waktu | Ruang | Rekonstruksi Solusi |
|---|---|---|---|
| `lcsWithReconstruction` | $\Theta(mn)$ | $\Theta(mn)$ | Menelusuri balik tabel $(m, n) \to (0, 0)$ |
| `knapsack01WithItems` | $\Theta(nW)$ | $\Theta(nW)$ | Membandingkan `dp[i][c] > dp[i-1][c]` |
| `knapsack01Memoized` | $O(nW)$ | $\Theta(nW)$ | Tidak dilakukan (nilai optimal saja) |
| `editDistance` | $\Theta(mn)$ | $\Theta(\min(m, n))$ | Dua baris `Int32Array` bergantian |

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

---

## Ringkasan

- Pastikan relasi transisi DP membentuk DAG; siklus pada dependensi state menandakan definisi state belum tepat.
- Gunakan tabel penuh bila Anda perlu merekonstruksi keputusan (item terpilih atau karakter subsekuens), dan gunakan rolling array bila hanya nilai skalar akhir yang dibutuhkan.
- Selalu verifikasi implementasi DP terhadap oracle brute-force $O(2^n)$ pada ukuran input kecil untuk menangkap kesalahan off-by-one dan base case.

---

## Latihan

> Pembahasan lengkap: [solusi latihan](solusi/README.md).

1. Isi tabel LCS untuk `A = "ABC"` dan `B = "AC"`, tulis satu subsekuens terpanjang, lalu jelaskan mengapa panjangnya 2.
2. Untuk 0/1 Knapsack dengan bobot `[2, 3, 4]`, nilai `[4, 5, 7]`, dan kapasitas `5`, hitung nilai optimal dan item yang dipilih. Jelaskan mengapa loop kapasitas pada implementasi satu dimensi harus menurun.

← [18 · Trie, compressed radix tree & Patricia trie](../../bagian-3-pohon-dan-indexing/18-trie-dan-radix-tree/README.md) · [Bagian IV](../README.md) · [Silabus](../../../SILABUS.md) · [20 · DP lanjutan: interval, tree, bitmask & digit DP](../20-dynamic-programming-lanjutan/README.md) →
