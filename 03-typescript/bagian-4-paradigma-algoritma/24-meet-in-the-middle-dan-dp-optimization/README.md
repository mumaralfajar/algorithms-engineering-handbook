# Modul 24 · Meet-in-the-Middle & optimasi Divide-and-Conquer DP

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian IV:** Paradigma perancangan algoritma · **Estimasi:** ±3 jam · **Status:** Selesai
> **Prasyarat:** M19 (DP) dan M11 (subproblem / order statistics).

Ketika ukuran input berada tepat di ambang batas algoritma standar—misalnya $n = 40$ terlalu besar untuk brute-force $O(2^n)$ atau $n = 10^5$ terlalu besar untuk transisi DP $O(n^2)$—kita memotong eksponen dengan Meet-in-the-Middle atau memanfaatkan struktur geometris dan monotonisitas titik belah optimal untuk menurunkan DP kuadratik menjadi $O(n)$ atau $O(n \log n)$.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Memangkas kompleksitas subset eksponensial dari $O(2^n)$ menjadi $O(n \cdot 2^{n/2})$ menggunakan Meet-in-the-Middle.
2. Mengimplementasikan Convex Hull Trick (CHT) dengan `bigint` eksak di TypeScript agar bebas dari galat pembulatan IEEE 754 `number`.
3. Menerapkan Divide-and-Conquer DP optimization ketika fungsi biaya memenuhi Quadrangle Inequality.

---

## Tiga teknik optimasi

### 1. Meet-in-the-Middle

Pecah himpunan beranggotakan $n$ elemen menjadi dua paruh masing-masing berukuran $\lfloor n/2 \rfloor$ dan $\lceil n/2 \rceil$. Enumerasi seluruh subset sum tiap paruh ($2^{n/2}$ elemen), urutkan paruh kanan, lalu pasangkan setiap nilai paruh kiri dengan binary search pada paruh kanan. Untuk $n = 40$, operasi turun dari $10^{12}$ menjadi sekitar $10^6$.

### 2. Convex Hull Trick (CHT)

Untuk transisi berbentuk $dp[i] = \min_{j < i} (m_j \cdot x_i + b_j)$, setiap kandidat $j$ adalah fungsi linear $y = m_j x + b_j$. Garis tengah $l_2$ tidak akan pernah menjadi minimum di antara $l_1$ dan $l_3$ ($m_1 > m_2 > m_3$) bila titik potong $(l_1, l_3)$ berada di sebelah kiri atau tepat pada $(l_1, l_2)$:

$$(b_3 - b_1)(m_1 - m_2) \le (b_2 - b_1)(m_1 - m_3)$$

### 3. Divide-and-Conquer DP Optimization

Jika fungsi biaya $C(l, r)$ memenuhi Quadrangle Inequality, maka indeks titik belah optimal bersifat monoton: $\text{opt}(p, j) \le \text{opt}(p, j + 1)$. Dengan menghitung titik tengah `mid` terlebih dahulu, ruang pencarian untuk paruh kiri menyempit ke `[optL, bestSplit]` dan paruh kanan ke `[bestSplit, optR]`, menghasilkan kompleksitas $\Theta(k n \log n)$.

```mermaid
flowchart TD
    P{"Apakah masalah berupa optimasi subset untuk n sekitar 30 sampai 44?"}
    P -- "Ya" --> MITM["Meet-in-the-Middle O(n 2^(n/2))"]
    P -- "Tidak" --> LIN{"Apakah transisi DP berbentuk min(m_j x_i + b_j)?"}
    LIN -- "Ya" --> CHT["Convex Hull Trick dengan BigInt eksak"]
    LIN -- "Tidak" --> QI{"Apakah titik belah optimal monoton opt(j) <= opt(j+1)?"}
    QI -- "Ya" --> DNC["Divide-and-Conquer DP O(k n log n)"]
    QI -- "Tidak" --> BASE["Evaluasi DP standar atau optimasi lain"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Meet-in-the-Middle dipakai dalam kriptanalisis (serangan meet-in-the-middle pada Double-DES) dan rekonstruksi knapsack, sedangkan CHT dan Divide-and-Conquer DP banyak muncul di optimasi clustering 1D, pemotongan batch produksi, dan routing biaya linear.

> [!WARNING]
> **Jebakan:** Di JavaScript/TypeScript, tipe `number` adalah floating-point 64-bit dengan presisi mantissa hanya 53-bit ($9 \times 10^{15}$). Perkalian silang $(b_3 - b_1)(m_1 - m_2)$ pada CHT mudah melampaui $2^{53}$ sehingga perbandingan tanda menjadi salah diam-diam. Selalu gunakan `bigint` pada predikat determinan CHT.

---

## Implementasi & kompleksitas

Implementasi tersedia di [kode/src/dpOptimization.ts](kode/src/dpOptimization.ts) dan diuji pada [kode/tests/dpOptimization.test.ts](kode/tests/dpOptimization.test.ts).

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

---

## Ringkasan

- Meet-in-the-Middle menukar sedikit memori ekstra ($O(2^{n/2})$) demi memangkas eksponen waktu hingga setengahnya.
- Predikat penghapusan garis CHT wajib menggunakan aritmetika integer presisi penuh (`bigint`) untuk mencegah kesalahan pembulatan.
- Divide-and-Conquer DP menurunkan $O(k n^2)$ menjadi $O(k n \log n)$ setiap kali fungsi biaya memenuhi sifat Quadrangle Inequality.

---

## Latihan

> Pembahasan lengkap: [solusi latihan](solusi/README.md).

1. Untuk subset sum `{3, 7, 11, 14}` dengan target 18, pecah menjadi dua bagian, enumerasikan subset sum, dan tunjukkan bagaimana pencarian pasangan menemukan solusi tanpa menguji seluruh $2^n$ subset.
2. Bandingkan batas kerja DP standar $O(kn^2)$ dan Divide-and-Conquer DP $O(kn\log n)$ untuk `n = 1024`. Nyatakan invariant monotonisitas titik belah yang harus dibuktikan sebelum optimasi digunakan.

← [23 · Two pointers, sliding window & binary search on answer](../23-two-pointers-sliding-window-dan-binary-search/README.md) · [Bagian IV](../README.md) · [Silabus](../../../SILABUS.md) · [25 · Representasi graf, BFS, DFS & klasifikasi edge](../../bagian-5-graf-dan-network-flow/25-representasi-graf-bfs-dan-dfs/README.md) →
