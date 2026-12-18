# Modul 13 · Binary Search Tree & Order-Statistic Tree

> **Track:** C# (C# 14 / .NET 10) · **Bagian III:** Pohon seimbang & indexing · **Estimasi:** ±3 jam · **Prasyarat:** Modul 12 (konsep dan implementasi sebelumnya pada track ini).

Binary Search Tree (BST) memelihara urutan kunci terstruktur sehingga pencarian, penyisipan, penghapusan, serta pencarian tetangga terdekat (`Successor` dan `Predecessor`) berjalan dalam waktu $O(h)$, dengan $h$ adalah tinggi pohon. Dengan mengaugmentasi setiap node memakai atribut ukuran subpohon (`SubtreeSize`), BST berubah menjadi **Order-Statistic Tree** yang mampu menjawab query peringkat (`Select(k)` dan `Rank(key)`) secara dinamis dalam $O(h)$.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan kebenaran operasi pencarian, `TrySuccessor`, `TryPredecessor`, dan Hibbard deletion pada BST.
2. Mengaugmentasi BST dengan `SubtreeSize` serta membuktikan pemeliharaannya pada setiap mutasi.
3. Mengimplementasikan `Select(k)` dan `Rank(key)` dalam $O(h)$ serta memverifikasinya via differential oracle.

---

## 1. Invariant BST, successor & Hibbard deletion

Untuk setiap node $x$ pada BST, seluruh kunci di subpohon kiri bernilai $< x.\text{Key}$ dan seluruh kunci di subpohon kanan bernilai $> x.\text{Key}$. Sifat ini menjamin traversal **in-order** menghasilkan barisan kunci terurut menaik ketat.

Saat menghapus node $z$ dengan **Hibbard Deletion**, ada tiga kasus:
1. $z$ adalah leaf: langsung putuskan dari induknya.
2. $z$ memiliki 1 anak: gantikan posisi $z$ dengan anak tunggalnya.
3. $z$ memiliki 2 anak: cari in-order successor $y$ (node terkecil di subpohon kanan $z$, yang pasti tidak memiliki anak kiri), salin kunci/nilai $y$ ke $z$, lalu hapus $y$ yang tereduksi ke Kasus 1 atau 2.

---

## 2. Augmentasi `SubtreeSize` untuk `Select` & `Rank`

Setiap node menyimpan atribut `Size = 1 + Size(Left) + Size(Right)`. Karena `Size` hanya bergantung pada atribut node itu sendiri dan kedua anak langsungnya, teorema augmentasi CLRS menjamin bahwa setelah setiap `Insert` atau `Remove`, pembaruan sepanjang jalur kembali ke akar mempertahankan invariant `Size` tanpa menambah kompleksitas asimtotik $O(h)$.

- **`Select(k)` (0-based):** Misalkan $s = \text{Size}(x.\text{Left})$. Jika $k = s$, kembalikan $x$; jika $k < s$, turun ke `Left` dengan $k$; jika $k > s$, turun ke `Right` dengan $k - (s + 1)$.
- **`Rank(key)`:** Akumulasikan $\text{Size}(x.\text{Left}) + 1$ setiap kali melangkah ke anak kanan.

```mermaid
flowchart LR
    N["Node x dengan s = Size(x.Left)"] --> CMP{"k = s?"}
    CMP -- "Ya" --> RET["Kembalikan node x"]
    CMP -- "Tidak" --> LT{"k < s?"}
    LT -- "Ya" --> LFT["Turun ke x.Left dengan k"]
    LT -- "Tidak" --> RGT["Turun ke x.Right dengan k - (s + 1)"]
```

---

## Implementasi & verifikasi

Implementasi tersedia pada project mandiri [kode/OrderStatTreeLab.slnx](kode/OrderStatTreeLab.slnx):
- [kode/src/OrderStatTreeLab/OrderStatisticBst.cs](kode/src/OrderStatTreeLab/OrderStatisticBst.cs): `OrderStatisticBst<TKey, TValue>` dengan `Insert`, `TryGet`, `Remove`, `Select`, `Rank`, `TrySuccessor`, `TryPredecessor`, dan `AssertInvariants()`.
- [kode/tests/OrderStatTreeLab.Tests/OrderStatTreeLabTests.cs](kode/tests/OrderStatTreeLab.Tests/OrderStatTreeLabTests.cs): uji 3 kasus Hibbard deletion dan 2.000 operasi fuzz differential oracle terhadap `SortedDictionary<int, int>`.

```powershell
Set-Location kode
dotnet test -c Release
```

> [!IMPORTANT]
> **Di dunia nyata:** Struktur pohon teraugmentasi ukuran subpohon dipakai pada leaderboard gim dinamis (menanyakan pemain peringkat ke-$k$ sekaligus peringkat pemain tertentu secara real-time) dan statistik kuantil streaming.

> [!WARNING]
> **Jebakan:** BST tanpa penyeimbangan akan merosot menjadi linked list setinggi $h = n - 1$ jika kunci disisipkan secara terurut menaik atau menurun, menurunkan `Select` dan `Rank` menjadi $\Theta(n)$. Modul 14 dan 15 mengatasi masalah ini dengan rotasi seimbang.

---

## Latihan

[Pembahasan dan solusi bekerja](solusi/README.md).

1. Buktikan bahwa urutan operasi `Insert` diikuti `Remove` yang berulang dengan Hibbard deletion asimetris (selalu memilih successor) dapat membuat tinggi pohon rata-rata condong ke $\Theta(\sqrt{n})$.
2. Tambahkan metode `RangeCount(TKey low, TKey high)` dalam $O(h)$ memanfaatkan `Rank` tanpa melakukan traversal seluruh rentang.

## Ringkasan

- Invariant BST membuat pencarian, penyisipan, dan penghapusan berjalan dalam $O(h)$; tanpa penyeimbangan, tinggi $h$ dapat mencapai $n$.
- Hibbard deletion mengganti node dua-anak dengan successor (atau predecessor), lalu menghapus salinan pengganti dari subtree asal.
- Simpan `SubtreeSize` dan perbarui sepanjang jalur mutasi untuk mendukung `Select` dan `Rank` dalam $O(h)$.
- `Rank` mengubah pertanyaan rentang menjadi selisih jumlah elemen sebelum batas atas dan bawah, tetap dalam $O(h)$.

---

← [12 · External sorting, K-way merge & replacement selection](../../bagian-2-sorting-dan-order-statistics/12-external-sorting-dan-k-way-merge/README.md) · [Bagian III](../README.md) · [Silabus](../../../SILABUS.md) · [14 · AVL Tree & rotasi seimbang](../14-avl-tree/README.md) →
