# P04 · Implementasi custom vs standard library (Heap, BST, Hash Table)

> **Bagian:** 04 · Perbandingan · **Estimasi:** ±2 jam · **Prasyarat:** F02 tentang invariant dan F06 tentang amortized analysis.

Engineering yang matang bukan berarti selalu menulis struktur data dari nol, tetapi tahu persis **kapan standard library sudah optimal** dan **kapan kontrak asimtotik atau memori menuntut implementasi kustom**.

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Menilai apakah operasi yang diperlukan tersedia pada koleksi standar dengan batas kompleksitas memadai.
2. Menjelaskan trade-off antara implementasi standar yang teruji dan struktur kustom yang memenuhi kebutuhan khusus.
3. Menentukan invariant dan oracle pembanding sebelum mengoptimalkan struktur kustom.

---

## Matriks keputusan: Custom vs Standard Library

| Kasus Penggunaan | Rekomendasi | Alasan Teknis & Matematis |
|---|---|---|
| **Hash Map umum** | **Stdlib** (`Dictionary`, `HashMap`, `Map`) | Sudah teruji, memiliki anti-DoS collision / treeification |
| **Hash Table ultra-padat / cache-critical** | **Custom** (Robin Hood / Flat Open Addressing) | Menghindari pointer chasing node & objek `Entry` |
| **Dijkstra / A* dengan Decrease-Key ketat** | **Custom** (`IndexedBinaryHeap`) | `PriorityQueue` stdlib tidak mendukung `decreaseKey` $O(\log V)$ (harus lazy-deletion) |
| **Order Statistics ($k$-th element / Rank)** | **Custom** (Order-Statistic Tree / Fenwick) | `SortedDictionary` & `TreeMap` tidak menyimpan `subtreeSize` |
| **Range Query + Range Update** | **Custom** (Segment Tree / Lazy Fenwick) | Tidak tersedia di standard library mana pun |
| **Heap / Balanced BST / Deque di TypeScript** | **Custom** | Standard library JS/TS tidak menyediakan Heap, RB-Tree, maupun Deque $O(1)$ |

## Analisis dan pembuktian

Pada binary heap, `push` dan `pop-min` menelusuri paling banyak tinggi heap, yaitu $\lfloor\log_2 n\rfloor$, sehingga masing-masing $O(\log n)$; `peek` adalah $O(1)`. Heap standar sudah cukup bila hanya operasi ini dibutuhkan. Jika Dijkstra menjalankan `decreaseKey` untuk setiap relaksasi, priority queue tanpa pencarian indeks harus memakai lazy deletion; jumlah entri dapat tumbuh mengikuti jumlah relaksasi $E$, dan biaya dapat menjadi $O(E\log E)$ alih-alih heap berindeks $O((V+E)\log V)$. Kustomisasi layak hanya bila keuntungan tersebut terukur dan invariant diuji.

## Implementasi: API priority queue

```csharp
var pq = new PriorityQueue<string, int>();
pq.Enqueue("node-A", 4);
string next = pq.Dequeue();
```

```java
var pq = new PriorityQueue<String>();
pq.add("node-A");
String next = pq.remove();
```

```typescript
class MinHeap {
  private data: number[] = [];
  push(x: number): void {
    let i = this.data.length;
    this.data.push(x);
    while (i > 0) {
      const p = Math.floor((i - 1) / 2);
      if (this.data[p] <= this.data[i]) break;
      [this.data[p], this.data[i]] = [this.data[i], this.data[p]];
      i = p;
    }
  }
  pop(): number | undefined {
    if (this.data.length === 0) return undefined;
    const root = this.data[0];
    const last = this.data.pop()!;
    if (this.data.length > 0) {
      this.data[0] = last;
      let i = 0;
      while (true) {
        const left = 2 * i + 1;
        const right = left + 1;
        let min = i;
        if (left < this.data.length && this.data[left] < this.data[min]) min = left;
        if (right < this.data.length && this.data[right] < this.data[min]) min = right;
        if (min === i) break;
        [this.data[i], this.data[min]] = [this.data[min], this.data[i]];
        i = min;
      }
    }
    return root;
  }
}
```

Priority queue C# dan Java di atas menyimpan prioritas/natural order; untuk payload nonangka, berikan comparer yang eksplisit. TypeScript memerlukan heap kustom atau dependency yang terpelihara; implementasi harus menguji `parent(i) <= child(i)` untuk setiap node sebelum dipakai.

```mermaid
flowchart TD
    Q1{"Apakah standard library menyediakan operasi yang dibutuhkan dalam kompleksitas target?"} -->|Ya| Q2{"Apakah profiling menunjukkan bottleneck boxing / GC?"}
    Q1 -->|Tidak| R1["Bangun struktur data kustom dengan invariant test"]
    Q2 -->|Tidak| R2["Gunakan standard library (lebih aman dan mudah dirawat)"]
    Q2 -->|Ya| R3["Optimalkan dengan struktur data primitif / flat kustom"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Di Capstone `Mini Network & Routing Engine` (Java), kita membangun `IndexedBinaryHeap` dan `CsrGraph` kustom karena lazy-deletion pada `PriorityQueue<Node>` mengalokasikan ratusan ribu objek wrapper sementara di hot loop Dijkstra/A*.

> [!WARNING]
> **Jebakan:** Menulis implementasi kustom tanpa **invariant verifier** (`assertInvariants()`) dan **differential oracle test** terhadap standard library sangat berisiko menyembunyikan bug rotasi pohon atau indeks heap di kasus batas.

## Latihan

1. Implementasi Dijkstra memerlukan `push`, `pop-min`, dan `decreaseKey`. Bandingkan indexed heap dengan lazy deletion dari segi batas waktu dan ruang.
2. Sebutkan invariant heap minimum dan strategi differential test terhadap priority queue standar.

Solusi dan justifikasi kompleksitas: [solusi P04](solusi/solusi.md).

## Ringkasan

- Gunakan standard library kecuali ada kebutuhan operasi, layout, atau batas yang belum dipenuhi.
- Kustomisasi heap harus memasukkan biaya update-prioritas dan pengelolaan entri usang.
- Invariant dan differential oracle adalah bagian dari desain, bukan langkah tambahan setelah implementasi.

---

← [P03 · Cache locality, array layout & dampak GC terhadap constant factor](../P03-cache-locality-dan-gc/README.md) · [Perbandingan](../README.md) · [Silabus](../../SILABUS.md) · [P05 · Benchmark empiris kompleksitas & verifikasi rasio pertumbuhan](../P05-benchmark-empiris-lintas-runtime/README.md) →
