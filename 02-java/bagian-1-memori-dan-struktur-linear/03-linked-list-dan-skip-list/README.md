# Modul 03 · Linked list & probabilistic skip list

> **Track:** Java (Java 25 / Maven) · **Bagian I:** Memori & struktur data linear · **Estimasi:** ±4 jam · **Prasyarat:** F05 · Probabilitas diskrit & M01 · Model memori runtime.

Linked list memberi penghapusan $O(1)$ bila referensi node diketahui, namun pencarian elemennya $\Theta(n)$ dan memicu pointer chasing berat. **Skip List** menambahkan jalur ekspres probabilistik di atas linked list terurut untuk mencapai pencarian, mutasi, dan range query $O(\log n)$ ekspektasi. `ConcurrentSkipListMap` adalah implementasi concurrent dari keluarga struktur ini; sifat concurrent tersebut bukan jaminan otomatis dari skip list dasar.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Mengimplementasikan Doubly Linked List dengan sentinel node `head`/`tail`.
2. Membuktikan ekspektasi tinggi dan langkah pencarian $O(\log n)$ Skip List ($p = 1/2$) beserta batas probabilitas tinggi.
3. Membuktikan Floyd Cycle Detection serta membandingkan `java.util.LinkedList` dan `ConcurrentSkipListMap`.

---

## 1. Analisis matematis Skip List & Floyd Cycle Detection

Dengan promosi koin adil $p = 1/2$, peluang sebuah elemen mencapai level $\ge L$ adalah $(1/2)^{L-1}$. Melalui Union Bound atas seluruh $n$ elemen:

$$
\Pr\{\text{height} > c \log_2 n\} \le n \cdot \left(\frac{1}{2}\right)^{c \log_2 n} = \frac{1}{n^{c-1}}
$$

Sehingga tinggi maksimum hampir pasti $O(\log n)$ dan ekspektasi jumlah langkah per level terbatas $1/p = 2$, menghasilkan kompleksitas pencarian ekspektasi $O(\log n)$.

Pada **Floyd Cycle Detection**, ketika `slow` ($k$ langkah) dan `fast` ($2k$ langkah) bertemu di dalam siklus berpanjang $\lambda$ sejauh $d$ dari titik masuk $\mu$, maka $k = m\lambda \implies \mu = m\lambda - d$. Memajukan satu pointer dari `head` dan satu pointer dari titik temu masing-masing $\mu$ langkah mempertemukan keduanya tepat di pintu masuk siklus.

---

## 2. Visualisasi lapisan Skip List

```mermaid
flowchart LR
    subgraph L2["Level 2"]
        H2["Head"] --> N20_2["20"] --> NIL2["null"]
    end
    subgraph L1["Level 1"]
        H1["Head"] --> N10_1["10"] --> N20_1["20"] --> N40_1["40"] --> NIL1["null"]
    end
    subgraph L0["Level 0"]
        H0["Head"] --> N10["10"] --> N20["20"] --> N30["30"] --> N40["40"] --> NIL0["null"]
    end
```

---

## 3. Implementasi & verifikasi

Project Maven mandiri tersedia di [kode/pom.xml](kode/pom.xml):
- [DoublyLinkedList.java](kode/src/main/java/com/handbook/dsa/m03/DoublyLinkedList.java) & [SkipList.java](kode/src/main/java/com/handbook/dsa/m03/SkipList.java): keduanya dilengkapi `assertInvariants()`.
- [FloydCycleDetector.java](kode/src/main/java/com/handbook/dsa/m03/FloydCycleDetector.java) & [LinkedSkipTest.java](kode/src/test/java/com/handbook/dsa/m03/LinkedSkipTest.java): fuzz test 3.000 operasi melawan `TreeMap<Integer, Integer>` dan verifikasi langkah logaritmik pada $n=4096$.

**Perbandingan di JDK 25:** `java.util.LinkedList` hampir selalu kalah dari `ArrayDeque` untuk antrean dan `ArrayList` untuk daftar, sedangkan [`ConcurrentSkipListMap`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/ConcurrentSkipListMap.html) menyediakan operasi `NavigableMap` concurrent berbasis Skip List. Jaminan progress harus dirujuk ke dokumentasi dan implementasi spesifik, bukan disimpulkan dari nama struktur.

> [!IMPORTANT]
> **Di dunia nyata:** Gunakan `ConcurrentSkipListMap` ketika Anda membutuhkan `NavigableMap` terurut (`subMap`, `ceilingKey`) yang mendukung operasi concurrent; periksa kontrak API untuk kebutuhan progress dan konsistensi aplikasi Anda.

> [!WARNING]
> **Jebakan:** Menggunakan `java.util.LinkedList.get(i)` di dalam loop `for (int i = 0; i < list.size(); i++)`—setiap `.get(i)` berjalan $\Theta(n)$, menjadikan loop totalnya $\Theta(n^2)$!

---

## Latihan

1. **Teori:** Berapa ekspektasi total node pointer di seluruh level Skip List berukuran $n$ untuk $p = 1/2$?
2. **Implementasi:** Tambahkan `floorKey(K key)` (kunci terbesar $\le key$) pada `SkipList` dalam $O(\log n)$ ekspektasi.
3. **Verifikasi:** Jalankan `.\mvnw.cmd -B test` di folder `kode/`.

---

## Ringkasan

**Solusi latihan:** [Lihat pembahasan](solusi/README.md).

- Sentinel `head`/`tail` menyederhanakan Doubly Linked List dan dipakai pada LRU cache $O(1)$.
- Skip List mencapai $O(\log n)$ ekspektasi dengan logika lebih sederhana untuk konkurensi daripada Red-Black Tree.
- Floyd Cycle Detection menemukan awal siklus dalam $O(n)$ waktu dan $O(1)$ memori.

---

← [02 · Dynamic array & bukti amortized resizing](../02-dynamic-array-dan-amortized-resizing/README.md) · [Bagian I](../README.md) · [Silabus](../../../SILABUS.md) · [04 · Stack, queue, circular deque & monotonic structures](../04-stack-queue-deque-dan-monotonic/README.md) →
