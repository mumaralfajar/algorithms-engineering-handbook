# Modul 08 · Quicksort, Hoare/Lomuto partition & randomized analysis

> **Track:** C# (C# 14 / .NET 10) · **Bagian II:** Sorting & order statistics · **Estimasi:** ±4 jam · **Prasyarat:** F05 · Probabilitas diskrit & M07 · Insertion/Merge Sort.

Quicksort bekerja in-place dengan $O(1)$ alokasi tambahan (di luar stack rekursi) dan cache locality sangat tinggi, menjadikannya basis utama `Array.Sort` di .NET. Namun tanpa pemilihan pivot acak, 3-way partition, atau batas kedalaman Introsort, Quicksort dapat jatuh ke $\Theta(n^2)$. Modul ini membuktikan ekspektasi $O(n \log n)$ gaya CLRS dan mengimplementasikan empat variannya.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan kebenaran partisi Lomuto dan Hoare menggunakan Loop Invariant.
2. Membuktikan ekspektasi jumlah perbandingan Quicksort $O(n \log n)$ memakai Indicator Random Variables.
3. Mengimplementasikan 3-Way Quicksort (Dutch National Flag) dan Introsort yang dipakai `.NET Array.Sort`.

---

## 1. Analisis matematis Randomized Quicksort

Anggap input ditetapkan sebelum random bits algoritma diketahui dan pivot dipilih secara acak seragam pada setiap partisi. Misalkan array terurut akhirnya adalah $z_1 < z_2 < \dots < z_n$. Definisikan $X_{ij} = I\{z_i \text{ dibandingkan dengan } z_j\}$. Dua elemen $z_i$ dan $z_j$ dibandingkan **maksimal 1 kali** (hanya jika salah satunya dipilih menjadi pivot pertama di antara himpunan $Z_{ij} = \{z_i, z_{i+1}, \dots, z_j\}$). Karena setiap elemen di $Z_{ij}$ berpeluang sama menjadi pivot pertama:

$$
\Pr\{z_i \text{ dibandingkan } z_j\} = \frac{2}{j - i + 1}
$$

Dengan Linearity of Expectation (F05):

$$
E[X] = \sum_{i=1}^{n-1} \sum_{j=i+1}^{n} \frac{2}{j - i + 1} = \sum_{i=1}^{n-1} \sum_{k=1}^{n-i} \frac{2}{k + 1} < 2n \sum_{k=1}^{n} \frac{1}{k} = 2n H_n = \Theta(n \log n)
$$

---

## 2. Visualisasi 3-Way Partition (Dutch National Flag)

```mermaid
flowchart LR
    P["Array[lo..hi] dengan pivot v"] --> LT["[lo..lt-1]: < v"]
    P --> EQ["[lt..gt]: == v (final!)"]
    P --> GT["[gt+1..hi]: > v"]
```

Pada input dengan banyak duplikat, partisi Lomuto membuang-buang waktu menyortir elemen bernilai sama berulang kali, sedangkan 3-way partition membuang seluruh blok `[lt..gt]` sekali jalan sehingga mencapai $\Theta(n)$.

---

## 3. Implementasi & verifikasi

Project mandiri tersedia di [kode/QuickIntroSortLab.slnx](kode/QuickIntroSortLab.slnx):
- [QuickSortVariants.cs](kode/src/QuickIntroSortLab/QuickSortVariants.cs): `QuickSortLomuto`, `QuickSortHoare`, `QuickSort3Way`, dan `IntroSort` (median-of-three + fallback Heapsort pada depth limit $2\lfloor \log_2 n \rfloor$ + Insertion Sort cutoff).
- [QuickIntroSortTests.cs](kode/tests/QuickIntroSortLab.Tests/QuickIntroSortTests.cs): uji differential oracle melawan `Array.Sort` serta verifikasi `QuickSort3Way` melakukan $< n$ perbandingan pada 5.000 elemen duplikat.

> [!IMPORTANT]
> **Di dunia nyata:** `Array.Sort` di .NET memakai Introsort (Quicksort + Heapsort + Insertion Sort) karena menjamin $O(n \log n)$ worst-case tanpa alokasi heap tambahan. Selalu lakukan tail-call recursion pada partisi yang lebih kecil agar kedalaman stack selalu $O(\log n)$.

> [!WARNING]
> **Jebakan:** Menggunakan Hoare partition lalu memanggil rekursi `HoareSort(lo, split - 1)` alih-alih `HoareSort(lo, split)`—indeks `split` di Hoare **belum** tentu menempatkan pivot di posisi akhir, sehingga melewatkan `split` menghilangkan satu elemen dari pengurutan!

---

## Latihan

[Pembahasan dan solusi bekerja](solusi/README.md).

1. **Teori:** Mengapa partisi Hoare melakukan sekitar $3\times$ lebih sedikit pertukaran (swap) dibanding partisi Lomuto pada array acak?
2. **Implementasi:** Ubah `IntroSort` menjadi generik `IntroSort<T>(Span<T>, Comparison<T>)` dan verifikasi pada tipe `struct`.
3. **Verifikasi:** Jalankan `dotnet test -c Release` di folder `kode/`.

---

## Ringkasan

- Untuk setiap input tetap, Randomized Quicksort memiliki ekspektasi $O(n \log n)$ perbandingan atas randomisasi pivot; jaminan ini mengasumsikan input tidak beradaptasi terhadap random bits.
- 3-Way Quicksort memangkas input berduplikat tinggi menjadi $\Theta(n)$.
- Introsort menggabungkan kecepatan Quicksort, jaminan worst-case Heapsort, dan efisiensi Insertion Sort untuk subarray kecil.

---

← [07 · Insertion sort, merge sort & hibrida Timsort](../07-insertion-merge-dan-timsort/README.md) · [Bagian II](../README.md) · [Silabus](../../../SILABUS.md) · [09 · Binary heap, d-ary heap, Fibonacci heap & heapsort](../09-heap-heapsort-dan-priority-queue/README.md) →
