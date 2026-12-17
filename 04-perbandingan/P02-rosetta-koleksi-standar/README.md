# P02 · Rosetta Stone koleksi standar lintas C#, Java & TypeScript

> **Bagian:** 04 · Perbandingan · **Estimasi:** ±3 jam

Ketika menerjemahkan algoritma antar bahasa, perbedaan utama tidak hanya terletak pada sintaks, melainkan pada **kompleksitas tersembunyi** dan **ketersediaan struktur data** di standard library masing-masing runtime.

---

## Peta koleksi standar lintas tiga bahasa

| Struktur Data Abstrak | C# 14 (.NET 10) | Java 25 | TypeScript 7 (Node.js 24) | Kompleksitas & Catatan Kritis |
|---|---|---|---|---|
| **Dynamic Array** | `List<T>` | `ArrayList<E>` | `T[]` (`Array`) | Amortized $O(1)$ append; di V8 hindari array berlubang (holey) |
| **Queue / Deque** | `Queue<T>` (ring buffer) | `ArrayDeque<E>` (ring buffer) | Tidak ada bawaan (pakai Ring Buffer kustom) | **Jebakan:** `arr.shift()` di JS adalah $O(n)$, bukan $O(1)$! |
| **Hash Map** | `Dictionary<K, V>` | `HashMap<K, V>` | `Map<K, V>` | Java 8+ mengubah bucket panjang menjadi Red-Black Tree ($O(\log n)$ worst-case) |
| **Hash Set** | `HashSet<T>` | `HashSet<E>` | `Set<T>` | `Map` dan `Set` di JS menjaga urutan insersi secara deterministik |
| **Ordered Map (BST)** | `SortedDictionary<K, V>` | `TreeMap<K, V>` | Tidak ada bawaan (RB-Tree / AVL kustom) | $O(\log n)$ lookup & range navigation (`floorEntry` / `ceilingEntry` hanya ada di Java `TreeMap`) |
| **Priority Queue** | `PriorityQueue<TElement, TPriority>` | `PriorityQueue<E>` | Tidak ada bawaan (Binary Heap kustom) | $O(\log n)$ push/pop; ketiganya **tidak** mendukung `decreaseKey` $O(\log n)$ |
| **BitSet** | `BitArray` / `ulong[]` | `BitSet` | `Uint32Array` bitmask | Sangat hemat memori ($1$ bit per boolean, $8\times$ lebih kecil dari `bool[]`) |

---

## Perilaku penting yang sering terlewat

- **Sorting:**
  - C# `Array.Sort` / `List<T>.Sort`: **IntroSort** (Quicksort + Heapsort fallback $O(n \log n)$ worst-case + Insertion Sort).
  - Java `Arrays.sort(int[])`: **Dual-Pivot Quicksort** (tidak stabil, in-place); `Arrays.sort(T[])` / `List.sort`: **TimSort** (stabil, $O(n)$ untuk data hampir terurut).
  - JS/V8 `Array.prototype.sort`: **TimSort** (stabil sejak ES2019). **Perhatian:** tanpa fungsi pembanding `(a, b) => a - b`, angka diurutkan sebagai string leksikografis (`[10, 2]` tetap `[10, 2]`)!

```mermaid
flowchart TD
    Q1{"Apakah butuh Priority Queue / Ordered BST di TypeScript?"} -->|Ya| R1["Wajib implementasi Binary Heap / RB-Tree kustom"]
    Q1 -->|Tidak| Q2{"Apakah menggunakan Queue FIFO di JS/TS?"}
    Q2 -->|Ya| R2["Gunakan Ring Buffer atau two-stack queue, hindari Array.shift()"]
    Q2 -->|Tidak| R3["Gunakan koleksi standar (Map, Set, Array)"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Memilih `ArrayDeque` daripada `LinkedList` di Java untuk BFS, memakai `Dictionary` dengan `CollectionsMarshal.GetValueRefOrAddDefault` di C#, dan menghindari `Array.shift()` di TypeScript sering memangkas waktu eksekusi hingga $3\times$–$10\times$.

> [!WARNING]
> **Jebakan:** `SortedList<K, V>` di C# **bukan** balanced BST — struktur internalnya adalah dua array terurut dengan penyisipan $O(n)$! Untuk penyisipan dan penghapusan $O(\log n)$, gunakan `SortedDictionary<K, V>` atau `SortedSet<T>`.

---

← [P01 · Model memori, value type vs reference type & overhead boxing](../P01-model-memori-dan-boxing/README.md) · [Perbandingan](../README.md) · [Silabus](../../SILABUS.md) · [P03 · Cache locality, array layout & dampak GC terhadap constant factor](../P03-cache-locality-dan-gc/README.md) →
