# Modul 11 · Order statistics: Quickselect & Median-of-Medians

> **Track:** C# (C# 14 / .NET 10) · **Bagian II:** Sorting & order statistics · **Estimasi:** ±3 jam · **Prasyarat:** F04 · Akra-Bazzi & M08 · Quicksort.

Mencari elemen terkecil ke-$k$ (seperti median atau persentil p95) tidak memerlukan pengurutan penuh $\Theta(n \log n)$. Modul ini membedah **Randomized Quickselect** (ekspektasi $O(n)$) serta algoritma **BFPRT Median-of-Medians** (deterministik worst-case $O(n)$) beserta bukti formal rekurensinya.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan ekspektasi $O(n)$ pada Randomized Quickselect.
2. Membuktikan mengapa pembagian grup 5 pada BFPRT menjamin $T(n) \le T(\lceil n/5 \rceil) + T(7n/10 + 6) + cn = O(n)$.
3. Mengimplementasikan Quickselect dan Median-of-Medians yang tahan terhadap duplikat via 3-way partition.

---

## 1. Pembuktian formal Median-of-Medians (BFPRT) $O(n)$

1. Bagi $n$ elemen menjadi $\lceil n/5 \rceil$ grup berukuran $5$ (kecuali paling banyak 1 grup sisa).
2. Urutkan tiap grup ($O(1)$) dan ambil mediannya; cari median dari $\lceil n/5 \rceil$ median tersebut secara rekursif ($T(\lceil n/5 \rceil)$) sebagai pivot $x$.
3. Minimal setengah dari $\lceil n/5 \rceil$ grup memiliki median $\ge x$, dan di setiap grup tersebut (kecuali grup sisa & grup berisi $x$) ada minimal 3 elemen $\ge x$. Sehingga jumlah elemen $\ge x$ sedikitnya:

$$
3\left(\left\lceil \frac{1}{2}\left\lceil \frac{n}{5} \right\rceil \right\rceil - 2\right) \ge \frac{3n}{10} - 6
$$

Simetris untuk elemen $\le x$. Maka partisi paling buruk menyisakan paling banyak $n - (3n/10 - 6) = \frac{7n}{10} + 6$ elemen:

$$
T(n) \le T\!\left(\left\lceil \frac{n}{5} \right\rceil\right) + T\!\left(\frac{7n}{10} + 6\right) + \Theta(n)
$$

Karena $1/5 + 7/10 = 9/10 < 1$, baik dengan Substitution Method maupun Teorema Akra-Bazzi (F04), solusinya adalah $T(n) = O(n)$ deterministik!

---

## 2. Visualisasi grup-5 BFPRT

```mermaid
flowchart TD
    A["n elemen dibagi grup berukuran 5"] --> B["Ambil median tiap grup -> n/5 elemen"]
    B --> C["Cari pivot x = Select(medians)"]
    C --> D["Partisi 3-way: sisi terburuk <= 7n/10 + 6"]
```

---

## 3. Implementasi & verifikasi

Project mandiri tersedia di [kode/OrderStatsLab.slnx](kode/OrderStatsLab.slnx):
- [SelectionAlgorithms.cs](kode/src/OrderStatsLab/SelectionAlgorithms.cs): `QuickSelect` dan `MedianOfMediansSelect` memakai 3-way partition agar aman pada banyak duplikat.
- [OrderStatsTests.cs](kode/tests/OrderStatsLab.Tests/OrderStatsTests.cs): 120 skenario acak/terbalik/semua-sama membandingkan kedua algoritma terhadap `Array.Sort`.

> [!IMPORTANT]
> **Di dunia nyata:** Dalam praktik, `Introselect` (Quickselect dengan fallback ke BFPRT bila progres penyusutan buruk) dipakai oleh `std::nth_element` C++ karena constant factor Quickselect jauh lebih kecil daripada BFPRT.

> [!WARNING]
> **Jebakan:** Memakai grup berukuran 3 pada BFPRT alih-alih 5! Dengan grup 3, jumlah elemen yang terbuang hanya $n/3$ dan rekurensinya menjadi $T(n/3) + T(2n/3) + \Theta(n) = \Theta(n \log n)$, kehilangan kompleksitas linear-nya!

---

## Latihan

[Pembahasan dan solusi bekerja](solusi/README.md).

1. **Teori:** Buktikan dengan Substitution Method bahwa $T(n) \le c n$ berlaku untuk rekurensi BFPRT ($n \ge 140$).
2. **Implementasi:** Ubah `QuickSelect` agar mengembalikan nilai ke-$k$ pada stream berukuran besar dengan mempertahankan sebuah Max-Heap berukuran $k$ ($O(n \log k)$ waktu, $O(k)$ ruang).
3. **Verifikasi:** Jalankan `dotnet test -c Release` di folder `kode/`.

---

## Ringkasan

- Quickselect berjalan dalam ekspektasi $O(n)$ dan sangat cepat dalam praktik.
- BFPRT Median-of-Medians menjamin $O(n)$ deterministik di worst-case berkat rasio $1/5 + 7/10 = 9/10 < 1$.
- Selalu gunakan 3-way partition saat banyak duplikat agar partisi tidak berulang sia-sia.

---

← [10 · Decision tree lower bound & linear-time sorting](../10-lower-bound-dan-linear-time-sorting/README.md) · [Bagian II](../README.md) · [Silabus](../../../SILABUS.md) · [12 · External sorting, K-way merge & replacement selection](../12-external-sorting-dan-k-way-merge/README.md) →
