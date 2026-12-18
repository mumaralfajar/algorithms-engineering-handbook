# Modul 16 · B-Tree & B+Tree untuk disk & database indexing

> **Track:** Java (Java 25 / Maven) · **Bagian III:** Pohon seimbang & indexing · **Estimasi:** ±4 jam · **Prasyarat:** M13 · BST; M15 · Rotasi dan invariants.

**B-Tree** dan **B+Tree** menaikkan faktor percabangan (branching factor) menjadi puluhan hingga ratusan kunci per node agar sepadan dengan satu halaman disk (4 KB–16 KB), memangkas tinggi pohon pada miliaran baris data menjadi hanya $3$–$4$ level.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Menghitung batas kunci $[t - 1, 2t - 1]$ dan membuktikan batas tinggi $h \le \log_t \frac{n + 1}{2}$.
2. Membedakan arsitektur B-Tree dengan B+Tree (leaf linked chain untuk `rangeScan`).
3. Mengimplementasikan split, borrow, merge, serta `rangeScan` pada `BPlusTree`.

---

## 1. Minimum degree $t$ & tinggi $O(\log_t n)$

Dengan minimal $t - 1$ kunci ($t$ anak) di setiap node non-root, total kunci minimal pada tinggi $h$ memenuhi $n \ge 2t^h - 1$, sehingga:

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

Implementasi tersedia pada project Maven mandiri [kode/pom.xml](kode/pom.xml):
- [BPlusTree.java](kode/src/main/java/com/handbook/dsa/m16/BPlusTree.java): `BPlusTree<K, V>` lengkap dengan split, borrow, merge, `rangeScan`, dan `assertInvariants()`.
- [BPlusTreeTest.java](kode/src/test/java/com/handbook/dsa/m16/BPlusTreeTest.java): uji `rangeScan` dan 3.000 operasi fuzz oracle untuk $t = 2$ dan $t = 4$.

```powershell
Set-Location kode
.\mvnw.cmd -B test
```

> [!IMPORTANT]
> **Di dunia nyata:** Indeks B+Tree adalah tulang punggung PostgreSQL, MySQL InnoDB, SQLite, dan RocksDB/LSM index block untuk lookup maupun query rentang berurutan.

> [!WARNING]
> **Jebakan:** Mengubah leaf pertama tanpa memperbarui separator atau lupa menggabungkan root internal yang kosong (`intRoot.keys.isEmpty()`) akan merusak tinggi dan konsistensi traversal B+Tree.

---

## Latihan

1. Hitung tinggi maksimal B+Tree berhalaman 8 KB untuk $10^9$ kunci `long` (8 byte).
2. Tambahkan penghitungan statistik jumlah split dan merge untuk memantau faktor pengisian halaman.

## Ringkasan

- B-Tree dan B+Tree menukar node lebar dengan tinggi kecil dan sedikit I/O halaman.
- Split, borrow, dan merge mempertahankan batas okupansi serta urutan separator.
- B+Tree menyimpan record di daun tertaut sehingga pemindaian rentang tetap berurutan.

**Solusi latihan:** [Lihat pembahasan](solusi/README.md).

---

← [15 · Red-Black Tree & pembuktian invariant formal](../15-red-black-tree/README.md) · [Bagian III](../README.md) · [Silabus](../../../SILABUS.md) · [17 · Segment Tree (lazy propagation) & Fenwick Tree (BIT)](../17-segment-tree-dan-fenwick-bit/README.md) →
