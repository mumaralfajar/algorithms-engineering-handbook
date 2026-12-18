# Modul 15 · Red-Black Tree & pembuktian invariant formal

> **Track:** Java (Java 25 / Maven) · **Bagian III:** Pohon seimbang & indexing · **Estimasi:** ±5 jam · **Prasyarat:** M13 · BST; M14 · Rotasi AVL.

**Red-Black Tree** melonggarkan syarat keseimbangan AVL menggunakan pewarnaan Merah/Hitam sehingga tinggi terpanjang paling banyak dua kali tinggi terpendek, namun setiap mutasi hanya membutuhkan paling banyak $2$–$3$ rotasi. Di pustaka standar Java, `java.util.TreeMap` dan `java.util.TreeSet` dibangun langsung di atas Red-Black Tree.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan batas tinggi $h \le 2 \log_2(n + 1)$ dari lima properti formal Red-Black Tree.
2. Mengimplementasikan `insertFixup` (3 kasus) dan `deleteFixup` (4 kasus) dengan sentinel `nil` hitam.
3. Membandingkan desain `RedBlackTree` dengan `java.util.TreeMap` di JDK 25.

---

## 1. Lima properti Red-Black & bukti tinggi $h \le 2 \log_2(n + 1)$

1. Setiap node berwarna Merah atau Hitam.
2. Root berwarna Hitam.
3. Leaf sentinel (`nil`) berwarna Hitam.
4. Node Merah hanya boleh memiliki anak Hitam (tidak ada dua Merah berurutan).
5. Seluruh jalur dari node $x$ ke leaf turunannya memuat jumlah node Hitam yang sama ($\text{bh}(x)$).

Karena subpohon berakar $x$ memiliki minimal $2^{\text{bh}(x)} - 1$ node internal dan $\text{bh}(\text{root}) \ge h/2$, maka:

$$
n \ge 2^{h/2} - 1 \implies h \le 2 \log_2(n + 1)
$$

---

## 2. Insert & delete fixup serta perbandingan `TreeMap`

`java.util.TreeMap` di JDK memakai implementasi Red-Black Tree (berbasis `Entry<K, V>` dengan pointer `left`, `right`, `parent` dan boolean `color`), namun memakai `null` untuk leaf alih-alih objek sentinel `nil`. Penggunaan sentinel `nil` hitam tunggal menyederhanakan `deleteFixup` karena pengecekan warna `w.left.red` selalu aman tanpa `NullPointerException`.

```mermaid
flowchart LR
    INS["Insert node Merah z, Parent Merah"] --> UNC{"Uncle y berwarna Merah?"}
    UNC -- "Ya" --> C1["Kasus 1: Recolor Parent & Uncle Hitam, Grandparent Merah"]
    UNC -- "Tidak" --> ZIG{"Posisi z zig-zag terhadap Grandparent?"}
    ZIG -- "Ya" --> C2["Kasus 2: Rotasi Parent lalu lanjut Kasus 3"]
    ZIG -- "Tidak" --> C3["Kasus 3: Recolor + Rotasi Grandparent, selesai"]
    C2 --> C3
```

---

## Implementasi & verifikasi

Implementasi tersedia pada project Maven mandiri [kode/pom.xml](kode/pom.xml):
- [RedBlackTree.java](kode/src/main/java/com/handbook/dsa/m15/RedBlackTree.java): `RedBlackTree<K, V>` dengan sentinel `nil`, `insertFixup`, `deleteFixup`, dan `assertInvariants()`.
- [RedBlackTreeTest.java](kode/src/test/java/com/handbook/dsa/m15/RedBlackTreeTest.java): verifikasi batas tinggi $2\log_2(n+1)$ dan 4.000 operasi fuzz oracle terhadap `TreeMap`.

```powershell
Set-Location kode
.\mvnw.cmd -B test
```

> [!IMPORTANT]
> **Di dunia nyata:** `java.util.TreeMap`, `ConcurrentSkipListMap` (alternatif lock-free), dan `HashMap` bucket treeification di Java 8+ (saat panjang bucket hash $\ge 8$) memakai Red-Black Tree agar waktu lookup terburuk tetap terikat $O(\log n)$.

> [!WARNING]
> **Jebakan:** Di Java, `TreeMap` tidak mengizinkan kunci `null` ketika memakai natural ordering (`Comparable`), dan mengubah field kunci setelah dimasukkan ke `RedBlackTree` atau `TreeMap` akan merusak invariant BST secara diam-diam.

---

## Latihan

1. Buktikan dengan induksi bahwa jumlah node internal di subpohon berakar $x$ minimal $2^{\text{bh}(x)} - 1$.
2. Tambahkan metode `floorKey(K key)` dan `ceilingKey(K key)` pada `RedBlackTree` dalam $O(\log n)$.

## Ringkasan

- Lima properti warna membatasi tinggi Red-Black Tree menjadi $O(\log n)$.
- Insert/delete fixup mempertahankan invariant melalui recoloring dan rotasi terbatas.
- Sentinel `nil` menyederhanakan logika anak kosong, sementara pustaka Java memakai representasi internalnya sendiri.

**Solusi latihan:** [Lihat pembahasan](solusi/README.md).

---

← [14 · AVL Tree & rotasi seimbang](../14-avl-tree/README.md) · [Bagian III](../README.md) · [Silabus](../../../SILABUS.md) · [16 · B-Tree & B+Tree untuk disk & database indexing](../16-btree-dan-bplus-tree/README.md) →
