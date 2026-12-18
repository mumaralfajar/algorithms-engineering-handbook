# Modul 07 · Insertion sort, merge sort & hibrida Timsort

> **Track:** Java (Java 25 / Maven) · **Bagian II:** Sorting & order statistics · **Estimasi:** ±3 jam · **Prasyarat:** F02 · Loop invariant & F04 · Master Theorem.

Di Java, `Arrays.sort(Object[])` dan `List.sort()` memakai **TimSort** (bukan Quicksort) karena kontrak spesifikasi Java mewajibkan pengurutan tipe reference bersifat **stabil**. Modul ini memformalkan Loop Invariant Insertion Sort, membuktikan batas $\Theta(n \log n)$ Merge Sort via Master Theorem, dan membangun Mini-TimSort beserta penghitung inversi.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan kebenaran Insertion Sort dan batas $\Theta(n \log n)$ Merge Sort via Master Theorem.
2. Menjelaskan mengapa `Arrays.sort(Object[])` memakai TimSort stabil sementara `Arrays.sort(int[])` memakai Dual-Pivot Quicksort.
3. Mengimplementasikan Mini-TimSort (deteksi natural runs + descending reversal) serta menghitung inversi array dalam $O(n \log n)$.

---

## 1. Analisis matematis

- **Insertion Sort:** Kompleksitas $\Theta(n)$ pada array terurut/hampir terurut dan $\Theta(n^2)$ pada array terbalik.
- **Merge Sort:** Rekursi $T(n) = 2T(n/2) + \Theta(n) \implies \Theta(n \log n)$ menurut Master Theorem Kasus 2.
- **TimSort:** Memanfaatkan natural runs dan menjaga invariant stack $|A| > |B| + |C|$, $|B| > |C|$ sehingga mencapai $\Theta(n)$ pada input terurut dan $O(n \log n)$ di worst-case.

---

## 2. Visualisasi TimSort Natural Runs

```mermaid
flowchart LR
    I["Input: [1, 3, 5 | 9, 6, 2 | 4, 8]"] --> R["Deteksi Run: [1,3,5], Reverse [2,6,9], [4,8]"]
    R --> M["Stack Merge Terjaga (Stabil)"]
    M --> O["Output Terurut Stabil"]
```

---

## 3. Implementasi & verifikasi

Project Maven mandiri tersedia di [kode/pom.xml](kode/pom.xml):
- [SortingAlgorithms.java](kode/src/main/java/com/handbook/dsa/m07/SortingAlgorithms.java): `insertionSort`, `mergeSort`, `miniTimSort`, dan `countInversions`.
- [MergeTimSortTest.java](kode/src/test/java/com/handbook/dsa/m07/MergeTimSortTest.java): uji stabilitas `record Item(key, originalIndex)` dan oracle `Arrays.sort`.

> [!IMPORTANT]
> **Di dunia nyata:** Ketika mengurutkan objek `record` atau entitas bisnis multi-kolom berurutan di Java (misalnya urutkan berdasarkan tanggal lalu nama), stabilitas TimSort menjamin urutan langkah sebelumnya tidak rusak.

> [!WARNING]
> **Jebakan:** Menggunakan `Comparator` yang tidak konsisten dengan transitivity (misalnya `a.score() - b.score()` yang bisa integer overflow pada angka negatif besar)—di TimSort JDK, pelanggaran kontrak `Comparator` akan melempar `IllegalArgumentException: Comparison method violates its general contract!`. Selalu pakai `Integer.compare(a, b)`.

---

## Latihan

1. **Teori:** Buktikan mengapa syarat stack $|A| > |B| + |C|$ membuat panjang run tumbuh setidaknya secepat deret Fibonacci.
2. **Implementasi:** Tambahkan binary insertion sort ke `insertionSort` untuk mengurangi jumlah perbandingan `Comparator.compare` saat biaya perbandingan mahal.
3. **Verifikasi:** Jalankan `.\mvnw.cmd -B test` di folder `kode/`.

---

## Ringkasan

**Solusi latihan:** [Lihat pembahasan](solusi/README.md).

- Insertion Sort optimal untuk $n \le 16$ dan run pendek.
- Merge Sort stabil menjamin $\Theta(n \log n)$ dengan scratch buffer tunggal $O(n)$.
- TimSort memanfaatkan natural runs yang ada di data nyata dan merupakan tulang punggung `Arrays.sort(Object[])` di Java 25.

---

← [06 · Cache locality, memory pooling & constant factor](../../bagian-1-memori-dan-struktur-linear/06-cache-locality-dan-constant-factor/README.md) · [Bagian II](../README.md) · [Silabus](../../../SILABUS.md) · [08 · Quicksort, Hoare/Lomuto partition & randomized analysis](../08-quicksort-dan-randomized-analysis/README.md) →
