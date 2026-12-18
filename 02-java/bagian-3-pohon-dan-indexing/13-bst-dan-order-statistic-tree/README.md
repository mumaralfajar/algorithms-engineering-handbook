# Modul 13 · Binary Search Tree & Order-Statistic Tree

> **Track:** Java (Java 25 / Maven) · **Bagian III:** Pohon seimbang & indexing · **Estimasi:** ±3 jam · **Prasyarat:** M12 · Sorting dan order statistics.

Binary Search Tree (BST) menjaga urutan kunci secara terstruktur sehingga pencarian, penyisipan, penghapusan, serta pencarian tetangga terdekat (`successor` dan `predecessor`) berjalan dalam waktu $O(h)$, dengan $h$ adalah tinggi pohon. Dengan mengaugmentasi setiap simpul memakai ukuran subpohon (`size`), BST menjadi **Order-Statistic Tree** yang mampu menjawab query peringkat (`select(k)` dan `rank(key)`) dalam $O(h)$.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan kebenaran operasi pencarian, `successor`, `predecessor`, dan Hibbard deletion pada BST.
2. Mengaugmentasi BST dengan ukuran subpohon serta membuktikan pemeliharaan atribut tersebut di setiap mutasi.
3. Mengimplementasikan `select(k)` dan `rank(key)` dalam $O(h)$ serta memverifikasinya via differential oracle terhadap `TreeMap`.

---

## 1. Invariant BST, successor & Hibbard deletion

Untuk setiap node $x$, seluruh kunci di subpohon kiri bernilai $< x.\text{key}$ dan di subpohon kanan bernilai $> x.\text{key}$. Penghapusan node $z$ (**Hibbard Deletion**) memiliki tiga kasus: leaf (putus langsung), satu anak (ganti dengan anak tunggal), dan dua anak (salin kunci/nilai dari in-order successor di subpohon kanan lalu hapus successor tersebut).

---

## 2. Augmentasi `size` untuk `select` & `rank`

Karena `node.size = 1 + size(left) + size(right)` hanya bergantung pada anak-anak langsungnya, teorema augmentasi menjamin atribut `size` tetap valid dengan pembaruan $O(h)$ sepanjang lintasan kembali ke akar.

```mermaid
flowchart LR
    N["Node x dengan s = size(x.left)"] --> CMP{"k = s?"}
    CMP -- "Ya" --> RET["Kembalikan x.key"]
    CMP -- "Tidak" --> LT{"k < s?"}
    LT -- "Ya" --> LFT["Turun ke x.left dengan k"]
    LT -- "Tidak" --> RGT["Turun ke x.right dengan k - (s + 1)"]
```

---

## Implementasi & verifikasi

Implementasi tersedia pada project Maven mandiri [kode/pom.xml](kode/pom.xml):
- [OrderStatisticBst.java](kode/src/main/java/com/handbook/dsa/m13/OrderStatisticBst.java): implementasi `insert`, `get`, `remove`, `select`, `rank`, `successor`, `predecessor`, dan `assertInvariants()`.
- [OrderStatisticBstTest.java](kode/src/test/java/com/handbook/dsa/m13/OrderStatisticBstTest.java): uji 3 kasus Hibbard deletion dan 2.000 operasi fuzz oracle terhadap `TreeMap`.

```powershell
Set-Location kode
.\mvnw.cmd -B test
```

> [!IMPORTANT]
> **Di dunia nyata:** Struktur order-statistic tree dipakai untuk statistik kuantil dinamis dan leaderboard berperingkat real-time ketika data terus bertambah dan dihapus.

> [!WARNING]
> **Jebakan:** BST tanpa penyeimbang akan merosot menjadi linked list setinggi $h = n - 1$ pada penyisipan kunci terurut, membuat `select` dan `rank` jatuh ke $\Theta(n)$. Modul 14 dan 15 memperbaikinya dengan rotasi seimbang.

---

## Latihan

1. Buktikan bahwa `rank(key)` selalu mengembalikan jumlah kunci yang bernilai strictly lebih kecil dari `key`, bahkan ketika `key` tidak terdapat di dalam pohon.
2. Tambahkan metode `rangeCount(K low, K high)` berbasis `rank` dalam $O(h)$.

## Ringkasan

- Invariant BST membuat pencarian dan operasi tetangga berjalan dalam $O(h)$.
- Atribut `size` subpohon mendukung `select` dan `rank` dalam satu lintasan dari akar.
- Tanpa balancing, tinggi BST dapat menjadi $\Theta(n)$; AVL dan Red-Black Tree memberi batas logaritmik.

**Solusi latihan:** [Lihat pembahasan](solusi/README.md).

---

← [12 · External sorting, K-way merge & replacement selection](../../bagian-2-sorting-dan-order-statistics/12-external-sorting-dan-k-way-merge/README.md) · [Bagian III](../README.md) · [Silabus](../../../SILABUS.md) · [14 · AVL Tree & rotasi seimbang](../14-avl-tree/README.md) →
