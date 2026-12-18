# Modul 16 · B-Tree & B+Tree untuk disk & database indexing

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian III:** Pohon seimbang & indexing · **Estimasi:** ±4 jam
> **Prasyarat:** M13 (BST, pemisahan/penyatuan node).

**B-Tree** dan **B+Tree** menaikkan faktor percabangan (branching factor) menjadi puluhan hingga ratusan kunci per node agar sepadan dengan satu halaman disk/SSD (4 KB–16 KB), memangkas tinggi pohon menjadi hanya $3$–$4$ level pada miliaran baris.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Menghitung batas kunci $[t - 1, 2t - 1]$ dan membuktikan batas tinggi $h \le \log_t \frac{n + 1}{2}$.
2. Membedakan B-Tree dengan B+Tree (leaf linked chain untuk `rangeScan`).
3. Mengimplementasikan split, borrow, merge, serta `rangeScan` pada `BPlusTree`.

---

## 1. Minimum degree $t$ & tinggi $O(\log_t n)$

Dengan minimal $t - 1$ kunci per node non-root, total kunci minimal pada tinggi $h$ memenuhi $n \ge 2t^h - 1$:

$$
h \le \log_t\!\left(\frac{n + 1}{2}\right)
$$

## 2. Node splitting, merging & range scan B+Tree

```mermaid
flowchart LR
    REM["Hapus kunci dari node"] --> UND{"Jumlah kunci < t - 1?"}
    UND -- "Tidak" --> DONE["Selesai"]
    UND -- "Ya" --> BOR{"Saudara punya kunci > t - 1?"}
    BOR -- "Ya" --> STEAL["Borrow 1 kunci dari saudara + perbarui separator"]
    BOR -- "Tidak" --> MRG["Merge node dengan saudara + hapus separator di parent"]
```

---

## Implementasi & verifikasi

Implementasi tersedia pada project mandiri [kode/package.json](kode/package.json):
- [kode/src/bPlusTree.ts](kode/src/bPlusTree.ts): `BPlusTree<K, V>` dengan `put`, `get`, `remove`, `rangeScan`, dan `assertInvariants()`.
- [kode/tests/bPlusTree.test.ts](kode/tests/bPlusTree.test.ts): uji `rangeScan` lintas leaf dan 3.000 operasi fuzz oracle pada $t = 2$ dan $t = 4$.

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

> [!IMPORTANT]
> **Di dunia nyata:** Indeks B+Tree dipakai oleh IndexedDB/SQLite di klien serta PostgreSQL/InnoDB di server untuk pencarian titik sekaligus query rentang terurut.

> [!WARNING]
> **Jebakan:** Lupa menciutkan root internal yang kosong (`!root.isLeaf && root.keys.length === 0`) setelah merge akan meninggalkan level kosong yang merusak invariant tinggi seragam B+Tree.

---

## Latihan

> Pembahasan lengkap: [solusi latihan](solusi/README.md).

1. Hitung tinggi maksimal B+Tree berhalaman 4 KB untuk $10^8$ kunci 8-byte.
2. Tambahkan dukungan `deleteRange(minKey, maxKey)` atau penghitungan rasio utilisasi halaman leaf.

---

## Ringkasan

- B-Tree menempatkan banyak kunci per halaman untuk mengurangi tinggi dan jumlah I/O disk.
- B+Tree menyimpan record pada leaf dan menghubungkan leaf berurutan, sehingga pemindaian rentang efisien.
- Derajat minimum, ukuran kunci/pointer, dan utilisasi halaman menentukan fan-out serta estimasi tinggi nyata.

← [15 · Red-Black Tree & pembuktian invariant formal](../15-red-black-tree/README.md) · [Bagian III](../README.md) · [Silabus](../../../SILABUS.md) · [17 · Segment Tree (lazy propagation) & Fenwick Tree (BIT)](../17-segment-tree-dan-fenwick-bit/README.md) →
