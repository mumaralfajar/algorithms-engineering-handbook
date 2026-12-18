# Modul 13 · Binary Search Tree & Order-Statistic Tree

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian III:** Pohon seimbang & indexing · **Estimasi:** ±3 jam
> **Prasyarat:** M07 (urutan total dan rekursi pohon).

Binary Search Tree (BST) menjaga urutan kunci terstruktur sehingga pencarian, penyisipan, penghapusan, serta pencarian tetangga terdekat (`successor` dan `predecessor`) berjalan dalam waktu $O(h)$. Dengan mengaugmentasi setiap simpul memakai atribut ukuran subpohon (`size`), BST berubah menjadi **Order-Statistic Tree** yang mampu menjawab query peringkat (`select(k)` dan `rank(key)`) dalam $O(h)$.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan kebenaran operasi pencarian, `successor`, `predecessor`, dan Hibbard deletion pada BST.
2. Mengaugmentasi BST dengan atribut `size` subpohon serta membuktikan pemeliharaannya di setiap mutasi.
3. Mengimplementasikan `select(k)` dan `rank(key)` dalam $O(h)$ serta memverifikasinya via differential oracle.

---

## 1. Invariant BST, successor & Hibbard deletion

Untuk setiap node $x$, seluruh kunci di subpohon kiri bernilai $< x.\text{key}$ dan di subpohon kanan bernilai $> x.\text{key}$. Penghapusan node $z$ (**Hibbard Deletion**) memiliki tiga kasus: leaf (putus langsung), satu anak (ganti dengan anak tunggal), dan dua anak (salin in-order successor dari subpohon kanan lalu hapus successor tersebut).

---

## 2. Augmentasi `size` untuk `select` & `rank`

Karena `node.size = 1 + size(left) + size(right)` hanya bergantung pada anak langsungnya, pembaruan sepanjang jalur kembali ke akar mempertahankan invariant `size` tanpa menaikkan kompleksitas $O(h)$.

```mermaid
flowchart LR
    N["Node x dengan s = size(x.left)"] --> CMP{"k = s?"}
    CMP -- "Ya" --> RET["Kembalikan x"]
    CMP -- "Tidak" --> LT{"k < s?"}
    LT -- "Ya" --> LFT["Turun ke x.left dengan k"]
    LT -- "Tidak" --> RGT["Turun ke x.right dengan k - (s + 1)"]
```

---

## Implementasi & verifikasi

Implementasi tersedia pada project mandiri [kode/package.json](kode/package.json):
- [kode/src/orderStatisticBst.ts](kode/src/orderStatisticBst.ts): `OrderStatisticBst<K, V>` dengan `insert`, `get`, `remove`, `select`, `rank`, `successor`, `predecessor`, dan `assertInvariants()`.
- [kode/tests/orderStatisticBst.test.ts](kode/tests/orderStatisticBst.test.ts): uji 3 kasus Hibbard deletion dan 2.000 operasi fuzz oracle terhadap `Map` & array terurut.

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

> [!IMPORTANT]
> **Di dunia nyata:** Leaderboard gim real-time dan sistem penghitungan kuantil dinamis membutuhkan query peringkat ke-$k$ (`select`) sekaligus posisi elemen (`rank`) tanpa mengurutkan ulang seluruh data.

> [!WARNING]
> **Jebakan:** BST tanpa penyeimbang akan merosot menjadi linked list setinggi $h = n - 1$ bila kunci disisipkan secara terurut. Modul 14 dan 15 memperkenalkan rotasi seimbang untuk menjamin $h = O(\log n)$.

---

## Latihan

> Pembahasan lengkap: [solusi latihan](solusi/README.md).

1. Buktikan bahwa `rank(key)` mengembalikan jumlah kunci yang bernilai strictly lebih kecil dari `key` untuk setiap node di pohon.
2. Tambahkan metode `rangeCount(low, high)` berbasis `rank` dalam $O(h)$.

---

## Ringkasan

- BST mempertahankan urutan inorder, tetapi tinggi dapat memburuk menjadi $n$ tanpa penyeimbangan.
- Augmentasi `size` pada setiap subtree mendukung `select` dan `rank` dengan menelusuri paling banyak satu jalur akar-ke-daun.
- Setiap mutasi harus memperbarui ukuran subtree di sepanjang jalur yang berubah agar hasil order statistics tetap benar.

← [12 · External sorting, K-way merge & replacement selection](../../bagian-2-sorting-dan-order-statistics/12-external-sorting-dan-k-way-merge/README.md) · [Bagian III](../README.md) · [Silabus](../../../SILABUS.md) · [14 · AVL Tree & rotasi seimbang](../14-avl-tree/README.md) →
