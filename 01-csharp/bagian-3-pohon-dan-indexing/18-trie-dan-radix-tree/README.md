# Modul 18 · Trie, compressed radix tree & Patricia trie

> **Track:** C# (C# 14 / .NET 10) · **Bagian III:** Pohon seimbang & indexing · **Estimasi:** ±3 jam · **Prasyarat:** Modul 17 (konsep dan implementasi sebelumnya pada track ini).

Hash table tidak dapat menjawab query *autocomplete* ("semua kunci berawalan `algo`") tanpa memindai seluruh isi tabel. **Trie** mengindeks string karakter demi karakter sehingga lookup dan pencarian prefix berbiaya $O(L)$ terhadap panjang string $L$, terlepas dari jumlah total kunci $n$. **Compressed Radix Tree (Patricia Trie)** memampatkan rantai node beranak tunggal menjadi satu edge berlabel substring agar hemat memori.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Mengimplementasikan Standard Trie dengan kompleksitas lookup dan prefix scan $O(L)$.
2. Menerapkan kompresi edge pada Radix Tree beserta pemecahan edge saat `Put` dan penggabungan kembali saat `Remove`.
3. Membandingkan jejak memori Radix Tree dengan Hash Map maupun B+Tree pada beban kerja pencarian prefix.

---

## 1. Prefix lookup $O(L)$ & kompresi edge pada radix tree

Pada Trie standar, menyisipkan string panjang seperti `"algorithms-engineering-handbook"` yang tidak berbagi cabang menciptakan puluhan node berturut-turut dengan hanya 1 anak. **Radix Tree** menggabungkan setiap lintasan lurus node non-terminal beranak tunggal menjadi satu edge string utuh:
- **Invariant Radix Tree:** Setiap node non-root memiliki edge tidak kosong, dan setiap node non-terminal wajib memiliki minimal $2$ anak.
- **Saat `Put`:** Jika kunci baru menyimpang di tengah edge, edge dipecah dua tepat di titik panjang prefix bersama (`common`).
- **Saat `Remove`:** Jika penghapusan meninggalkan node non-terminal dengan hanya $1$ anak tersisa, edge induk dan anak langsung digabung kembali (`child.Edge + onlyChild.Edge`).

```mermaid
flowchart LR
    P["Cari common prefix sepanjang edge"] --> SPL{"common < edge.Length?"}
    SPL -- "Ya" --> BRK["Pecah edge pada posisi common, buat node cabang baru"]
    SPL -- "Tidak" --> NXT["Lanjut turun ke child dengan sisa offset"]
```

---

## Implementasi & verifikasi

Implementasi tersedia pada project mandiri [kode/TrieRadixLab.slnx](kode/TrieRadixLab.slnx):
- [kode/src/TrieRadixLab/StandardTrie.cs](kode/src/TrieRadixLab/StandardTrie.cs): `StandardTrie<TValue>` dengan `Put`, `TryGet`, dan `StartsWith`.
- [kode/src/TrieRadixLab/RadixTree.cs](kode/src/TrieRadixLab/RadixTree.cs): `RadixTree<TValue>` dengan edge splitting, edge merging saat `Remove`, `StartsWith`, dan `AssertInvariants()`.
- [kode/tests/TrieRadixLab.Tests/TrieRadixTests.cs](kode/tests/TrieRadixLab.Tests/TrieRadixTests.cs): uji pemecahan/penggabungan edge, kesetaraan `StartsWith` dengan `StandardTrie`, serta 2.000 operasi fuzz oracle terhadap `Dictionary<string, int>`.

```powershell
Set-Location kode
dotnet test -c Release
```

> [!IMPORTANT]
> **Di dunia nyata:** Router HTTP modern (seperti `httprouter` dan ASP.NET route matcher), tabel routing IP longest-prefix-match di kernel jaringan, dan indeks *inverted term dictionary* di mesin pencari memakai varian Radix Tree / ART (Adaptive Radix Tree).

> [!WARNING]
> **Jebakan:** Menyimpan array 256 atau `char.MaxValue` slot di setiap node Trie standar membuat konsumsi memori meledak untuk string Unicode. Gunakan `Dictionary<char, Node>` atau kompresi edge Radix Tree agar memori proporsional terhadap jumlah cabang aktual.

---

## Latihan

[Pembahasan dan solusi bekerja](solusi/README.md).

1. Hitung penghematan jumlah node antara `StandardTrie` dan `RadixTree` saat menyisipkan $1.000$ URL panjang yang berbagi prefix `/api/v1/organizations/{id}/...`.
2. Tambahkan dukungan `LongestCommonPrefix(string query)` pada `RadixTree<TValue>` untuk mencocokkan rute HTTP atau prefix IP terpanjang.

## Ringkasan

- Trie mencari prefix dengan biaya $O(L)$ terhadap panjang query, bukan jumlah keseluruhan key.
- Radix tree memadatkan jalur satu-anak menjadi label edge, mengurangi overhead node tanpa mengubah semantik prefix.
- Penyisipan dan penghapusan harus memecah atau menggabungkan label pada batas prefix yang tepat.
- Penyimpanan alfabet dan label perlu disesuaikan dengan domain key: karakter, byte, atau segmen rute.

---

← [17 · Segment Tree (lazy propagation) & Fenwick Tree (BIT)](../17-segment-tree-dan-fenwick-bit/README.md) · [Bagian III](../README.md) · [Silabus](../../../SILABUS.md) · [19 · Dynamic Programming: optimal substructure & memoization vs tabulation](../../bagian-4-paradigma-algoritma/19-dynamic-programming-dasar/README.md) →
