# Modul 04 · Stack, queue, circular deque & monotonic structures

> **Track:** C# (C# 14 / .NET 10) · **Bagian I:** Memori & struktur data linear · **Estimasi:** ±3 jam · **Prasyarat:** M02 · Dynamic array & amortized resizing.

Banyak sistem antrean dan algoritma jendela geser (sliding window) membutuhkan penyisipan dan penghapusan $O(1)$ di kedua ujung. Menggunakan array datar biasa memicu pergeseran $O(n)$ di ujung depan, sementara `LinkedList<T>` mengorbankan cache locality. Solusinya adalah **Circular Ring Buffer Deque**, yang juga menjadi mesin di balik algoritma **Monotonic Stack** dan **Monotonic Deque** dalam waktu linear $O(n)$.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Mengimplementasikan Circular Ring Buffer berkapasitas pangkat dua dengan operasi wrap-around bitwise `& (cap - 1)`.
2. Membuktikan kompleksitas $O(n)$ pada Monotonic Stack dan Monotonic Deque menggunakan Aggregate Amortized Analysis.
3. Membuktikan kebenaran algoritma Sliding Window Maximum dengan Loop Invariant.

---

## 1. Analisis matematis & pembuktian formal

### A. Circular Buffer berkapasitas pangkat dua

Jika kapasitas $C = 2^k$, maka indeks wrap-around `(idx + 1) % C` ekuivalen persis dengan `(idx + 1) & (C - 1)` dan menghindari instruksi pembagian integer CPU. Saat `Count == C`, penyalinan dua segmen (`[_head..C-1]` lalu `[0.._tail-1]`) menggandakan kapasitas dengan biaya $O(1)$ amortized (sama persis dengan M02).

### B. Bukti $O(n)$ Monotonic Deque pada Sliding Window Maximum

**Loop Invariant:** Pada setiap iterasi ke-$i$, `deque` menyimpan indeks elemen pada jendela aktif $[i - k + 1, i]$ yang tersusun secara **strictly decreasing** nilainya (`nums[d[0]] > nums[d[1]] > ...`).

- **Maintenance:** (1) Elemen di depan dengan indeks $\le i - k$ dikeluarkan dari depan (`PopFront`), (2) seluruh elemen di belakang yang nilainya $\le nums[i]$ dikeluarkan dari belakang (`PopBack`) karena tidak akan pernah bisa menjadi maksimum selagi $nums[i]$ masih berada di jendela, (3) indeks $i$ masuk ke belakang. Karena itu, `deque.PeekFront()` selalu menjadi maksimum jendela aktif!
- **Kompleksitas Aggregate:** Setiap dari $n$ indeks masuk ke `deque` **tepat 1 kali** (`PushBack`) dan keluar **maksimal 1 kali** (`PopFront` atau `PopBack`), sehingga total operasi $\le 2n \implies O(n)$ waktu!

---

## 2. Visualisasi Circular Ring Buffer

```mermaid
flowchart LR
    B0["Slot 0: tail"] --- B1["Slot 1"] --- B2["Slot 2: head"] --- B3["Slot 3"] --- B4["Slot 4"] --- B5["Slot 5"]
```

---

## 3. Implementasi & perbandingan dengan `Queue<T>` / `Stack<T>`

Project mandiri tersedia di [kode/LinearDequeLab.slnx](kode/LinearDequeLab.slnx):
- [CircularDeque.cs](kode/src/LinearDequeLab/CircularDeque.cs): ring buffer pangkat dua dengan `AssertInvariants()`.
- [MonotonicAlgorithms.cs](kode/src/LinearDequeLab/MonotonicAlgorithms.cs): implementasi `NextGreaterElements`, `SlidingWindowMaximum`, dan `LargestRectangleInHistogram`.
- [LinearDequeTests.cs](kode/tests/LinearDequeLab.Tests/LinearDequeTests.cs): fuzz test 4.000 operasi melawan `LinkedList<int>` serta differential oracle test melawan solusi brute-force $O(n^2)$ dan $O(nk)$.

**Catatan .NET 10:** `Queue<T>` internal di .NET juga memakai circular array (bukan linked list), sedangkan `Stack<T>` memakai array datar; namun .NET belum menyediakan tipe `Deque<T>` bawaan di `System.Collections.Generic`.

> [!IMPORTANT]
> **Di dunia nyata:** Circular ring buffer adalah dasar struktur data antrean lock-free berthroughput tinggi (seperti LMAX Disruptor dan `System.Threading.Channels` bounded channel) serta rate limiter sliding-window log.

> [!WARNING]
> **Jebakan:** Mengisi `CircularDeque` dengan tipe reference lalu lupa membersihkan slot (`_buffer[idx] = default!`) saat `PopFront`/`PopBack`—slot yang sudah di-pop tetap memegang referensi objek sehingga Garbage Collector tidak dapat membebaskannya (loitering memory leak).

---

## Latihan

[Pembahasan dan solusi bekerja](solusi/README.md).

1. **Teori:** Buktikan dengan Aggregate Method bahwa `LargestRectangleInHistogram` berjalan dalam $O(n)$ meskipun di dalamnya ada nested `while` loop.
2. **Implementasi:** Gunakan Monotonic Stack untuk menyelesaikan masalah Daily Temperatures (berapa hari menunggu sampai suhu lebih hangat) dalam $O(n)$ waktu.
3. **Verifikasi:** Jalankan `dotnet test -c Release` di folder `kode/` dan cek seluruh differential oracle test lulus.

---

## Ringkasan

- Circular Ring Buffer pangkat dua memberikan $O(1)$ amortized push/pop di kedua ujung dengan cache locality kontigu.
- Monotonic Stack dan Deque membuang kandidat yang terdominasi sehingga menyelesaikan masalah subarray/jendela dalam $O(n)$ total.
- Selalu bersihkan referensi slot array saat melakukan pop pada buffer generik.

---

← [03 · Linked list & probabilistic skip list](../03-linked-list-dan-skip-list/README.md) · [Bagian I](../README.md) · [Silabus](../../../SILABUS.md) · [05 · Hash table: chaining, open addressing & universal hashing](../05-hash-table-dan-universal-hashing/README.md) →
