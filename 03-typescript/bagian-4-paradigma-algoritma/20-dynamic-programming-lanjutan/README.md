# Modul 20 · DP lanjutan: interval, tree, bitmask & digit DP

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian IV:** Paradigma perancangan algoritma · **Estimasi:** ±4 jam · **Status:** Selesai
> **Prasyarat:** M19 (state DP, transisi, dan tabulasi).

Ketika state DP tidak lagi cukup direpresentasikan oleh satu atau dua indeks linear, kita memperluas ruang state ke rentang interval $[i, j]$, struktur pohon dengan teknik rerooting, himpunan bagian lewat bitmask, serta prefiks digit bilangan.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Merumuskan Interval DP pada Matrix Chain Multiplication dalam $\Theta(n^3)$ beserta rekonstruksi kurung optimal.
2. Menerapkan Tree DP dua fase (bottom-up subtree dan top-down rerooting) untuk menghitung seluruh akar dalam $\Theta(n)$.
3. Mengimplementasikan Bitmask DP Held-Karp $O(n^2 2^n)$ dengan `Float64Array` datar dan Digit DP dengan pelacakan status tight.

---

## Empat keluarga state DP lanjutan

| Varian DP | Bentuk State | Transisi Kunci | Kompleksitas |
|---|---|---|---|
| Interval DP | `dp[i][j]` untuk segmen $[i, j]$ | Uji titik belah $k \in [i, j - 1]$ | $\Theta(n^3)$ |
| Tree DP + Rerooting | `subtreeSize[u]` dan `distSum[u]` | `distSum[v] = distSum[u] - size[v] + (n - size[v])` | $\Theta(n)$ |
| Bitmask DP (Held-Karp) | `dp[mask][u]` (himpunan tervisited, posisi akhir `u`) | Perluas `mask \| (1 << v)` | $O(n^2 2^n)$ |
| Digit DP | `dfs(pos, tight, acc)` | Batasi digit maksimal ke `digits[pos]` saat `tight === 1` | $O(D \cdot S)$ |

```mermaid
flowchart TD
    Q{"Apa struktur domain submasalahnya?"}
    Q -- "Ya, berbentuk segmen kontigu [i, j]" --> INT["Interval DP dengan loop panjang segmen"]
    Q -- "Tidak" --> T{"Apakah graf berbentuk pohon tanpa siklus?"}
    T -- "Ya" --> TREE["Tree DP postorder dan rerooting O(n)"]
    T -- "Tidak" --> B{"Apakah himpunan elemen kecil (n <= 20)?"}
    B -- "Ya" --> BIT["Bitmask DP pada TypedArray datar"]
    B -- "Tidak" --> DIG["Digit DP atau desain ulang state"]
```

---

## Tata letak memori `TypedArray` di TypeScript

Pada Held-Karp untuk $n = 18$, jumlah state mencapai $18 \times 2^{18} = 4.718.592$ entri. Jika memakai array JS bersarang `number[][]`, setiap baris menjadi objek heap V8 terpisah. Dengan satu `Float64Array(numMasks * n)` datar, seluruh tabel berada dalam satu blok memori kontigu berindeks `mask * n + u`, sehingga jauh lebih ramah terhadap CPU cache L2/L3.

> [!IMPORTANT]
> **Di dunia nyata:** Perencanaan rute kurir (VRP skala kecil), optimasi urutan eksekusi join pada query planner SQL (System R memakai bitmask DP), dan pencacahan aturan validasi angka semuanya menggunakan teknik di modul ini.

> [!WARNING]
> **Jebakan:** Operasi bitwise JavaScript (`1 << n`, `mask & (1 << u)`) beroperasi pada signed 32-bit integer. Untuk $n = 31$, `1 << 31` bernilai negatif (`-2147483648`). Untuk Bitmask DP di JavaScript/TypeScript, jaga $n \le 20$ atau gunakan `BigInt` bila memang membutuhkan bit lebih banyak.

---

## Implementasi & kompleksitas

Implementasi lengkap tersedia di [kode/src/advancedDp.ts](kode/src/advancedDp.ts) dan diuji dengan differential oracle di [kode/tests/advancedDp.test.ts](kode/tests/advancedDp.test.ts).

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

---

## Ringkasan

- Interval DP mengevaluasi submasalah berdasarkan panjang segmen `len` yang membesar agar subsegmen kiri dan kanan selalu siap pakai.
- Rerooting Tree DP memindahkan akar dari `u` ke `v` dalam $O(1)$ per edge dengan menyesuaikan kontribusi simpul di dalam dan di luar `subtree(v)`.
- Digit DP memisahkan state `tight === 0` yang dapat di-memoize bebas dari cabang batas atas `tight === 1`.

---

## Latihan

> Pembahasan lengkap: [solusi latihan](solusi/README.md).

1. Pada Tree DP rerooting, sebuah pohon memiliki 5 simpul dan `subtreeSize[v] = 2`. Jika `distSum[u] = 8`, hitung `distSum[v]` saat akar berpindah dari `u` ke anak `v`, lalu jelaskan kontribusi simpul di dalam dan luar subtree.
2. Untuk Held-Karp dengan `n = 4`, hitung jumlah entri `dp[mask][u]` pada tabel datar dan jumlah iterasi kandidat transisi dalam batas atas $O(n^2 2^n)$. Jelaskan mengapa kompleksitas ini membatasi ukuran `n`.

← [19 · Dynamic Programming: optimal substructure & memoization vs tabulation](../19-dynamic-programming-dasar/README.md) · [Bagian IV](../README.md) · [Silabus](../../../SILABUS.md) · [21 · Greedy algorithms & pengantar teori matroid](../21-greedy-dan-teori-matroid/README.md) →
