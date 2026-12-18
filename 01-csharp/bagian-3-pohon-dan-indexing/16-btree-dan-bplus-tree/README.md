# Modul 16 · B-Tree & B+Tree untuk disk & database indexing

> **Track:** C# (C# 14 / .NET 10) · **Bagian III:** Pohon seimbang & indexing · **Estimasi:** ±4 jam · **Prasyarat:** Modul 15 (konsep dan implementasi sebelumnya pada track ini).

Pohon biner (AVL dan Red-Black Tree) memiliki tinggi $O(\log_2 n)$, sehingga pada 1 miliar baris data di SSD/disk, setiap pencarian bisa membutuhkan $\sim 30$ kali pembacaan halaman disk terpisah. **B-Tree** dan variannya **B+Tree** menaikkan faktor percabangan (branching factor) menjadi ratusan hingga ribuan kunci per node agar satu node pas dengan ukuran 1 halaman disk (4 KB–16 KB), memangkas tinggi pohon menjadi hanya $3$ atau $4$ tingkat.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Menghitung batas kunci $[t - 1, 2t - 1]$ dan membuktikan batas tinggi $h \le \log_t \frac{n + 1}{2}$ pada B-Tree berderajat minimum $t$.
2. Membedakan arsitektur B-Tree dan B+Tree (penyimpanan payload hanya di leaf dan leaf linked chain untuk range scan).
3. Mengimplementasikan B+Tree penuh dengan operasi split, borrow, merge, serta `RangeScan`.

---

## 1. Minimum degree $t$ & analisis tinggi $O(\log_t n)$

Pada B-Tree berderajat minimum $t \ge 2$, setiap node selain root wajib memiliki minimal $t - 1$ kunci ($t$ anak) dan maksimal $2t - 1$ kunci ($2t$ anak). Dengan jumlah kunci minimum per level, jumlah kunci total pada tinggi $h$ ($h \ge 1$) memenuhi:

$$
n \ge 1 + (t - 1) \sum_{i=1}^{h} 2 t^{i - 1} = 1 + 2(t^h - 1) = 2t^h - 1 \implies h \le \log_t\!\left(\frac{n + 1}{2}\right)
$$

Untuk $t = 500$ dan $n = 10^9$, tinggi pohon paling banyak hanya $\log_{500}(5 \times 10^8) \approx 3.2$, artinya seluruh pencarian cukup $3$–$4$ pembacaan halaman!

---

## 2. Node splitting, merging & range scan B+Tree

Di **B+Tree** (standar mesin basis data relasional):
- **Internal node** hanya menyimpan kunci pemisah (routing keys) dan pointer anak, memaksimalkan fan-out per halaman.
- **Leaf node** menyimpan seluruh nilai/record dan terhubung membentuk linked list satu arah (`Next`), sehingga `RangeScan(minKey, maxKey)` cukup mencari `minKey` satu kali dalam $O(\log_t n)$ lalu berjalan berurutan di leaf dalam $O(k)$ untuk $k$ hasil.
- Saat penghapusan membuat node kekurangan kunci ($< t - 1$), node mencoba meminjam (**borrow**) dari saudara kiri/kanan; jika tidak cukup, dua saudara digabung (**merge**).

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

Implementasi tersedia pada project mandiri [kode/BTreeLab.slnx](kode/BTreeLab.slnx):
- [kode/src/BTreeLab/BPlusTree.cs](kode/src/BTreeLab/BPlusTree.cs): `BPlusTree<TKey, TValue>` dengan `Put`, `TryGet`, `Remove`, `RangeScan`, dan `AssertInvariants()`.
- [kode/tests/BTreeLab.Tests/BPlusTreeTests.cs](kode/tests/BTreeLab.Tests/BPlusTreeTests.cs): uji `RangeScan` lintas banyak leaf dan 3.000 operasi fuzz differential oracle terhadap `SortedDictionary<int, int>` pada $t = 2$ dan $t = 4$.

```powershell
Set-Location kode
dotnet test -c Release
```

> [!IMPORTANT]
> **Di dunia nyata:** InnoDB (MySQL), PostgreSQL B-Tree index, SQLite, dan sistem berkas NTFS/ext4/Btrfs mengandalkan B+Tree karena ukuran node disejajarkan dengan halaman memori/SSD 4 KB–16 KB serta mendukung query rentang (`WHERE id BETWEEN ...`) secara sekuensial.

> [!WARNING]
> **Jebakan:** Mengatur `minDegree` terlalu kecil ($t = 2$) atau menyimpan payload besar langsung di dalam internal node (seperti B-Tree murni) mengurangi fan-out halaman dan meningkatkan jumlah I/O disk saat traversal.

---

## Latihan

[Pembahasan dan solusi bekerja](solusi/README.md).

1. Hitung tinggi maksimal B+Tree dengan ukuran halaman 4 KB, kunci 8 byte, dan pointer anak 8 byte untuk $10^8$ entri.
2. Tambahkan mekanisme *prefix compression* sederhana pada kunci string di leaf node B+Tree untuk memperbesar kapasitas per halaman.

## Ringkasan

- B-Tree dan B+Tree menjaga tinggi logaritmik dengan menyeimbangkan node ber-fanout tinggi; kapasitas halaman menentukan fanout efektif.
- Split saat overflow dan borrow/merge saat underflow mempertahankan batas okupansi dan urutan kunci.
- B+Tree menaruh record pada leaf yang terhubung, sehingga pencarian rentang berjalan berurutan setelah pencarian awal.
- Dengan fanout $f$, tinggi dan jumlah I/O pencarian adalah $O(\log_f n)$.

---

← [15 · Red-Black Tree & pembuktian invariant formal](../15-red-black-tree/README.md) · [Bagian III](../README.md) · [Silabus](../../../SILABUS.md) · [17 · Segment Tree (lazy propagation) & Fenwick Tree (BIT)](../17-segment-tree-dan-fenwick-bit/README.md) →
