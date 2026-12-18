# Modul 04 · Stack, queue, circular deque & monotonic structures

> **Track:** Java (Java 25 / Maven) · **Bagian I:** Memori & struktur data linear · **Estimasi:** ±3 jam · **Prasyarat:** M02 · Dynamic array & amortized resizing.

`ArrayDeque` di Java adalah implementasi ring buffer yang sangat cepat dan hampir selalu menjadi standar emas untuk Stack maupun Queue satu-thread. Modul ini membangun `CircularDeque` pangkat dua dari nol, membuktikan kompleksitas $O(n)$ Monotonic Stack/Deque via Aggregate Method, dan membandingkannya dengan `ArrayDeque` vs legacy `java.util.Stack`.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Mengimplementasikan Circular Ring Buffer berkapasitas pangkat dua dengan wrap-around bitwise `& (cap - 1)`.
2. Membuktikan kompleksitas $O(n)$ Monotonic Stack & Monotonic Deque menggunakan Aggregate Amortized Analysis.
3. Menjelaskan mengapa `ArrayDeque` mengalahkan `java.util.Stack` dan `LinkedList`.

---

## 1. Analisis matematis

- **Circular Buffer Pangkat Dua:** Jika $C = 2^k$, maka `(idx + 1) % C == (idx + 1) & (C - 1)` tanpa operasi pembagian integer.
- **Aggregate $O(n)$ pada Sliding Window Maximum:** Setiap indeks $i \in \{0, \dots, n-1\}$ masuk ke deque **tepat 1 kali** (`pushBack`) dan dikeluarkan **maksimal 1 kali** (`popFront` bila kadaluarsa $\le i - k$, atau `popBack` bila $\le nums[i]$). Total operasi maksimal $2n \implies O(n)$ waktu!

---

## 2. Visualisasi Circular Ring Buffer

```mermaid
flowchart LR
    S0["Slot 0: tail"] --- S1["Slot 1"] --- S2["Slot 2: head"] --- S3["Slot 3"] --- S4["Slot 4"] --- S5["Slot 5"]
```

---

## 3. Implementasi & verifikasi

Project Maven mandiri tersedia di [kode/pom.xml](kode/pom.xml):
- [CircularDeque.java](kode/src/main/java/com/handbook/dsa/m04/CircularDeque.java): lengkap dengan `assertInvariants()`.
- [MonotonicAlgorithms.java](kode/src/main/java/com/handbook/dsa/m04/MonotonicAlgorithms.java) & [LinearDequeTest.java](kode/src/test/java/com/handbook/dsa/m04/LinearDequeTest.java): fuzz 4.000 operasi melawan `ArrayDeque<Integer>` dan uji oracle $O(n^2)$ / $O(nk)$.

> [!IMPORTANT]
> **Di dunia nyata:** Di Java modern, selalu deklarasikan `Deque<T> stack = new ArrayDeque<>();` untuk Stack dan `Queue<T> q = new ArrayDeque<>();` untuk Queue. Hindari `java.util.Stack` (mewarisi `Vector` yang mengunci setiap operasi dengan `synchronized`).

> [!WARNING]
> **Jebakan:** Menggunakan `ArrayDeque` untuk menyimpan `null`—`ArrayDeque` melempar `NullPointerException` jika Anda memasukkan `null` karena `null` dipakai secara internal untuk menandai slot kosong.

---

## Latihan

1. **Teori:** Buktikan Loop Invariant `largestRectangleInHistogram` sehingga menjamin setiap bar menemukan batas kiri dan kanan terdekat yang lebih pendek.
2. **Implementasi:** Implementasikan `MinStack` dengan `getMin()` dalam $O(1)$ worst-case menggunakan dua `CircularDeque`.
3. **Verifikasi:** Jalankan `.\mvnw.cmd -B test` di folder `kode/`.

---

## Ringkasan

**Solusi latihan:** [Lihat pembahasan](solusi/README.md).

- Circular ring buffer pangkat dua memberi $O(1)$ amortized di kedua ujung dengan cache locality kontigu.
- Monotonic Stack & Deque menyelesaikan Next Greater Element, Sliding Window Maximum, dan Largest Rectangle dalam $O(n)$ waktu.
- `ArrayDeque` adalah pilihan default untuk Stack dan Queue di Java 25.

---

← [03 · Linked list & probabilistic skip list](../03-linked-list-dan-skip-list/README.md) · [Bagian I](../README.md) · [Silabus](../../../SILABUS.md) · [05 · Hash table: chaining, open addressing & universal hashing](../05-hash-table-dan-universal-hashing/README.md) →
