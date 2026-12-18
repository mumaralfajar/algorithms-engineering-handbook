# Modul 03 · Linked list & probabilistic skip list

> **Track:** C# (C# 14 / .NET 10) · **Bagian I:** Memori & struktur data linear · **Estimasi:** ±4 jam · **Prasyarat:** F05 · Probabilitas diskrit & M01 · Model memori runtime.

Linked list menawarkan penyisipan dan penghapusan $O(1)$ saat pointer node sudah diketahui, tetapi menderita pencarian linear $O(n)$ dan cache miss pointer chasing. **Skip List**—struktur data probabilistik yang dipakai oleh Redis `Sorted Set` dan MemTable LSM-Tree—menambahkan jalur ekspres acak bertingkat di atas linked list terurut sehingga pencarian, penyisipan, dan range query berjalan dalam $O(\log n)$ ekspektasi tanpa kompleksitas rotasi pohon seimbang.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Mengimplementasikan Doubly Linked List dengan sentinel node sehingga operasi mutasi bebas percabangan null.
2. Membuktikan ekspektasi tinggi $O(\log n)$ dan langkah pencarian $O(\log n)$ pada Skip List menggunakan analisis probabilitas F05.
3. Membuktikan kebenaran Floyd Cycle Detection (Tortoise & Hare) dan membandingkan Skip List dengan `LinkedList<T>`.

---

## 1. Analisis matematis Skip List & Floyd Cycle Detection

### A. Ekspektasi tinggi dan pencarian Skip List ($p = 1/2$)

Setiap elemen pada level 0 dipromosikan ke level berikutnya dengan melempar koin adil ($p = 1/2$).
- Peluang sebuah node mencapai level $\ge L$ adalah $(1/2)^{L-1}$.
- Jumlah ekspektasi node di level $L$ adalah $n / 2^{L-1}$. Pada $L = \log_2 n + 1$, ekspektasi jumlah node hanya $1$.
- **Batas probabilitas tinggi:** Peluang ada *minimal satu* dari $n$ node memiliki tinggi $> c \log_2 n$ (via Union Bound):

$$
\Pr\{\text{height} > c \log_2 n\} \le n \cdot \left(\frac{1}{2}\right)^{c \log_2 n} = \frac{n}{n^c} = \frac{1}{n^{c-1}}
$$

Untuk $c = 3$, tinggi Skip List terjamin $\le 3 \log_2 n$ dengan probabilitas $\ge 1 - 1/n^2$. Penelusuran mundur dari target ke atas menunjukkan jumlah langkah maju ekspektasi per level dibatasi $1/p = 2$, sehingga total waktu pencarian adalah $O(\log n)$ ekspektasi.

### B. Bukti Floyd Cycle Detection

Misalkan jarak dari `head` ke titik masuk siklus adalah $\mu$ dan panjang siklus adalah $\lambda$. Ketika `slow` berjalan $k$ langkah dan `fast` berjalan $2k$ langkah lalu bertemu di dalam siklus:

$$
2k - k = k \equiv 0 \pmod{\lambda} \implies k = m\lambda
$$

Jika saat bertemu `slow` berada sejauh $d$ dari awal siklus, maka $k = \mu + d \implies \mu + d = m\lambda \implies \mu = m\lambda - d$. Oleh karena itu, menggerakkan satu pointer dari `head` ($\mu$ langkah) dan pointer kedua dari titik temu ($m\lambda - d$ langkah) pasti membuat keduanya bertemu tepat di titik awal siklus!

---

## 2. Visualisasi lapisan Skip List

```mermaid
flowchart LR
    subgraph L2["Level 2 (Express)"]
        H2["Head"] --> N20_2["20"] --> NIL2["NIL"]
    end
    subgraph L1["Level 1"]
        H1["Head"] --> N10_1["10"] --> N20_1["20"] --> N40_1["40"] --> NIL1["NIL"]
    end
    subgraph L0["Level 0 (Semua Elemen)"]
        H0["Head"] --> N10["10"] --> N15["15"] --> N20["20"] --> N30["30"] --> N40["40"] --> NIL0["NIL"]
    end
```

---

## 3. Implementasi & verifikasi

Project mandiri tersedia di [kode/LinkedSkipLab.slnx](kode/LinkedSkipLab.slnx):
- [DoublyLinkedList.cs](kode/src/LinkedSkipLab/DoublyLinkedList.cs): sentinel `_head`/`_tail` yang dipakai kembali pada `LRU Buffer Pool` di Capstone M1.
- [SkipList.cs](kode/src/LinkedSkipLab/SkipList.cs): `TryGet`, `Upsert`, `Remove`, `RangeQuery`, penghitung `LastSearchSteps`, dan `AssertInvariants()`.
- [LinkedSkipTests.cs](kode/tests/LinkedSkipLab.Tests/LinkedSkipTests.cs): fuzz test 3.000 operasi melawan `SortedDictionary<int, int>`, verifikasi rata-rata langkah logaritmik, serta uji Floyd cycle detection.

**Perbandingan dengan `LinkedList<T>` .NET:** `LinkedList<T>` adalah doubly linked list terkelola yang mengalokasikan `LinkedListNode<T>` per elemen di heap. Ia berguna untuk struktur LRU $O(1)$ bila dipasangkan dengan `Dictionary`, tetapi sangat buruk untuk iterasi berurutan akibat cache miss.

> [!IMPORTANT]
> **Di dunia nyata:** Implementasi Skip List dipakai pada sejumlah struktur terurut dan MemTable. Struktur dasarnya tidak otomatis thread-safe atau lock-free; jaminan progres memerlukan desain concurrent tersendiri, misalnya operasi atomik, safe publication, dan pengelolaan umur node yang aman.

> [!WARNING]
> **Jebakan:** Menggunakan PRNG non-thread-safe (`System.Random` instance tunggal) di dalam Skip List yang diakses banyak thread, atau lupa membatasi `MaxLevel` sehingga node outlier boros memori.

---

## Latihan

[Pembahasan dan solusi bekerja](solusi/README.md).

1. **Teori:** Berapa ekspektasi jumlah total pointer (`Forward` slots) pada Skip List dengan $n$ elemen untuk parameter promosi $p = 1/4$ vs $p = 1/2$?
2. **Implementasi:** Tambahkan method `CountLessThan(TKey key)` pada `SkipList` dengan menambahkan metadata `Span` (lebar lompatan) pada tiap pointer `Forward[i]` sehingga berjalan dalam $O(\log n)$ ekspektasi.
3. **Verifikasi:** Jalankan `dotnet test -c Release` di folder `kode/` dan amati hasil uji langkah pencarian rata-rata pada $n = 4096$.

---

## Ringkasan

- Sentinel `head` dan `tail` menyederhanakan Doubly Linked List dengan menghilangkan seluruh kondisi null khusus.
- Skip List mencapai $O(\log n)$ ekspektasi untuk pencarian, mutasi, dan range query dengan logika pointer lebih ringkas daripada pohon seimbang.
- Floyd Cycle Detection menemukan titik awal siklus dalam $O(n)$ waktu dan $O(1)$ ruang tambahan.

---

← [02 · Dynamic array & bukti amortized resizing](../02-dynamic-array-dan-amortized-resizing/README.md) · [Bagian I](../README.md) · [Silabus](../../../SILABUS.md) · [04 · Stack, queue, circular deque & monotonic structures](../04-stack-queue-deque-dan-monotonic/README.md) →
