# Modul 09 · Binary heap, d-ary heap, Fibonacci heap & heapsort

> **Track:** C# (C# 14 / .NET 10) · **Bagian II:** Sorting & order statistics · **Estimasi:** ±4 jam · **Prasyarat:** F03 · Deret & M06 · Cache locality.

Priority queue menopang berbagai algoritma inti seperti Dijkstra, Prim, K-way merge, dan penjadwalan task. Implementasi terbaik berbasis array adalah **d-ary Heap** (termasuk Binary Heap saat $d=2$ dan Quad Heap saat $d=4$ seperti pada `PriorityQueue<TElement, TPriority>` .NET 10). Modul ini membuktikan batas linear $O(n)$ Build-Heap, menganalisis trade-off $d$-ary vs Fibonacci Heap, dan menyediakan `IndexedMinHeap` dengan `DecreaseKey` $O(\log n)$.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan mengapa konstruksi `BuildHeap` bottom-up berjalan dalam $O(n)$ bukan $O(n \log n)$.
2. Menganalisis trade-off `Push` $O(\log_d n)$ vs `PopMin` $O(d \log_d n)$ dan keuntungan cache locality pada $d = 4$.
3. Mengimplementasikan `DaryMinHeap<T>`, `IndexedMinHeap` (dengan `DecreaseKey`), dan in-place `HeapSort`.

---

## 1. Pembuktian formal Build-Heap $O(n)$

Sebuah binary heap berisi $n$ elemen memiliki tinggi $\lfloor \log_2 n \rfloor$ dan paling banyak $\lceil n / 2^{h+1} \rceil$ node pada ketinggian $h$ (diukur dari daun). Setiap node pada ketinggian $h$ melakukan maksimal $h$ langkah `SiftDown`, sehingga total biaya Build-Heap:

$$
T(n) \le \sum_{h=0}^{\lfloor \log_2 n \rfloor} \left\lceil \frac{n}{2^{h+1}} \right\rceil O(h) \le O\!\left(n \sum_{h=0}^{\infty} \frac{h}{2^{h+1}}\right)
$$

Karena turunan deret geometri $\sum_{h=0}^{\infty} h x^h = \frac{x}{(1-x)^2}$ bernilai $\frac{1/2}{(1 - 1/2)^2} = 2$ untuk $x = 1/2$, maka:

$$
T(n) = O(n)
$$

**Catatan Fibonacci Heap:** Fibonacci Heap mencapai $O(1)$ amortized untuk `Push` dan `DecreaseKey` (terbukti via Potential Method $\Phi(H) = t(H) + 2m(H)$) sehingga memberi batas teoretis Dijkstra $O(E + V \log V)$, namun memiliki constant factor pointer chasing besar sehingga di praktik CPU modern, Binary/4-ary Heap hampir selalu lebih cepat.

---

## 2. Visualisasi 4-ary Heap dalam array kontigu

```mermaid
flowchart TD
    R["Index 0 (Root)"] --> C1["Index 1"]
    R --> C2["Index 2"]
    R --> C3["Index 3"]
    R --> C4["Index 4"]
```

Anak dari node ke-$i$ berada tepat di indeks $d \cdot i + 1$ hingga $d \cdot i + d$ secara bersebelahan dalam **1 cache line 64 byte** saat $d = 4$!

---

## 3. Implementasi & verifikasi

Project mandiri tersedia di [kode/HeapPriorityLab.slnx](kode/HeapPriorityLab.slnx):
- [DaryMinHeap.cs](kode/src/HeapPriorityLab/DaryMinHeap.cs): `DaryMinHeap<T>` ($d = 4$ default) dengan `BuildHeap` $O(n)$ dan `AssertInvariants()`.
- [IndexedMinHeap.cs](kode/src/HeapPriorityLab/IndexedMinHeap.cs): `IndexedMinHeap` (`PushOrDecrease` $O(\log n)$) serta `HeapSort.SortInPlace` ($O(1)$ ruang tambahan).
- [HeapPriorityTests.cs](kode/tests/HeapPriorityLab.Tests/HeapPriorityTests.cs): fuzz test 4.000 operasi melawan `PriorityQueue<int, int>` untuk $d = 2$ dan $d = 4$, serta uji `DecreaseKey`.

> [!IMPORTANT]
> **Di dunia nyata:** `PriorityQueue<TElement, TPriority>` di .NET 10 menggunakan **4-ary Min-Heap** dan menyediakan konstruktor `new PriorityQueue(items)` yang menjalankan `BuildHeap` $O(n)$ sekali jalan.

> [!WARNING]
> **Jebakan:** Menggunakan `HeapSort` ketika stabilitas urutan diperlukan atau ketika input besar sudah hampir terurut—`HeapSort` tidak stabil dan selalu melakukan $\Theta(n \log n)$ perbandingan dengan akses lompatan indeks yang kurang cache-friendly dibanding Quicksort.

---

## Latihan

[Pembahasan dan solusi bekerja](solusi/README.md).

1. **Teori:** Turunkan kompleksitas `Push` dan `PopMin` pada $d$-ary Heap sebagai fungsi dari $d$ dan $n$. Nilai $d$ berapa yang optimal bila rasio `DecreaseKey` jauh lebih sering daripada `PopMin` (seperti di Dijkstra graf padat $E \approx V^2$)?
2. **Implementasi:** Tambahkan metode `EnqueueDequeue(T item)` pada `DaryMinHeap<T>` yang menukar root dan memanggil `SiftDown(0)` sekali jalan (lebih cepat daripada `Push` + `PopMin`).
3. **Verifikasi:** Jalankan `dotnet test -c Release` di folder `kode/`.

---

## Ringkasan

- `BuildHeap` bottom-up berjalan dalam $\Theta(n)$ karena mayoritas node berada di dekat daun.
- 4-ary Heap ($d=4$) memangkas tinggi pohon menjadi $\log_4 n$ dan memadatkan seluruh anak node dalam satu cache line.
- `IndexedMinHeap` adalah fondasi penting untuk algoritma graf Dijkstra dan Prim di Bagian V.

---

← [08 · Quicksort, Hoare/Lomuto partition & randomized analysis](../08-quicksort-dan-randomized-analysis/README.md) · [Bagian II](../README.md) · [Silabus](../../../SILABUS.md) · [10 · Decision tree lower bound & linear-time sorting](../10-lower-bound-dan-linear-time-sorting/README.md) →
