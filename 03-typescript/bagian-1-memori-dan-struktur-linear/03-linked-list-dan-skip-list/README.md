# Modul 03 · Linked list & probabilistic skip list

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian I:** Memori & struktur data linear · **Estimasi:** ±4 jam
> **Prasyarat:** M01 (referensi objek dan kompleksitas operasi).

Linked list menawarkan penyisipan dan penghapusan $O(1)$ ketika posisi node sudah diketahui, tanpa perlu realokasi buffer. Namun pencarian pada linked list biasa tetap $\Theta(n)$ dan sangat tidak ramah terhadap CPU cache karena pointer chasing. **Skip List** mengatasi pencarian linear tersebut dengan menambah jalur ekspres probabilistik sehingga pencarian, penyisipan, dan penghapusan berjalan dalam $O(\log n)$ ekspektasi tanpa rotasi pohon yang rumit.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Mengimplementasikan Doubly Linked List dengan sentinel head/tail untuk menghilangkan percabangan kasus batas `null`.
2. Membuktikan ekspektasi tinggi dan jumlah langkah pencarian $O(\log n)$ pada Skip List probabilistik ($p = 1/2$).
3. Membuktikan kebenaran algoritma Floyd Cycle Detection (Tortoise and Hare) menggunakan aritmetika modular.

---

## 1. Doubly linked list dengan sentinel & biaya pointer chasing

Dengan menyematkan dua node dummy `head` dan `tail` yang selalu ada, setiap operasi `pushFirst`, `pushLast`, dan `removeNode` cukup memanipulasi pointer `prev` dan `next` tetangga secara seragam.

Di V8, setiap `ListNode<T>` dialokasikan terpisah sebagai objek heap. Melompati pointer `curr = curr.next` berulang kali memicu cache miss karena alamat memori antar node tidak berurutan, sehingga konstanta waktu aktualnya jauh lebih lambat dibanding iterasi array kontigu.

---

## 2. Skip list & analisis ekspektasi $O(\log n)$

Pada Skip List dengan probabilitas promosi level $p = 1/2$, peluang sebuah kunci mencapai minimal level $k$ adalah $(1/2)^k$. Untuk $n$ elemen, jumlah node yang diharapkan berada pada level $k \ge \log_2 n$ adalah:

$$
E[\text{node pada level } \ge k] = n \cdot \left(\frac{1}{2}\right)^k \implies \text{untuk } k = \log_2 n + c, \; E \le \frac{1}{2^c}
$$

Dengan analisis mundur dari target pencarian di level 0 naik menuju `head` di level puncak, setiap langkah naik terjadi dengan peluang $1/2$ dan langkah ke kiri juga dibatasi secara geometrik, menghasilkan ekspektasi panjang jalur pencarian total $O(\log n)$.

```mermaid
flowchart LR
    H2["Head L2"] --> N10_2["10"] --> NIL2["null"]
    H1["Head L1"] --> N10_1["10"] --> N30_1["30"] --> NIL1["null"]
    H0["Head L0"] --> N5["5"] --> N10_0["10"] --> N20["20"] --> N30_0["30"] --> NIL0["null"]
```

---

## 3. Bukti formal Floyd cycle detection

Misalkan jarak dari `head` ke awal siklus adalah $a$, jarak dari awal siklus ke titik pertemuan pointer `slow` dan `fast` adalah $b$, dan panjang siklus adalah $c$. Ketika `slow` melangkah $a + b$, `fast` melangkah dua kali lipatnya:

$$
2(a + b) = a + b + k \cdot c \implies a + b = k \cdot c \implies a \equiv -b \pmod c
$$

Akibatnya, jika satu pointer digerakkan dari `head` ($a$ langkah ke awal siklus) dan pointer lain bergerak serentak dari titik pertemuan (yang sudah berjarak $b$ dari awal siklus), keduanya pasti bertemu tepat di node awal siklus!

---

## Implementasi & verifikasi

Implementasi tersedia pada project mandiri [kode/package.json](kode/package.json):
- [kode/src/doublyLinkedList.ts](kode/src/doublyLinkedList.ts): `DoublyLinkedList<T>` dengan sentinel `head`/`tail` serta `assertInvariants()`.
- [kode/src/skipList.ts](kode/src/skipList.ts): `SkipList<K, V>` dengan PRNG deterministik Mulberry32, `searchSteps(key)`, dan `assertInvariants()`.
- [kode/src/cycleDetection.ts](kode/src/cycleDetection.ts): `findCycleStart` berbasis Floyd Cycle Detection.
- [kode/tests/linkedSkip.test.ts](kode/tests/linkedSkip.test.ts): uji invariant sentinel, 3.000 operasi differential oracle `SkipList` vs `Map`, verifikasi rata-rata langkah logaritmik, serta uji deteksi siklus (tanpa siklus, siklus tengah, dan self-loop).

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

> [!IMPORTANT]
> **Di dunia nyata:** Skip List dipakai pada sejumlah struktur terurut dan MemTable. Bentuk dasarnya tidak otomatis mendukung akses concurrent atau lock-free; implementasi serentak memerlukan sinkronisasi/operasi atomik, safe publication, dan strategi pengelolaan umur node.

> [!WARNING]
> **Jebakan:** Menggunakan `Math.random()` langsung di dalam Skip List membuat perilaku dan bug urutan pointer mustahil diulang saat debugging. Selalu suntikkan PRNG deterministik (seperti Mulberry32 dengan seed eksplisit) pada lapisan uji dan benchmark.

---

## Latihan

> Pembahasan lengkap: [solusi latihan](solusi/README.md).

1. Hitung peluang sebuah Skip List berisi $n = 2^{20}$ elemen memiliki tinggi melebihi $3 \log_2 n = 60$ menggunakan Union Bound: $P(\max L_i \ge k) \le n \cdot (1/2)^k$.
2. Ubah `DoublyLinkedList<T>` untuk mendukung operasi `moveToFront(node)` dalam $O(1)$ sebagai fondasi implementasi LRU Cache.

---

## Ringkasan

- Linked list menyediakan penyisipan/penghapusan lokal $O(1)$ bila node sudah diketahui, dengan biaya pointer chasing dan pencarian $O(n)$.
- Skip list menukar ruang tambahan dengan pencarian dan pembaruan $O(\log n)$ yang diharapkan.
- Floyd mendeteksi siklus tanpa memori tambahan: dua pointer berkecepatan berbeda bertemu jika dan hanya jika siklus dapat dijangkau.

← [02 · Dynamic array & bukti amortized resizing](../02-dynamic-array-dan-amortized-resizing/README.md) · [Bagian I](../README.md) · [Silabus](../../../SILABUS.md) · [04 · Stack, queue, circular deque & monotonic structures](../04-stack-queue-deque-dan-monotonic/README.md) →
