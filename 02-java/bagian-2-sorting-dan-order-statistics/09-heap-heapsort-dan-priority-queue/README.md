# Modul 09 · Binary heap, d-ary heap, Fibonacci heap & heapsort

> **Track:** Java (Java 25 / Maven) · **Bagian II:** Sorting & order statistics · **Estimasi:** ±4 jam · **Prasyarat:** F03 · Deret & M06 · Cache locality.

`java.util.PriorityQueue` memakai array kontigu Binary Min-Heap ($d = 2$) dengan konstruksi `heapify` $O(n)$, tetapi sering terhambat karena tidak menyediakan operasi `decreaseKey` $O(\log n)$ (untuk keperluan itu kita sudah membangun `IndexedBinaryHeap` pada Capstone Routing Engine M1). Modul ini membuktikan batas linear Build-Heap $O(n)$ dan menganalisis trade-off $d$-ary vs Fibonacci Heap.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan konstruksi `buildHeap` bottom-up berjalan dalam $O(n)$ menggunakan turunan deret geometri.
2. Menganalisis trade-off $d$-ary Heap (`push` $O(\log_d n)$, `popMin` $O(d \log_d n)$) dan konsep Fibonacci Heap.
3. Mengimplementasikan `DaryMinHeap<E>` ($d=2, 4$) dan in-place `HeapSort`.

---

## 1. Pembuktian Build-Heap $O(n)$ & Konsep Fibonacci Heap

Jumlah node pada ketinggian $h$ di heap berukuran $n$ maksimal $\lceil n / 2^{h+1} \rceil$, sehingga total biaya `siftDown` pada `buildHeap`:

$$
T(n) \le \sum_{h=0}^{\lfloor \log_2 n \rfloor} \left\lceil \frac{n}{2^{h+1}} \right\rceil O(h) \le O\!\left(n \sum_{h=0}^{\infty} \frac{h}{2^{h+1}}\right) = O(n)
$$

Sementara itu, **Fibonacci Heap** mendukung `push` dan `decreaseKey` dalam $O(1)$ amortized (terbukti lewat Potential Method $\Phi(H) = t(H) + 2m(H)$, di mana $t$ adalah jumlah pohon di root list dan $m$ adalah jumlah marked node), namun overhead pointer-nya jauh lebih mahal daripada primitive array heap pada CPU modern.

---

## 2. Visualisasi Binary Heap vs 4-ary Heap

```mermaid
flowchart TD
    R["Index 0"] --> C1["Index 1"]
    R --> C2["Index 2"]
    R --> C3["Index 3"]
    R --> C4["Index 4"]
```

---

## 3. Implementasi & verifikasi

Project Maven mandiri tersedia di [kode/pom.xml](kode/pom.xml):
- [DaryMinHeap.java](kode/src/main/java/com/handbook/dsa/m09/DaryMinHeap.java) & [HeapSort.java](kode/src/main/java/com/handbook/dsa/m09/HeapSort.java).
- [HeapPriorityTest.java](kode/src/test/java/com/handbook/dsa/m09/HeapPriorityTest.java): fuzz 4.000 operasi melawan `java.util.PriorityQueue<Integer>`.

> [!IMPORTANT]
> **Di dunia nyata:** `java.util.PriorityQueue.remove(Object)` berjalan dalam $\Theta(n)$ karena mencari objek secara linear! Jika algoritma graf membutuhkan pembatalan atau pembaruan prioritas simpul, selalu gunakan Indexed Heap (`pos[vertex]`) atau teknik lazy-deletion.

> [!WARNING]
> **Jebakan:** Menggunakan `new PriorityQueue<>(collection)` dengan ekspektasi iterator `for (var x : pq)` akan mengeluarkan elemen secara terurut—iterator `PriorityQueue` menelusuri backing array **apa adanya** (tidak terurut); hanya `poll()` yang mengeluarkan elemen terurut!

---

## Latihan

1. **Teori:** Berapa tinggi tepat sebuah 4-ary heap berisi $1.000.000$ elemen?
2. **Implementasi:** Tambahkan `replaceRoot(E item)` yang menukar root dan memanggil `siftDown(0)` dalam satu lintasan.
3. **Verifikasi:** Jalankan `.\mvnw.cmd -B test` di folder `kode/`.

---

## Ringkasan

**Solusi latihan:** [Lihat pembahasan](solusi/README.md).

- `buildHeap` bottom-up berjalan dalam $\Theta(n)$ waktu.
- $d$-ary Heap ($d=4$) menukar sedikit lebih banyak perbandingan saat `popMin` demi tinggi pohon separuhnya dan cache locality lebih baik.
- `PriorityQueue` Java tidak memiliki `decreaseKey` $O(\log n)$ bawaan dan iterator-nya tidak terurut.

---

← [08 · Quicksort, Hoare/Lomuto partition & randomized analysis](../08-quicksort-dan-randomized-analysis/README.md) · [Bagian II](../README.md) · [Silabus](../../../SILABUS.md) · [10 · Decision tree lower bound & linear-time sorting](../10-lower-bound-dan-linear-time-sorting/README.md) →
