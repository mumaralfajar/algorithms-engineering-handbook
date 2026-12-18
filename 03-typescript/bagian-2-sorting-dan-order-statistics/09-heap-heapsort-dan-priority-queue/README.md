# Modul 09 · Binary heap, d-ary heap, Fibonacci heap & heapsort

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian II:** Sorting & order statistics · **Estimasi:** ±4 jam
> **Prasyarat:** M07 (sorting) dan M08 (perbandingan).

JavaScript dan TypeScript tidak menyediakan Priority Queue di pustaka standar. Membangun heap di atas array kontigu memberi akses $O(\log n)$ untuk antrean prioritas, $O(n \log n)$ terburuk in-place pada Heapsort, serta fondasi algoritma graf seperti Dijkstra dan Prim lewat Indexed Priority Queue.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan bahwa Build-Heap bottom-up berbiaya $\Theta(n)$, bukan $O(n \log n)$.
2. Mengimplementasikan Heapsort in-place serta $d$-ary Heap dan menganalisis trade-off jumlah cabang $d$.
3. Membangun Indexed Priority Queue berbasis `Int32Array` dengan operasi `decreaseKey` dalam $O(\log n)$.

---

## 1. Bukti build-heap $\Theta(n)$

Dalam heap biner dengan $n$ node, terdapat paling banyak $\lceil n / 2^{h+1} \rceil$ node pada ketinggian $h$. Karena operasi `siftDown` dari ketinggian $h$ memerlukan paling banyak $h$ langkah:

$$
T_{\text{build}}(n) \le \sum_{h=0}^{\lfloor \log_2 n \rfloor} \left\lceil \frac{n}{2^{h+1}} \right\rceil O(h) = O\!\left(n \sum_{h=0}^{\infty} \frac{h}{2^h}\right) = O(2n) = \Theta(n)
$$

Deret tak hingga $\sum_{h=0}^{\infty} h x^h = \frac{x}{(1 - x)^2}$ untuk $x = 1/2$ bernilai tepat $2$, membuktikan Build-Heap linear.

---

## 2. $d$-ary heap, Fibonacci heap & indexed priority queue

- **$d$-ary Heap:** Mengganti 2 anak per node menjadi $d$ anak mengurangi tinggi pohon menjadi $\log_d n$, mempercepat `push` dan `decreaseKey` menjadi $O(\log_d n)$, namun memperlambat `pop` menjadi $O(d \log_d n)$ karena harus membandingkan $d$ anak. Untuk $d = 4$, seluruh 4 anak sering muat dalam 1 cache line.
- **Fibonacci Heap:** Menawarkan `insert` dan `decreaseKey` dalam $O(1)$ amortized serta `extractMin` dalam $O(\log n)$ amortized menggunakan pohon malas dan cascading cuts; secara teoretis mempercepat Dijkstra menjadi $O(E + V \log V)$, namun di praktik jarang mengalahkan $4$-ary Heap karena overhead pointer.
- **Indexed Priority Queue:** Menyimpan peta balik `keyToPos` sehingga posisi sebuah ID di dalam heap dapat ditemukan dalam $O(1)$ saat `decreaseKey` dipanggil.

```mermaid
flowchart LR
    ID["ID Node"] --> MAP["keyToPos[ID] dalam O(1)"]
    MAP --> POS["Posisi di Heap"]
    POS --> UP["siftUp O(log n) saat decreaseKey"]
```

---

## Implementasi & verifikasi

Implementasi tersedia pada project mandiri [kode/package.json](kode/package.json):
- [kode/src/binaryHeap.ts](kode/src/binaryHeap.ts): `heapSort` in-place.
- [kode/src/dAryHeap.ts](kode/src/dAryHeap.ts): `DAryMinHeap<T>` untuk arity $d \ge 2$ beserta `assertInvariants()`.
- [kode/src/indexedMinHeap.ts](kode/src/indexedMinHeap.ts): `IndexedMinHeap` berbasis `Int32Array` dengan `pushOrDecrease`, `decreaseKey`, `popMin`, dan `assertInvariants()`.
- [kode/tests/heapPriority.test.ts](kode/tests/heapPriority.test.ts): uji `heapSort`, 3.000 operasi fuzz oracle `DAryMinHeap` ($d = 2, 4, 8$), dan 3.000 operasi fuzz oracle `IndexedMinHeap`.

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

> [!IMPORTANT]
> **Di dunia nyata:** Timer scheduler di runtime Node.js, penjadwalan tugas event-driven, dan algoritma shortest-path Dijkstra/A* bergantung pada Binary atau $4$-ary Min-Heap karena operasi puncak selalu terikat $O(\log n)$.

> [!WARNING]
> **Jebakan:** Mengimplementasikan priority queue sederhana di TypeScript dengan memanggil `array.sort()` setiap kali `push` mengubah kompleksitas algoritma graf atau K-way merge menjadi $\Theta(n^2 \log n)$.

---

## Latihan

> Pembahasan lengkap: [solusi latihan](solusi/README.md).

1. Hitung nilai $d$ optimal untuk $d$-ary heap ketika sebuah algoritma melakukan $m$ kali `decreaseKey` dan $n$ kali `pop` pada graf padat ($m = \Theta(n^2)$).
2. Tambahkan metode `remove(id)` dalam $O(\log n)$ pada `IndexedMinHeap` (dengan menggeser elemen terakhir heap lalu memanggil `siftUp` atau `siftDown`).

---

## Ringkasan

- Bottom-up `buildHeap` berbiaya $\Theta(n)$ karena sebagian besar node berada dekat daun dan membutuhkan sedikit sift.
- D-ary heap menukar kedalaman dengan banyaknya anak yang diperiksa saat `pop`; pilih aritas berdasarkan rasio jenis operasi.
- Indexed priority queue menjaga peta `id` ke indeks agar perubahan prioritas dan penghapusan tetap $O(\log n)$.

← [08 · Quicksort, Hoare/Lomuto partition & randomized analysis](../08-quicksort-dan-randomized-analysis/README.md) · [Bagian II](../README.md) · [Silabus](../../../SILABUS.md) · [10 · Decision tree lower bound & linear-time sorting](../10-lower-bound-dan-linear-time-sorting/README.md) →
