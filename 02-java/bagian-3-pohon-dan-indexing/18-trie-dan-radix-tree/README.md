# Modul 18 · Trie, compressed radix tree & Patricia trie

> **Track:** Java (Java 25 / Maven) · **Bagian III:** Pohon seimbang & indexing · **Estimasi:** ±3 jam · **Prasyarat:** M03 · Node dan pointer; M13 · BST.

**Trie** mengindeks string karakter demi karakter sehingga lookup dan pencarian prefix berjalan dalam $O(L)$ terhadap panjang kunci $L$. **Compressed Radix Tree (Patricia Trie)** memampatkan rantai node non-terminal beranak tunggal menjadi satu edge string utuh untuk menghemat memori dan kedalaman traversal.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Mengimplementasikan `StandardTrie` untuk lookup dan prefix scan $O(L)$.
2. Menerapkan kompresi edge pada `RadixTree` beserta edge splitting saat `put` dan edge merging saat `remove`.
3. Memverifikasi invariant Radix Tree terhadap `HashMap` lewat fuzz differential oracle.

---

## 1. Kompresi edge pada Radix Tree

```mermaid
flowchart LR
    P["Cari common prefix sepanjang edge"] --> SPL{"common < edge.length()?"}
    SPL -- "Ya" --> BRK["Pecah edge pada posisi common, buat node cabang baru"]
    SPL -- "Tidak" --> NXT["Lanjut turun ke child dengan sisa offset"]
```

---

## Implementasi & verifikasi

Implementasi tersedia pada project Maven mandiri [kode/pom.xml](kode/pom.xml):
- [StandardTrie.java](kode/src/main/java/com/handbook/dsa/m18/StandardTrie.java)
- [RadixTree.java](kode/src/main/java/com/handbook/dsa/m18/RadixTree.java)
- [TrieRadixTest.java](kode/src/test/java/com/handbook/dsa/m18/TrieRadixTest.java)

```powershell
Set-Location kode
.\mvnw.cmd -B test
```

> [!IMPORTANT]
> **Di dunia nyata:** Router HTTP performa tinggi, pencocokan prefix alamat IP CIDR, dan indeks kamus istilah di mesin pencari memakai Radix Tree / Adaptive Radix Tree (ART).

> [!WARNING]
> **Jebakan:** Node non-terminal beranak tunggal yang tertinggal setelah `remove` akan menghancurkan jaminan kepadatan memori Radix Tree; pastikan penggabungan kembali (`child.edge + onlyChild.edge`) selalu dilakukan saat naik dari rekursi.

---

## Latihan

1. Bandingkan jumlah objek `Node` yang dialokasikan antara `StandardTrie` dan `RadixTree` untuk $1.000$ path REST API.
2. Tambahkan metode `longestPrefixMatch(String query)` pada `RadixTree`.

## Analisis kompleksitas dan invariant

Setiap karakter yang dikonsumsi dari input memajukan traversal; pemecahan edge hanya terjadi pada satu posisi common-prefix dan mempertahankan bahwa gabungan label di setiap jalur tetap sama dengan kunci yang disimpan. Maka `put`, `get`, dan `remove` memerlukan $O(L)$ waktu untuk kunci sepanjang $L$ (ditambah biaya pencarian anak; $O(1)$ untuk alfabet terbatas atau struktur anak yang menyediakan lookup konstan). Pemindaian semua hasil prefix memerlukan $O(P + R)$, dengan $P$ panjang prefix dan $R$ jumlah karakter yang dikeluarkan.

## Ringkasan

- Trie standar memproses kunci per karakter; Radix Tree menggabungkan jalur unary menjadi edge berlabel.
- Split dan merge edge harus mempertahankan seluruh string dari akar ke terminal.
- Pemadatan mengurangi node perantara, sementara biaya lookup tetap bergantung pada panjang kunci.

**Solusi latihan:** [Lihat pembahasan](solusi/README.md).

---

← [17 · Segment Tree (lazy propagation) & Fenwick Tree (BIT)](../17-segment-tree-dan-fenwick-bit/README.md) · [Bagian III](../README.md) · [Silabus](../../../SILABUS.md) · [19 · Dynamic Programming: optimal substructure & memoization vs tabulation](../../bagian-4-paradigma-algoritma/19-dynamic-programming-dasar/README.md) →
