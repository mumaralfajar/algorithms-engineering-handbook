# Modul 08 · Quicksort, Hoare/Lomuto partition & randomized analysis

> **Track:** Java (Java 25 / Maven) · **Bagian II:** Sorting & order statistics · **Estimasi:** ±4 jam · **Prasyarat:** F05 · Probabilitas diskrit & M07 · Insertion/Merge Sort.

Untuk array primitif seperti `int[]` dan `long[]` (di mana stabilitas tidak relevan karena nilai identik tidak dapat dibedakan), `Arrays.sort` di JDK memakai **Dual-Pivot Quicksort** temuan Vladimir Yaroslavskiy—yang mempartisi array ke dalam 3 wilayah menggunakan 2 pivot sekaligus sehingga meminimalkan cache miss dibanding 1-pivot Quicksort klasik.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan batas ekspektasi $O(n \log n)$ perbandingan pada Randomized Quicksort menggunakan Indicator Random Variables.
2. Mengimplementasikan partisi Lomuto, Hoare, 3-Way (Dutch National Flag), dan Dual-Pivot Quicksort.
3. Menjelaskan mengapa Dual-Pivot Quicksort memangkas cache traffic dibandingkan 1-pivot pada JVM.

---

## 1. Analisis matematis

Anggap input ditetapkan sebelum random bits algoritma diketahui dan pivot dipilih secara acak seragam pada setiap partisi. Untuk input tetap tersebut, gunakan Indicator Random Variable $X_{ij} = I\{z_i \text{ dibandingkan dengan } z_j\}$ (elemen terurut ke-$i$ dan ke-$j$); probabilitas keduanya dibandingkan adalah $\frac{2}{j-i+1}$, sehingga:

$$
E[X] = \sum_{i=1}^{n-1} \sum_{j=i+1}^{n} \frac{2}{j - i + 1} < 2n H_n = \Theta(n \log n)
$$

Pada **Dual-Pivot Quicksort**, jumlah perbandingan dan pertukaran bergantung pada varian serta distribusi input. Banyak implementasi mengurangi beberapa jenis operasi dengan memakai dua pivot, tetapi hal itu tidak dengan sendirinya menjamin lebih sedikit cache miss; efeknya harus diukur pada workload dan runtime yang dituju.

---

## 2. Visualisasi Partisi Dual-Pivot

```mermaid
flowchart LR
    A["Array[lo..hi], p1 <= p2"] --> L["[lo..lt-1]: < p1"]
    A --> M["[lt..gt]: p1 <= x <= p2"]
    A --> R["[gt+1..hi]: > p2"]
```

---

## 3. Implementasi & verifikasi

Project Maven mandiri tersedia di [kode/pom.xml](kode/pom.xml):
- [QuickSortVariants.java](kode/src/main/java/com/handbook/dsa/m08/QuickSortVariants.java): `quickSortLomuto`, `quickSortHoare`, `quickSort3Way`, dan `dualPivotQuickSort`.
- [QuickSortTest.java](kode/src/test/java/com/handbook/dsa/m08/QuickSortTest.java): differential oracle keempat varian melawan `Arrays.sort`.

> [!IMPORTANT]
> **Di dunia nyata:** JDK 25 juga menyediakan `Arrays.parallelSort(int[])` yang menggabungkan Dual-Pivot Quicksort dan Parallel Merge Sort di atas `ForkJoinPool.commonPool()` untuk array di atas ambang ukuran tertentu ($> 8192$ elemen).

> [!WARNING]
> **Jebakan:** Menggunakan Dual-Pivot Quicksort tanpa fallback Insertion/Heapsort atau tanpa pemilihan pivot acak/5-point median—pada input terurut yang tidak diacak, memilih `a[lo]` dan `a[hi]` langsung tanpa median sampling dapat memicu rekursi $O(n)$ dan `StackOverflowError` pada $n$ besar!

---

## Latihan

1. **Teori:** Berapa kali lebih sedikit total write memori pada partisi Dual-Pivot dibanding 1-pivot pada array acak?
2. **Implementasi:** Tingkatkan `dualPivotQuickSort` dengan memilih `p1` dan `p2` dari 5 titik (tertium/quintile sampling) lalu bandingkan kedalamannya pada input terurut terbalik.
3. **Verifikasi:** Jalankan `.\mvnw.cmd -B test` di folder `kode/`.

---

## Ringkasan

**Solusi latihan:** [Lihat pembahasan](solusi/README.md).

- Untuk setiap input tetap, Randomized Quicksort memiliki ekspektasi $O(n \log n)$ atas pilihan pivot; batas ini tidak mengasumsikan adaptive adversary yang melihat random bits.
- 3-Way Quicksort menyelesaikan input banyak duplikat dalam $\Theta(n)$.
- Dual-Pivot Quicksort adalah mesin di balik `Arrays.sort(int[])` pada JDK 25 karena efisiensi cache line.

---

← [07 · Insertion sort, merge sort & hibrida Timsort](../07-insertion-merge-dan-timsort/README.md) · [Bagian II](../README.md) · [Silabus](../../../SILABUS.md) · [09 · Binary heap, d-ary heap, Fibonacci heap & heapsort](../09-heap-heapsort-dan-priority-queue/README.md) →
