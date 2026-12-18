# Modul 10 · Decision tree lower bound & linear-time sorting

> **Track:** C# (C# 14 / .NET 10) · **Bagian II:** Sorting & order statistics · **Estimasi:** ±3 jam · **Prasyarat:** F03 · Aproksimasi Stirling & M07 · Merge Sort.

Setiap algoritma sorting yang hanya mengandalkan perbandingan antar elemen tidak pernah bisa lebih cepat dari $\Omega(n \log n)$ di worst-case. Namun jika kita memanfaatkan struktur internal kunci (rentang bilangan terbatas, bit integer, atau distribusi seragam), kita dapat menembus batas tersebut dan mencapai $\Theta(n)$ dengan Counting Sort, Radix Sort, dan Bucket Sort.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan batas bawah $\Omega(n \log n)$ untuk seluruh comparison-based sort menggunakan model Decision Tree.
2. Membuktikan kebenaran dan stabilitas Counting Sort serta kompleksitas $\Theta(d(n + k))$ LSD Radix Sort.
3. Mengimplementasikan Radix Sort 32-bit bertanda (`int`) dengan trik flip sign bit serta Bucket Sort $[0, 1)$.

---

## 1. Bukti Lower Bound $\Omega(n \log n)$ dengan Decision Tree

Setiap algoritma sorting berbasis perbandingan pada $n$ elemen berbeda dapat dimodelkan sebagai pohon biner keputusan (internal node = perbandingan $a_i \le a_j$, leaf = salah satu permutasi hasil). Karena ada $n!$ kemungkinan permutasi input yang harus dibedakan, pohon keputusan setidaknya harus memiliki $n!$ leaf. Pohon biner setinggi $h$ paling banyak memiliki $2^h$ leaf, sehingga:

$$
2^h \ge n! \implies h \ge \log_2(n!)
$$

Menggunakan aproksimasi Stirling (F03), $\log_2(n!) = n \log_2 n - n \log_2 e + O(\log n) = \Omega(n \log n)$. Maka setiap comparison sort memerlukan minimal $\Omega(n \log n)$ perbandingan pada worst-case!

---

## 2. Visualisasi Decision Tree untuk $n = 3$ elemen

```mermaid
flowchart TD
    Q1{"a1 <= a2 ?"} -->|Ya| Q2{"a2 <= a3 ?"}
    Q1 -->|Tidak| Q3{"a1 <= a3 ?"}
    Q2 -->|Ya| L1["[a1, a2, a3]"]
    Q2 -->|Tidak| L2["Subtree lain..."]
    Q3 -->|Ya| L3["[a2, a1, a3]"]
    Q3 -->|Tidak| L4["Subtree lain..."]
```

---

## 3. Implementasi & verifikasi

Project mandiri tersedia di [kode/LinearSortLab.slnx](kode/LinearSortLab.slnx):
- [LinearSorters.cs](kode/src/LinearSortLab/LinearSorters.cs): `CountingSortStable` (iterasi mundur), `RadixSortUInt32` (4 pass basis 256), `RadixSortInt32` (XOR `0x8000_0000u`), dan `BucketSortUnitInterval`.
- [LinearSortTests.cs](kode/tests/LinearSortLab.Tests/LinearSortTests.cs): uji stabilitas, differential oracle termasuk `int.MinValue` hingga `int.MaxValue`, dan Bucket Sort 5.000 nilai.

> [!IMPORTANT]
> **Di dunia nyata:** LSD Radix Sort berbasis 256 (8 bit per pass) atau 2048 (11 bit, 3 pass untuk 32-bit) sering mengalahkan Quicksort pada array besar berisi integer 32/64-bit atau fixed-length keys karena seluruh akses array berurutan dan bebas branch misprediction!

> [!WARNING]
> **Jebakan:** Menggunakan Counting Sort dengan melakukan iterasi dari depan (`for (int i = 0; i < n; i++)`) alih-alih dari belakang saat mengisi array output—jika dilakukan dari depan, elemen yang muncul lebih dulu malah ditempatkan belakangan sehingga stabilitas rusak dan Radix Sort multi-pass menghasilkan urutan salah!

---

## Latihan

[Pembahasan dan solusi bekerja](solusi/README.md).

1. **Teori:** Berapa tinggi minimum Decision Tree untuk mengurutkan $n = 5$ elemen (berdasarkan $\lceil \log_2(5!) \rceil$)?
2. **Implementasi:** Perluas `RadixSortInt32` untuk mendukung `double` IEEE 754 (petunjuk: untuk bilangan negatif, balik seluruh bit `~bits`; untuk positif, balik sign bit saja).
3. **Verifikasi:** Jalankan `dotnet test -c Release` di folder `kode/`.

---

## Ringkasan

- Comparison-based sorting terikat lower bound $\Omega(n \log n)$ pada worst-case karena terdapat $n!$ permutasi leaf pada Decision Tree.
- Counting Sort stabil dan berjalan dalam $\Theta(n + k)$ saat rentang kunci $k = O(n)$.
- LSD Radix Sort mengurutkan integer 32-bit dalam 4 pass kontigu tanpa perbandingan antar kunci.

---

← [09 · Binary heap, d-ary heap, Fibonacci heap & heapsort](../09-heap-heapsort-dan-priority-queue/README.md) · [Bagian II](../README.md) · [Silabus](../../../SILABUS.md) · [11 · Order statistics: Quickselect & Median-of-Medians](../11-order-statistics-dan-median-of-medians/README.md) →
