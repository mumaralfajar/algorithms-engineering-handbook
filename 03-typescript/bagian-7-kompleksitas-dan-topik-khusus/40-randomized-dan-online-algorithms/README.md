# Modul 40 · Randomized (Las Vegas vs Monte Carlo) & online algorithms

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian VII:** Teori kompleksitas & optimasi runtime · **Estimasi:** ±3 jam
> **Prasyarat:** M05 (hash/cache) serta probabilitas diskret dasar.

Modul ini membahas dua paradigma penting di luar algoritma deterministik offline: **randomized algorithm** (Las Vegas vs Monte Carlo dan amplifikasi probabilitas) serta **online algorithm** (pengambilan keputusan tanpa mengetahui masukan masa depan dengan jaminan **competitive ratio**).

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Membedakan **Las Vegas** (selalu benar, waktu ekspektasi cepat) dan **Monte Carlo** (waktu terjamin, peluang galat terkendali).
2. Mengamplifikasi akurasi Monte Carlo menjadi $1 - 4^{-k}$ melalui pengulangan independen.
3. Mengimplementasikan **Miller-Rabin primality test** berbasis `bigint` yang deterministik untuk bilangan $< 2^{64}$.
4. Menganalisis **competitive ratio** pada **Ski Rental** ($2$-competitive) dan **LRU Paging** ($k$-competitive terhadap Belady Optimal).

---

## Fondasi teori & pembuktian

### 1. Amplifikasi probabilitas & Miller-Rabin

Pada uji keprimaan Miller-Rabin, jika $n$ komposit ganjil maka minimal $3/4$ basis $a \in [2, n-2]$ merupakan saksi komposit. Dengan $k$ basis independen, peluang komposit lolos turun menjadi $\le 4^{-k}$. Untuk bilangan 64-bit ($< 2^{64}$), 12 basis prima pertama `{2, 3, ..., 37}` menghasilkan akurasi **100% deterministik**.

### 2. Competitive analysis: Ski Rental & LRU Paging

- **Ski Rental:** Menyewa $B - 1$ hari lalu membeli pada hari ke-$B$ menghasilkan biaya terburuk $2B - 1$ saat $\text{OPT} = B$, sehingga rasio kompetitifnya $< 2$.
- **LRU Paging:** Untuk cache berukuran $k$, setiap marking algorithm termasuk LRU menjamin jumlah cache miss $\le k \cdot \text{OPT}_{\text{Belady}}$.

```mermaid
flowchart TD
    Q1{"Apakah seluruh masukan tersedia di awal?"} -->|Ya| R1["Gunakan algoritma offline (contoh: Belady Optimal)"]
    Q1 -->|Tidak| Q2{"Apakah tersedia distribusi probabilitas masukan?"}
    Q2 -->|Tidak| R2["Gunakan Online Competitive Analysis (Ski Rental / LRU)"]
    Q2 -->|Ya| R3["Optimalkan ekspektasi biaya atau amplifikasi Monte Carlo"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Kebijakan eviction cache (`Map` LRU di Node.js/browser) dan strategi penskalaan cloud (spot vs reserved instance) mengandalkan prinsip analisis kompetitif.

> [!WARNING]
> **Jebakan:** Di JavaScript/TypeScript, perkalian modular `(a * b) % n` memakai tipe `number` akan kehilangan presisi di atas $2^{53} - 1$. Selalu gunakan `bigint` untuk aritmetika modular Miller-Rabin.

---

## Implementasi & pengujian (TypeScript 7)

Project mandiri modul ini berada di [kode/package.json](kode/package.json):

- [randomizedOnline.ts](kode/src/randomizedOnline.ts): `isProbablePrimeMillerRabin` (`bigint`), `skiRentalOnlineCost`, `lruPagingMisses`, dan `beladyOptimalMisses`.
- [randomizedOnline.test.ts](kode/tests/randomizedOnline.test.ts): pengujian terhadap bilangan Carmichael (`561`, `1105`, `1729`, ...), prima 64-bit, Ski Rental, dan LRU vs Belady.

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

---

## Analisis, bukti, dan latihan

### Bukti dan analisis randomized/online

Miller–Rabin untuk bilangan ganjil n menulis `n−1=2^s d` dengan d ganjil. Untuk prima, setiap basis yang tidak habis membagi n memenuhi rantai residu `a^d ≡ 1` atau `a^{2^r d}≡−1 (mod n)` untuk suatu r<s. Composite yang lolos untuk basis acak disebut strong liar; peluangnya paling banyak 1/4 per basis independen, sehingga setelah t basis false-acceptance paling banyak `4^{-t}` (dengan syarat pemilihan basis sesuai domain).

Ski rental: beli pada hari B. Jika musim berakhir lebih cepat, biaya optimum ialah D dan rasio keputusan beli terlambat maksimum `(B+D)/D` saat D mendekati B; bila beli pada B, biaya ≤2B sedangkan optimum ≥B, sehingga competitive ratio 2.

## Latihan
1. Setelah 8 basis Miller–Rabin independen, berapa batas atas peluang composite lolos?
2. Untuk biaya sewa harian 1 dan beli 10, kebijakan beli hari ke-10 memiliki rasio kompetitif berapa pada horizon terburuk?
3. Mengapa Belady optimal tidak bisa dipakai sebagai algoritma online tanpa informasi masa depan?

[Solusi langkah demi langkah](solusi/README.md).

## Referensi runtime dan implementasi

**Runtime version-sensitive:** generator acak bawaan bukan kontrak kriptografis lintas runtime; untuk kebutuhan keamanan gunakan [`crypto.randomBytes()` Node 24](https://nodejs.org/docs/latest-v24.x/api/crypto.html#cryptorandombytessize-callback), dan tetapkan basis deterministik saat menguji reproducibility.

## Ringkasan

- Miller–Rabin memberi batas probabilistik yang turun secara eksponensial terhadap jumlah basis independen yang diuji.
- Algoritma online dinilai terhadap adversary/OPT; Belady berguna sebagai oracle offline, bukan strategi tanpa informasi masa depan.

---

← [39 · Approximation algorithms, rasio aproksimasi & FPTAS](../39-approximation-algorithms/README.md) · [Bagian VII](../README.md) · [Silabus](../../../SILABUS.md) · [41 · Algoritma paralel (Work-Span) & struktur data lock-free](../41-parallel-dan-lock-free-algorithms/README.md) →
