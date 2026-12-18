# Modul 17 · Segment Tree (lazy propagation) & Fenwick Tree (BIT)

> **Track:** C# (C# 14 / .NET 10) · **Bagian III:** Pohon seimbang & indexing · **Estimasi:** ±4 jam · **Prasyarat:** Modul 16 (konsep dan implementasi sebelumnya pada track ini).

Prefix sum array biasa menjawab query rentang dalam $O(1)$, tetapi pembaruan satu elemen memerlukan $\Theta(n)$. Sebaliknya, **Segment Tree** dan **Fenwick Tree (Binary Indexed Tree / BIT)** menyeimbangkan keduanya: pembaruan dan query rentang sama-sama berjalan dalam $O(\log n)$, dengan Lazy Propagation membuka kemampuan range update $O(\log n)$.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan batas maksimal $4n$ ukuran array dan kompleksitas $O(\log n)$ pada Segment Tree.
2. Menerapkan Lazy Propagation untuk `RangeAdd`, `QuerySum`, dan `QueryMax` tanpa kehilangan invariant agregat.
3. Memahami aritmetika bit `i & -i` pada Fenwick Tree untuk membangun dalam $\Theta(n)$, query dalam $O(\log n)$, dan binary lifting.

---

## 1. Segment tree & lazy propagation

Segment Tree membagi rentang $[0, n - 1]$ secara biner menjadi paling banyak $4n$ simpul. Pada **Lazy Propagation**, ketika rentang simpul $[s, e]$ tercakup penuh oleh rentang update $[l, r]$, kita langsung memperbarui agregat simpul tersebut dan menyimpan penundaan di `_lazy[node]` tanpa turun ke anak-anaknya. Tag hanya didorong ke anak (`Push`) tepat sebelum kunjungan ke anak benar-benar diperlukan.

```mermaid
flowchart LR
    Q["Kunjungi node [s, e] untuk query/update [l, r]"] --> COV{"[s, e] tercakup penuh di [l, r]?"}
    COV -- "Ya" --> APP["Terapkan operasi / kembalikan agregat O(1)"]
    COV -- "Tidak" --> PSH["Push tag _lazy ke kedua anak, rekursi, lalu Pull"]
```

---

## 2. Fenwick tree via bit manipulation `i & -i`

Pada representasi 1-based Fenwick Tree, setiap indeks $i$ menyimpan jumlah blok sepanjang $\text{lowbit}(i) = i \mathbin{\&} -i$ elemen yang berakhir di $i$:

$$
\text{BIT}[i] = \sum_{j = i - (i \mathbin{\&} -i) + 1}^{i} A[j]
$$

- **Naik ke induk (saat `Add`):** `i += i & -i` menambahkan bit terendah yang menyala hingga $i \le n$ (maksimal $\lfloor \log_2 n \rfloor + 1$ langkah).
- **Turun ke prefix sebelumnya (saat `PrefixSum`):** `i -= i & -i` menghapus bit terendah hingga $i > 0$.
- **Ruang memori:** Hanya membutuhkan tepat $n + 1$ elemen (seperempat ukuran Segment Tree) dengan loop iteratif tanpa rekursi.

---

## Implementasi & verifikasi

Implementasi tersedia pada project mandiri [kode/RangeQueryLab.slnx](kode/RangeQueryLab.slnx):
- [kode/src/RangeQueryLab/LazySegmentTree.cs](kode/src/RangeQueryLab/LazySegmentTree.cs): `LazySegmentTree` mendukung `RangeAdd`, `QuerySum`, dan `QueryMax`.
- [kode/src/RangeQueryLab/FenwickTree.cs](kode/src/RangeQueryLab/FenwickTree.cs): `FenwickTree` dengan konstruktor $\Theta(n)$, `Add`, `PrefixSum`, `RangeSum`, dan `LowerBoundPrefix`.
- [kode/tests/RangeQueryLab.Tests/RangeQueryTests.cs](kode/tests/RangeQueryLab.Tests/RangeQueryTests.cs): 2.000 operasi fuzz oracle untuk `LazySegmentTree` dan 1.500 operasi untuk `FenwickTree` terhadap array brute-force.

```powershell
Set-Location kode
dotnet test -c Release
```

> [!IMPORTANT]
> **Di dunia nyata:** Mesin analitik deret waktu (time-series rollup), sistem penjadwalan kuota real-time, dan indeks frekuensi kumulatif untuk kompresi aritmetika memakai Fenwick Tree karena jejak memorinya hanya $1\times$ array asli dengan performa cache L1 tinggi.

> [!WARNING]
> **Jebakan:** Menggunakan Fenwick Tree untuk operasi non-invertible (seperti `RangeMin` atau `RangeMax`) tidak dapat dilakukan dengan pengurangan `Prefix(r) - Prefix(l - 1)`. Untuk agregat min/max atau range update sembarang, gunakan Segment Tree.

---

## Latihan

[Pembahasan dan solusi bekerja](solusi/README.md).

1. Buktikan bahwa pada setiap level Segment Tree, paling banyak $4$ simpul yang dikunjungi sebagian (*partial overlap*) untuk satu rentang query $[l, r]$.
2. Modifikasi `LazySegmentTree` agar mendukung operasi `RangeAssign(l, r, val)` selain `RangeAdd`.

## Ringkasan

- Segment Tree menguraikan rentang menjadi $O(\log n)$ node kanonis; lazy propagation menunda pembaruan rentang penuh ke anak.
- Untuk operasi penjumlahan, assignment baru harus menggantikan tag assignment lama dan menghapus efek add yang lebih lama pada node itu.
- Fenwick Tree memakai bit terendah `i & -i` untuk menjelajah blok prefix dan mendukung query/update dalam $O(\log n)$.
- Pilih struktur berdasarkan operasi: Segment Tree mendukung agregasi dan pembaruan rentang lebih umum, sementara Fenwick Tree lebih ringkas untuk prefix-sum.

---

← [16 · B-Tree & B+Tree untuk disk & database indexing](../16-btree-dan-bplus-tree/README.md) · [Bagian III](../README.md) · [Silabus](../../../SILABUS.md) · [18 · Trie, compressed radix tree & Patricia trie](../18-trie-dan-radix-tree/README.md) →
