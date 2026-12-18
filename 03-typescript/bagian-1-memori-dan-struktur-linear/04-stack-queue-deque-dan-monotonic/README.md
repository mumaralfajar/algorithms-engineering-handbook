# Modul 04 · Stack, queue, circular deque & monotonic structures

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian I:** Memori & struktur data linear · **Estimasi:** ±3 jam
> **Prasyarat:** M01 (array) dan dasar analisis loop.

Banyak implementasi queue cepat di JavaScript keliru memakai `Array.prototype.shift()`, yang diam-diam menggeser seluruh elemen tersisa ke kiri sehingga biaya satu `dequeue` menjadi $\Theta(n)$ dan antrean berisi $n$ item runtuh menjadi $\Theta(n^2)$. Modul ini membangun **Circular Deque** berbasis ring buffer $O(1)$ serta membuktikan bagaimana **Monotonic Stack** dan **Monotonic Deque** menyelesaikan persoalan rentang dan jendela geser dalam $\Theta(n)$ amortized.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Menjelaskan mengapa `Array.prototype.shift()` berbiaya $O(n)$ dan menggantinya dengan ring buffer power-of-two berindeks bitmask.
2. Membuktikan Loop Invariant dan kompleksitas total $\Theta(n)$ pada Monotonic Stack dan Monotonic Deque.
3. Menerapkan `nextGreaterElements`, `slidingWindowMaximum`, dan `largestRectangleInHistogram` secara presisi.

---

## 1. Circular ring buffer & mengapa `Array.shift()` lambat

Pada `Array` standar, indeks `0` selalu menunjuk elemen terdepan. Menghapus dari depan (`shift()`) memaksa runtime menggeser $n - 1$ elemen satu slot ke kiri.

Dengan **Circular Ring Buffer** berkapasitas $C = 2^k$, kita cukup menggeser indeks `head` secara modular tanpa menyentuh elemen lain:

$$
\text{head}_{\text{baru}} = (\text{head} + 1) \mathbin{\&} (C - 1), \qquad \text{tail} = (\text{head} + \text{count}) \mathbin{\&} (C - 1)
$$

Operasi bitmask `& (C - 1)` menggantikan operator modulo `% C` yang lebih mahal dan aman untuk indeks negatif saat `pushFront` (`(head - 1) & (C - 1)`).

---

## 2. Pembuktian $\Theta(n)$ pada monotonic stack & deque

Misalkan kita mencari elemen lebih besar berikutnya atau maksimum jendela berukuran $k$:

- **Loop Invariant (Monotonic Decreasing Deque):** Setelah memproses indeks $i$, seluruh indeks di dalam deque membentuk barisan terurut menaik secara posisi dan nilai elemennya terurut menurun ketat: $A[d_0] > A[d_1] > \dots > A[d_{m-1}]$.
- **Analisis Amortized:** Setiap indeks $i \in \{0, \dots, n - 1\}$ masuk ke deque **tepat satu kali** dan keluar (baik via `popBack` karena kalah besar maupun `popFront` karena keluar dari jendela) **paling banyak satu kali**. Jadi total operasi adalah $\le 2n = \Theta(n)$, meskipun terdapat `while` bersarang di dalam loop `for`.

```mermaid
flowchart LR
    IN["Elemen baru A[i]"] --> EXP{"Front keluar window?"}
    EXP -- "Ya" --> PF["popFront()"]
    EXP -- "Tidak" --> MON{"Back <= A[i]?"}
    PF --> MON
    MON -- "Ya" --> PB["popBack() ulangi"]
    MON -- "Tidak" --> PUSH["pushBack(i)"]
    PB --> MON
```

---

## Implementasi & verifikasi

Implementasi tersedia pada project mandiri [kode/package.json](kode/package.json):
- [kode/src/circularDeque.ts](kode/src/circularDeque.ts): `CircularDeque<T>` berkapasitas pangkat dua dengan `pushFront`, `pushBack`, `popFront`, `popBack`, dan `assertInvariants()`.
- [kode/src/monotonicAlgorithms.ts](kode/src/monotonicAlgorithms.ts): `nextGreaterElements`, `slidingWindowMaximum`, dan `largestRectangleInHistogram`.
- [kode/tests/linearDeque.test.ts](kode/tests/linearDeque.test.ts): 4.000 operasi fuzz oracle `CircularDeque` terhadap `Array` standar serta verifikasi differential brute-force untuk ketiga algoritma monotonik.

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

> [!IMPORTANT]
> **Di dunia nyata:** Event loop scheduler, ring buffer audio/video WebAudio, dan algoritma rate-limiter jendela geser (sliding window counter) mengandalkan circular deque agar latensi per operasi tetap konstan tanpa spike pergeseran memori.

> [!WARNING]
> **Jebakan:** Menggunakan `Array.shift()` pada BFS graf berukuran $10^5$ node di JavaScript mengubah kompleksitas BFS dari $O(V + E)$ menjadi $O(V^2 + E)$ dan kerap menyebabkan timeout di produksi maupun kompetisi.

---

## Latihan

> Pembahasan lengkap: [solusi latihan](solusi/README.md).

1. Buktikan bahwa pada `largestRectangleInHistogram`, ketika batang di indeks $j$ di-pop oleh batang $i$, tidak ada batang di antara `leftBound` dan $i$ yang lebih pendek daripada `heights[j]`.
2. Tambahkan dukungan quarter-shrinking pada `CircularDeque<T>` dengan tetap menjaga kapasitas sebagai pangkat dua minimal `4`.

---

## Ringkasan

- Ring buffer menyediakan operasi queue/deque ujung-ke-ujung tanpa biaya pergeseran elemen seperti `Array.shift()`.
- Monotonic stack/deque mempertahankan kandidat yang masih mungkin menjadi jawaban dan membuang setiap elemen paling banyak sekali.
- Karena setiap elemen masuk dan keluar paling banyak sekali, pemindaian histogram maupun jendela berjalan dalam $\Theta(n)$.

← [03 · Linked list & probabilistic skip list](../03-linked-list-dan-skip-list/README.md) · [Bagian I](../README.md) · [Silabus](../../../SILABUS.md) · [05 · Hash table: chaining, open addressing & universal hashing](../05-hash-table-dan-universal-hashing/README.md) →
