# Modul 10 · Decision tree lower bound & linear-time sorting

> **Track:** Java (Java 25 / Maven) · **Bagian II:** Sorting & order statistics · **Estimasi:** ±3 jam · **Prasyarat:** F03 · Aproksimasi Stirling & M07 · Merge Sort.

Semua algoritma sorting berbasis perbandingan terikat oleh batas bawah $\Omega(n \log n)$. Dengan memanfaatkan representasi bit bilangan (`int` 32-bit) atau rentang nilai terbatas, Counting Sort, LSD Radix Sort, dan Bucket Sort menembus batas tersebut hingga $\Theta(n)$.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan lower bound $\Omega(n \log n)$ untuk comparison-based sort melalui Decision Tree.
2. Mengimplementasikan Counting Sort stabil, LSD Radix Sort 32-bit (`^ 0x80000000`), dan Bucket Sort $[0, 1)$.
3. Menjelaskan kapan Radix Sort mengungguli `Arrays.sort(int[])` di JVM.

---

## 1. Bukti Lower Bound $\Omega(n \log n)$

Pohon keputusan biner untuk mengurutkan $n$ elemen berbeda harus memiliki minimal $n!$ leaf agar setiap permutasi dapat dibedakan. Tinggi minimum $h$ memenuhi:

$$
2^h \ge n! \implies h \ge \log_2(n!) = \Omega(n \log n)
$$

Untuk mengurutkan bilangan `int` bertanda dengan LSD Radix Sort, operator unsigned right shift `>>>` di Java sangat krusial setelah membalik sign bit (`a[i] ^= 0x8000_0000`), sehingga urutan unsigned cocok 1-ke-1 dengan urutan signed (`Integer.MIN_VALUE < 0 < Integer.MAX_VALUE`).

---

## 2. Visualisasi Decision Tree ($n = 3$)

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

Project Maven mandiri tersedia di [kode/pom.xml](kode/pom.xml):
- [LinearSorters.java](kode/src/main/java/com/handbook/dsa/m10/LinearSorters.java): `countingSortStable`, `radixSortInt32`, `bucketSortUnitInterval`.
- [LinearSortTest.java](kode/src/test/java/com/handbook/dsa/m10/LinearSortTest.java): uji stabilitas dan differential oracle termasuk `Integer.MIN_VALUE` dan `Integer.MAX_VALUE`.

> [!IMPORTANT]
> **Di dunia nyata:** Pada Bucket Sort, penggunaan `ArrayList<Double>[]` masih melakukan boxing `Double`; untuk data numerik padat di Java, gunakan primitive counting + flat array buffer seperti pada Radix Sort.

> [!WARNING]
> **Jebakan:** Menggunakan operator signed shift `>>` alih-alih unsigned `>>>` pada pass terakhir Radix Sort atau lupa membalik sign bit kembali (`a[i] ^= 0x8000_0000`) setelah loop selesai!

---

## Latihan

1. **Teori:** Berapa kompleksitas ruang tambahan LSD Radix Sort basis $2^r$ pada $n$ integer $b$-bit?
2. **Implementasi:** Implementasikan `radixSortLong64(long[] a)` dengan 8 pass basis 256 dan uji dengan `Long.MIN_VALUE` dan `Long.MAX_VALUE`.
3. **Verifikasi:** Jalankan `.\mvnw.cmd -B test` di folder `kode/`.

---

## Ringkasan

**Solusi latihan:** [Lihat pembahasan](solusi/README.md).

- Decision Tree membuktikan tidak ada comparison sort yang lebih cepat dari $\Omega(n \log n)$ di worst-case.
- Counting Sort stabil memakai iterasi mundur untuk menjaga urutan relatif elemen sama.
- LSD Radix Sort dengan XOR sign bit + `>>>` mengurutkan `int[]` dalam $\Theta(n)$ deterministik.

---

← [09 · Binary heap, d-ary heap, Fibonacci heap & heapsort](../09-heap-heapsort-dan-priority-queue/README.md) · [Bagian II](../README.md) · [Silabus](../../../SILABUS.md) · [11 · Order statistics: Quickselect & Median-of-Medians](../11-order-statistics-dan-median-of-medians/README.md) →
