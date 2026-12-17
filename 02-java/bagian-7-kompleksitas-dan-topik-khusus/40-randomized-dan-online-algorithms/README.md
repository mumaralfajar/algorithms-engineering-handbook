# Modul 40 · Randomized (Las Vegas vs Monte Carlo) & online algorithms

> **Track:** Java (Java 25 / Maven) · **Bagian VII:** Teori kompleksitas & optimasi runtime · **Estimasi:** ±3 jam

Modul ini membedah dua paradigma penting di luar algoritma deterministik offline: **randomized algorithm** (Las Vegas vs Monte Carlo serta amplifikasi probabilitas) dan **online algorithm** (pengambilan keputusan tanpa mengetahui masukan masa depan dengan jaminan **competitive ratio**).

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Membedakan algoritma **Las Vegas** (selalu benar, waktu ekspektasi cepat) dan **Monte Carlo** (waktu terjamin, peluang galat terkendali).
2. Mengamplifikasi akurasi algoritma Monte Carlo menjadi $1 - 4^{-k}$ melalui pengulangan independen.
3. Mengimplementasikan **Miller-Rabin primality test** yang deterministik untuk seluruh bilangan 64-bit di Java 25.
4. Menganalisis **competitive ratio** pada masalah **Ski Rental** ($2$-competitive) dan **LRU Paging** ($k$-competitive terhadap algoritma optimal Belady).

---

## Fondasi teori & pembuktian

### 1. Amplifikasi probabilitas & Miller-Rabin

Pada algoritma Monte Carlo one-sided error seperti Miller-Rabin:

- Jika $n$ prima, seluruh basis $a$ mengembalikan "mungkin prima" (galat $0$).
- Jika $n$ komposit ganjil, minimal $3/4$ dari basis $a \in [2, n-2]$ merupakan saksi komposit (salah satu syarat: $a^d \not\equiv 1 \pmod n$ dan $a^{2^r d} \not\equiv -1 \pmod n$ untuk semua $0 \le r < s$).
- Dengan $k$ basis independen, peluang komposit lolos seluruh uji turun eksponensial menjadi $\le (1/4)^k$. Untuk bilangan 64-bit ($< 2^{64}$), himpunan 12 basis prima pertama `{2, 3, 5, ..., 37}` terbukti secara matematis menghasilkan akurasi **100% deterministik**.

### 2. Competitive analysis: Ski Rental & LRU Paging

Suatu algoritma online $\text{ALG}$ disebut $c$-competitive jika untuk setiap barisan masukan $\sigma$:
$$\text{cost}_{\text{ALG}}(\sigma) \le c \cdot \text{cost}_{\text{OPT}}(\sigma) + \alpha$$

- **Ski Rental:** Biaya sewa $1$/hari, biaya beli $B$. Strategi deterministik terbaik adalah menyewa selama $B - 1$ hari dan membeli pada hari ke-$B$. Biaya terburuk adalah $2B - 1$ ketika $\text{OPT} = B$, sehingga rasio kompetitifnya $(2B - 1)/B < 2$. (Versi randomized mencapai rasio $e/(e-1) \approx 1.58$).
- **LRU Paging:** Untuk cache berukuran $k$, setiap algoritma penanda (marking algorithm) termasuk LRU memiliki rasio kompetitif $k$ terhadap **Belady's Optimal** (yang membuang halaman dengan pemakaian terjauh di masa depan).

```mermaid
flowchart TD
    Q1{"Apakah seluruh masukan tersedia di awal?"} -->|Ya| R1["Gunakan algoritma offline (contoh: Belady Optimal)"]
    Q1 -->|Tidak| Q2{"Apakah tersedia distribusi probabilitas masukan?"}
    Q2 -->|Tidak| R2["Gunakan Online Competitive Analysis (Ski Rental / LRU)"]
    Q2 -->|Ya| R3["Optimalkan ekspektasi biaya atau amplifikasi Monte Carlo"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Mekanisme cache eviction (LRU, Clock, TinyLFU) di sistem operasi dan database, serta auto-scaling spot vs reserved instance di cloud (variasi dari Ski Rental), bergantung langsung pada analisis kompetitif.

> [!WARNING]
> **Jebakan:** Pada Java 64-bit, perkalian `(a * b) % n` dalam Miller-Rabin akan mengalami **silent integer overflow** jika `n > 2^31`. Gunakan `BigInteger.modPow` atau aritmetika modular 128-bit agar bebas bug overflow.

---

## Implementasi & pengujian (Java 25)

Project mandiri modul ini berada di [kode/pom.xml](kode/pom.xml):

- [RandomizedOnlineAlgorithms.java](kode/src/main/java/com/handbook/dsa/randomized/RandomizedOnlineAlgorithms.java): `isProbablePrimeMillerRabin` (bebas overflow via `BigInteger`), `skiRentalOnlineCost`, `lruPagingMisses`, dan `beladyOptimalMisses`.
- [RandomizedOnlineAlgorithmsTest.java](kode/src/test/java/com/handbook/dsa/randomized/RandomizedOnlineAlgorithmsTest.java): pengujian terhadap bilangan Carmichael (`561`, `1105`, `1729`, ...), prima 64-bit, rasio kompetitif Ski Rental, serta batas $k$-competitive LRU vs Belady.

```powershell
Set-Location kode
.\mvnw.cmd -B test
```

---

← [39 · Approximation algorithms, rasio aproksimasi & FPTAS](../39-approximation-algorithms/README.md) · [Bagian VII](../README.md) · [Silabus](../../../SILABUS.md) · [41 · Algoritma paralel (Work-Span) & struktur data lock-free](../41-parallel-dan-lock-free-algorithms/README.md) →
