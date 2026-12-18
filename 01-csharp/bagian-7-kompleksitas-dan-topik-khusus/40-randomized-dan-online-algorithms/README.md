# Modul 40 · Randomized (Las Vegas vs Monte Carlo) & online algorithms

> **Track:** C# (C# 14 / .NET 10) · **Bagian VII:** Teori kompleksitas & optimasi runtime · **Estimasi:** ±3 jam · **Status:** Selesai · **Prasyarat:** Probabilitas dasar, modular arithmetic, dan analisis algoritma online.

Algoritma acak menukar determinisme dengan kesederhanaan dan kecepatan: **Las Vegas** selalu benar tetapi waktu berjalannya acak (mis. Randomized Quicksort), sedangkan **Monte Carlo** waktunya terjamin tetapi memiliki peluang galat satu/dua sisi yang dapat ditekan lewat amplifikasi (mis. Miller-Rabin). Di sisi lain, **algoritma online** harus mengambil keputusan langsung saat input datang satu per satu tanpa mengetahui masa depan.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Membedakan algoritma Las Vegas dan Monte Carlo serta menghitung amplifikasi probabilitas sukses ($1 - \delta^k$).
2. Mengimplementasikan uji primalitas Miller-Rabin 64-bit bebas overflow menggunakan `UInt128`.
3. Menganalisis competitive ratio algoritma online pada Ski Rental ($2$-competitive) dan LRU Paging vs Belady's Optimal.

---

## Las Vegas vs Monte Carlo & Competitive Analysis

| Kategori | Jaminan Jawaban | Jaminan Waktu | Contoh |
|---|---|---|---|
| Las Vegas | Selalu 100% benar | Ekspektasi polinomial | Randomized Quicksort, Quickselect |
| Monte Carlo | Peluang salah $\le \delta$ | Selalu polinomial | Miller-Rabin, Karger Min-Cut |
| Online Algorithm | $\text{Cost}_{\text{online}} \le c \cdot \text{Cost}_{\text{OPT}} + b$ | Per request | Ski Rental ($c = 2$), LRU Paging ($c = k$) |

```mermaid
flowchart TD
    Q{"Apakah seluruh urutan input sudah tersedia sebelum eksekusi?"}
    Q -- "Tidak, datang satu per satu" --> ON["Algoritma Online + Competitive Analysis"]
    Q -- "Ya" --> R{"Apakah jawaban salah masih dapat ditoleransi dengan peluang kecil?"}
    R -- "Ya" --> MC["Monte Carlo + Amplifikasi k kali"]
    R -- "Tidak" --> LV["Las Vegas (selalu benar, waktu ekspektasi cepat)"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Kriptografi RSA/ECDSA menggunakan Miller-Rabin untuk menghasilkan bilangan prima 2048-bit, sedangkan sistem cache OS dan CDN memakai variasi LRU/LFU yang diukur dengan competitive ratio terhadap oracle Belady.

> [!WARNING]
> **Jebakan:** Bilangan Carmichael (seperti `561` atau `1729`) adalah bilangan komposit yang selalu lolos uji Fermat sederhana ($a^{n-1} \equiv 1 \pmod n$) untuk setiap $a$ yang koprima. Miller-Rabin mengatasi jebakan ini lewat pemeriksaan akar non-trivial dari $1$ modulo $n$.

---

## Implementasi & kompleksitas

Implementasi tersedia di [RandomizedOnlineAlgorithms.cs](kode/src/RandomizedOnlineLab/RandomizedOnlineAlgorithms.cs) dan diuji pada [RandomizedOnlineTests.cs](kode/tests/RandomizedOnlineLab.Tests/RandomizedOnlineTests.cs).

```powershell
Set-Location kode
dotnet test -c Release
```

---

## Bukti dan analisis

Ski rental dengan biaya beli B menyewa B−1 hari lalu membeli, sehingga biaya terburuk 2B−1<2B; offline optimum minimal B. Monte Carlo membatasi runtime tetapi dapat memberi jawaban salah dengan probabilitas terkontrol; Las Vegas selalu benar dan runtime-nya yang acak.

Rujukan teknis: [Miller–Rabin primality test](https://cp-algorithms.com/algebra/primality_tests.html#miller-rabin-primality-test) dan analisis algoritma online pada [Introduction to Algorithms (MIT Press)](https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/).

## Latihan

1. Untuk B=5 dan horizon 3 atau 8, hitung biaya strategi sewa lalu beli.
2. Bedakan karakteristik jaminan Las Vegas dan Monte Carlo.

[Solusi lengkap dan pembahasan langkah demi langkah](solusi/README.md).

---

## Ringkasan

- Untuk seluruh bilangan `ulong` 64-bit, menguji 12 basis prima pertama pada Miller-Rabin bersifat 100% deterministik.
- Pada Ski Rental, menyewa sampai hari ke-$B-1$ lalu membeli di hari ke-$B$ menjamin biaya maksimal $(2B - 1) < 2B$.

---

← [39 · Approximation algorithms, rasio aproksimasi & FPTAS](../39-approximation-algorithms/README.md) · [Bagian VII](../README.md) · [Silabus](../../../SILABUS.md) · [41 · Algoritma paralel (Work-Span) & struktur data lock-free](../41-parallel-dan-lock-free-algorithms/README.md) →
