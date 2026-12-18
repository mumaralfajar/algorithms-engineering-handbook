# Modul 39 · Approximation algorithms, rasio aproksimasi & FPTAS

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian VII:** Teori kompleksitas & optimasi runtime · **Estimasi:** ±4 jam
> **Prasyarat:** M21 (greedy/exchange argument) dan optimisasi kombinatorial dasar.

Ketika masalah optimasi bersifat NP-Hard dan $\text{P} \neq \text{NP}$, kita memerlukan **approximation algorithm** waktu polinomial dengan **jaminan rasio aproksimasi matematis** serta **FPTAS** (Fully Polynomial-Time Approximation Scheme).

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Membuktikan rasio $2$-approximation untuk **Vertex Cover** menggunakan batas bawah maximal matching.
2. Membuktikan rasio $2$-approximation untuk **Metric TSP** (Prim MST + preorder walk) dan memahami peningkatan ke $1.5$-approximation pada **Christofides**.
3. Mengimplementasikan **FPTAS** untuk 0/1 Knapsack dengan galat terkendali $\epsilon \in (0, 1)$ dalam waktu $O(n^3 / \epsilon)$ di TypeScript 7.

---

## Fondasi teori & pembuktian

### 1. Vertex Cover 2-Approximation

Memilih sisi belum tercakup dan memasukkan kedua ujungnya menghasilkan maximal matching $M$. Setiap vertex cover optimal wajib memuat minimal satu simpul per sisi di $M$, sehingga $\text{OPT} \ge |M|$, sementara ukuran cover kita $2|M| \le 2 \cdot \text{OPT}$.

### 2. Metric TSP 2-Approx & Christofides 1.5-Approx

Dengan ketaksamaan segitiga: $w(\text{MST}) \le \text{OPT}$. Penelusuran preorder DFS melewati setiap sisi MST dua kali ($2 \cdot w(\text{MST})$), dan shortcutting tidak pernah menambah panjang jalur sehingga total biaya $\le 2 \cdot \text{OPT}$. Algoritma **Christofides** memperbaiki batas ini menjadi $1.5 \cdot \text{OPT}$ melalui minimum weight perfect matching pada simpul berderajat ganjil di MST.

```mermaid
flowchart TD
    Q1{"Apakah graf memenuhi ketaksamaan segitiga?"} -->|Tidak| R1["Tidak ada aproksimasi polinomial rasio konstan (kecuali P = NP)"]
    Q1 -->|Ya| Q2{"Perlu rasio <= 1.5 dari OPT?"}
    Q2 -->|Tidak| R2["Gunakan MST Preorder Walk (2-Approx)"]
    Q2 -->|Ya| R3["Gunakan Christofides: MST + Odd Matching (1.5-Approx)"]
```

### 3. FPTAS untuk 0/1 Knapsack

Dengan faktor skala $K = \frac{\epsilon \cdot v_{\max}}{n}$ dan nilai $v'_i = \lfloor v_i / K \rfloor$, DP terindeks nilai berjalan dalam $O(n^3 / \epsilon)$ dan menjamin $\text{val}(S) \ge (1 - \epsilon) \cdot \text{OPT}$.

> [!IMPORTANT]
> **Di dunia nyata:** Mesin perutean logistik memakai tur 2-Approx / Christofides sebagai inisialisasi cepat sebelum disempurnakan dengan local search 2-Opt atau Lin-Kernighan.

> [!WARNING]
> **Jebakan:** Jaminan rasio Metric TSP tidak berlaku jika jarak melanggar ketaksamaan segitiga atau graf bersifat berarah asimetris.

---

## Implementasi & pengujian (TypeScript 7)

Project mandiri modul ini berada di [kode/package.json](kode/package.json):

- [approximationAlgorithms.ts](kode/src/approximationAlgorithms.ts): `vertexCover2Approx`, `metricTsp2Approx`, dan `knapsackFptas`.
- [approximationAlgorithms.test.ts](kode/tests/approximationAlgorithms.test.ts): pengujian diferensial terhadap oracle eksak Vertex Cover, Held-Karp TSP, dan Knapsack DP.

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

---

## Analisis, bukti, dan latihan

### Bukti dan analisis aproksimasi

Algoritma 2-approx vertex cover memilih edge yang belum tertutup, memasukkan kedua endpoint, lalu menghapus/menandai semua edge yang tersentuh. Edge-edge yang dipilih membentuk matching M karena edge berikutnya tidak berbagi endpoint dengan edge sebelumnya. Setiap vertex cover optimal harus mengambil setidaknya satu endpoint dari setiap edge matching, sehingga `OPT≥|M|`. Algoritma memilih `2|M|` vertex, maka ukuran hasil `≤2 OPT`.

Untuk knapsack FPTAS, skala nilai dengan `K=ε·Vmax/n` dan bulatkan turun; DP atas nilai skala memberi biaya polynomial dalam n dan 1/ε. Total nilai yang hilang akibat pembulatan paling banyak `nK=εVmax≤εOPT` (untuk item optimum terbesar yang feasible), jadi nilai solusi setidaknya `(1−ε)OPT`; biaya kapasitas tetap dijaga tepat.

## Latihan
1. Pada star dengan 4 leaf, apa vertex cover yang dipilih greedy 2-approx dan berapa OPT?
2. Dari matching tiga edge saling lepas, turunkan batas bawah OPT.
3. Jika ε dibagi dua pada FPTAS, apa perubahan orde biaya DP dan jaminan kualitas?

[Solusi langkah demi langkah](solusi/README.md).

## Referensi runtime dan implementasi

**Runtime version-sensitive:** FPTAS memberi jaminan matematis terhadap ε, bukan jaminan latency tertentu; catat versi [Node.js `perf_hooks`](https://nodejs.org/docs/latest-v24.x/api/perf_hooks.html) dalam benchmark.

## Ringkasan

- Bukti aproksimasi mengikat kualitas solusi terhadap OPT, bukan terhadap waktu runtime tertentu.
- Vertex cover dari maximal matching memberi faktor 2; FPTAS menukar waktu polynomial dalam `1/ε` untuk jaminan `(1−ε)` pada knapsack.

---

← [38 · NP-Completeness & reduksi polinomial formal](../38-np-completeness-dan-reduksi/README.md) · [Bagian VII](../README.md) · [Silabus](../../../SILABUS.md) · [40 · Randomized (Las Vegas vs Monte Carlo) & online algorithms](../40-randomized-dan-online-algorithms/README.md) →
