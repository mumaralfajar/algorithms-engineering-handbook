# Modul 11 · Order statistics: Quickselect & Median-of-Medians

> **Track:** Java (Java 25 / Maven) · **Bagian II:** Sorting & order statistics · **Estimasi:** ±3 jam · **Prasyarat:** F04 · Akra-Bazzi & M08 · Quicksort.

Untuk mencari median atau persentil ke-$k$ dari himpunan tak terurut berukuran $n$, kita tidak perlu mengurutkan seluruh array dalam $\Theta(n \log n)$. Modul ini mengimplementasikan **Randomized Quickselect** (ekspektasi $O(n)$) dan **BFPRT Median-of-Medians** (deterministik worst-case $O(n)$) menggunakan partisi 3-arah yang aman terhadap duplikat.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan ekspektasi $O(n)$ Quickselect dan batas deterministik $O(n)$ BFPRT.
2. Menyelesaikan rekurensi $T(n) \le T(\lceil n/5 \rceil) + T(7n/10 + 6) + \Theta(n)$ dengan Substitution Method / Akra-Bazzi.
3. Mengimplementasikan kedua algoritma di Java 25 serta memverifikasinya pada 120 skenario acak/adversial.

---

## 1. Pembuktian formal BFPRT $O(n)$

Membagi $n$ elemen menjadi grup berukuran $5$ lalu memilih median-of-medians $x$ menjamin minimal $\frac{3n}{10} - 6$ elemen berada di atas $x$ dan minimal $\frac{3n}{10} - 6$ di bawah $x$. Sehingga sisi terburuk hanya memiliki ukuran maksimal $\frac{7n}{10} + 6$:

$$
T(n) \le T\!\left(\left\lceil \frac{n}{5} \right\rceil\right) + T\!\left(\frac{7n}{10} + 6\right) + \Theta(n) \implies T(n) = O(n)
$$

---

## 2. Visualisasi Grup-5 BFPRT

```mermaid
flowchart TD
    A["n elemen dibagi grup 5"] --> B["Median tiap grup -> n/5 kandidat"]
    B --> C["Rekursi pilih pivot x"]
    C --> D["Partisi 3-way: buang min 3n/10 - 6 elemen"]
```

---

## 3. Implementasi & verifikasi

Project Maven mandiri tersedia di [kode/pom.xml](kode/pom.xml):
- [SelectionAlgorithms.java](kode/src/main/java/com/handbook/dsa/m11/SelectionAlgorithms.java): `quickSelect` dan `medianOfMediansSelect`.
- [OrderStatsTest.java](kode/src/test/java/com/handbook/dsa/m11/OrderStatsTest.java): 120 skenario acak, terbalik, semua-sama, dan banyak duplikat.

> [!IMPORTANT]
> **Di dunia nyata:** Untuk mencari Top-$K$ pada stream data besar ketika $K \ll n$ (misalnya Top-100 produk terlaris dari 10 juta transaksi), gunakan Min-Heap berukuran $K$ ($O(n \log K)$ waktu, $O(K)$ ruang) alih-alih memuat seluruh $n$ ke array untuk Quickselect.

> [!WARNING]
> **Jebakan:** Menggunakan partisi Lomuto 1-arah pada input dengan banyak duplikat saat mencari median—tanpa 3-way partition, ukuran subproblem tidak menyusut signifikan dan Quickselect/BFPRT dapat mengalami penurunan tajam atau infinite loop.

---

## Latihan

1. **Teori:** Buktikan batas ekspektasi $O(n)$ Quickselect dengan menunjukkan bahwa ukuran subproblem menyusut minimal faktor $3/4$ dengan probabilitas $\ge 1/2$ setiap fase.
2. **Implementasi:** Buat versi generik `quickSelect(T[], int k, Comparator<T>)` di Java.
3. **Verifikasi:** Jalankan `.\mvnw.cmd -B test` di folder `kode/`.

---

## Ringkasan

**Solusi latihan:** [Lihat pembahasan](solusi/README.md).

- Quickselect menyelesaikan order statistics dalam ekspektasi $O(n)$ dengan constant factor sangat kecil.
- BFPRT Median-of-Medians menjamin $O(n)$ worst-case deterministik melalui rasio grup-5 ($1/5 + 7/10 < 1$).
- Partisi 3-way wajib dipakai untuk menghadapi banyak duplikat.

---

← [10 · Decision tree lower bound & linear-time sorting](../10-lower-bound-dan-linear-time-sorting/README.md) · [Bagian II](../README.md) · [Silabus](../../../SILABUS.md) · [12 · External sorting, K-way merge & replacement selection](../12-external-sorting-dan-k-way-merge/README.md) →
