# Modul 07 · Insertion sort, merge sort & hibrida Timsort

> **Track:** C# (C# 14 / .NET 10) · **Bagian II:** Sorting & order statistics · **Estimasi:** ±3 jam · **Prasyarat:** F02 · Loop invariant & F04 · Master Theorem.

Algoritma sorting di library standar modern bukan sekadar satu metode tunggal, melainkan hibrida cerdas. Insertion Sort sangat cepat pada array kecil atau hampir terurut, Merge Sort menjamin worst-case $\Theta(n \log n)$ yang stabil, dan **Timsort** menggabungkan keduanya dengan memanfaatkan natural runs yang sudah terurut pada data dunia nyata.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan kebenaran Insertion Sort dengan Loop Invariant dan kompleksitas Merge Sort via Master Theorem.
2. Menjelaskan syarat stabilitas sorting dan mengimplementasikan Merge Sort dengan scratch buffer $O(n)$ tunggal.
3. Mengimplementasikan Mini-Timsort dengan deteksi natural runs (termasuk strict descending reversal) serta menghitung inversi array dalam $O(n \log n)$.

---

## 1. Analisis matematis

- **Insertion Sort:** Loop Invariant pada F02 membuktikan kebenaran penuhnya. Pada input terurut menaik, inner loop hanya mengevaluasi $1$ perbandingan per elemen sehingga berjalan dalam $\Theta(n)$; pada input terurut terbalik, jumlah pergeseran adalah $\sum_{j=1}^{n-1} j = \frac{n(n-1)}{2} = \Theta(n^2)$.
- **Merge Sort:** Memecah array menjadi dua bagian berukuran $\lfloor n/2 \rfloor$ dan $\lceil n/2 \rceil$, lalu menggabungkan dalam waktu linear $\Theta(n)$:

$$
T(n) = 2\,T\!\left(\frac{n}{2}\right) + \Theta(n) \implies T(n) = \Theta(n \log n) \quad (\text{Master Theorem Kasus 2})
$$

- **Timsort:** Mendeteksi segmen monoton yang sudah ada (natural runs). Jika segmen berupa descending ketat (`a > b > c`), segmen dibalik in-place agar tidak merusak stabilitas elemen setara. Stack invariant menjaga panjang tiga run teratas memenuhi $|A| > |B| + |C|$ dan $|B| > |C|$ sehingga jumlah merge tetap $O(n \log n)$ worst-case dan $\Theta(n)$ pada data terurut.

---

## 2. Visualisasi pohon rekursi Merge Sort

```mermaid
flowchart TD
    A["Array (n elemen)"] --> B["Kiri (n/2)"]
    A --> C["Kanan (n/2)"]
    B --> D["Insertion Sort jika n <= 16"]
    C --> E["Insertion Sort jika n <= 16"]
    D --> F["Merge stabil O(n) -> Terurut"]
    E --> F
```

---

## 3. Implementasi & verifikasi

Project mandiri tersedia di [kode/MergeTimSortLab.slnx](kode/MergeTimSortLab.slnx):
- [SortingAlgorithms.cs](kode/src/MergeTimSortLab/SortingAlgorithms.cs): `InsertionSort`, `MergeSort` (1 scratch buffer), `MiniTimSort`, dan `CountInversions`.
- [MergeTimSortTests.cs](kode/tests/MergeTimSortLab.Tests/MergeTimSortTests.cs): menguji stabilitas `(Key, OriginalIndex)`, kesamaan dengan `Array.Sort` pada berbagai pola input, dan `CountInversions` melawan brute force.

> [!IMPORTANT]
> **Di dunia nyata:** Di .NET, `Array.Sort` memakai Introsort (tidak stabil), sedangkan LINQ `.OrderBy()` memakai algoritma stable sorting berbasis Merge/Timsort agar urutan asli entri dengan kunci sama tetap terjaga.

> [!WARNING]
> **Jebakan:** Menggunakan `cmp(scratch[i], span[j]) < 0` (tanpa tanda `=`) saat langkah merge—ini membuat elemen kanan didahulukan ketika nilainya sama sehingga merusak stabilitas Merge Sort!

---

## Latihan

[Pembahasan dan solusi bekerja](solusi/README.md).

1. **Teori:** Berapa jumlah maksimum inversi pada array berukuran $n$ dan pola input apa yang mencapainya?
2. **Implementasi:** Tambahkan optimasi **galloping mode** (binary search batas penyisipan run) saat satu run memenangkan perbandingan beruntun $\ge 7$ kali pada `MergeRuns`.
3. **Verifikasi:** Jalankan `dotnet test -c Release` di folder `kode/`.

---

## Ringkasan

- Insertion Sort unggul untuk $n \le 16$ dan input hampir terurut ($\Theta(n)$).
- Merge Sort menjamin $\Theta(n \log n)$ stabil di worst-case dengan biaya memori tambahan $\Theta(n)$.
- Timsort memanfaatkan natural runs agar mencapai $\Theta(n)$ pada data terurut/terbalik sekaligus tetap $\Theta(n \log n)$ di worst-case.

---

← [06 · Cache locality, memory pooling & constant factor](../../bagian-1-memori-dan-struktur-linear/06-cache-locality-dan-constant-factor/README.md) · [Bagian II](../README.md) · [Silabus](../../../SILABUS.md) · [08 · Quicksort, Hoare/Lomuto partition & randomized analysis](../08-quicksort-dan-randomized-analysis/README.md) →
