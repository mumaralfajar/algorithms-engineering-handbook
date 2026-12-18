# Modul 18 · Trie, compressed radix tree & Patricia trie

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian III:** Pohon seimbang & indexing · **Estimasi:** ±3 jam
> **Prasyarat:** M13 (pohon pencarian dan urutan leksikografis).

**Trie** mengindeks string karakter demi karakter sehingga lookup dan pencarian prefix berjalan dalam $O(L)$ terhadap panjang kunci $L$. **Compressed Radix Tree (Patricia Trie)** memampatkan rantai node non-terminal beranak tunggal menjadi satu edge string utuh—menjadi struktur dasar fitur autocomplete pada Capstone Search Engine Track TypeScript.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Mengimplementasikan `StandardTrie` untuk lookup dan prefix scan $O(L)$.
2. Menerapkan kompresi edge pada `RadixTree` beserta edge splitting saat `put` dan edge merging saat `remove`.
3. Memverifikasi invariant Radix Tree terhadap `Map<string, number>` lewat fuzz differential oracle.

---

## 1. Kompresi edge pada Radix Tree

```mermaid
flowchart LR
    P["Cari common prefix sepanjang edge"] --> SPL{"common < edge.length?"}
    SPL -- "Ya" --> BRK["Pecah edge pada posisi common, buat node cabang baru"]
    SPL -- "Tidak" --> NXT["Lanjut turun ke child dengan sisa offset"]
```

---

## Implementasi & verifikasi

Implementasi tersedia pada project mandiri [kode/package.json](kode/package.json):
- [kode/src/standardTrie.ts](kode/src/standardTrie.ts)
- [kode/src/radixTree.ts](kode/src/radixTree.ts)
- [kode/tests/trieRadix.test.ts](kode/tests/trieRadix.test.ts)

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

> [!IMPORTANT]
> **Di dunia nyata:** Fitur autocomplete kotak pencarian, router HTTP Node.js (`find-my-way` di Fastify), dan pengindeksan kamus istilah menggunakan Radix Tree karena pencarian prefix tidak bergantung pada jumlah total entri $n$.

> [!WARNING]
> **Jebakan:** Jika `remove` meninggalkan node non-terminal beranak tunggal tanpa penggabungan edge, kompresi pohon perlahan memburuk kembali menjadi Trie standar. Selalu gabungkan `child.edge + onlyChild.edge` saat naik dari rekursi.

---

## Latihan

> Pembahasan lengkap: [solusi latihan](solusi/README.md).

1. Hitung penghematan node bila 1.000 istilah berbagi prefix 20 karakter yang langsung bercabang pada karakter berikutnya; abaikan node root dan node suffix yang berbeda.
2. Tambahkan pembobotan frekuensi pada `RadixTree` untuk mengembalikan Top-$K$ saran autocomplete terpopuler.

---

## Analisis jumlah node dan kompleksitas

Pencarian Trie standar membutuhkan $O(L)$ langkah untuk kunci sepanjang $L$, tetapi satu node per karakter dapat boros pada rantai prefix yang hanya memiliki satu anak. Radix Tree menggabungkan rantai unary menjadi label edge; pencarian tetap $O(L)$ dalam jumlah karakter yang dibandingkan, sementara jumlah node internal turun. Pada autocomplete Top-$K$, metadata batas skor per subtree memungkinkan best-first search berhenti setelah $K$ hasil teratas terbukti; kompleksitas heap bergantung pada jumlah node $V$ yang diekspansi, yaitu $O(V \log V)$.

## Ringkasan

- Trie memberi pencarian prefix sebanding panjang kunci; Radix Tree mengompresi path unary tanpa mengubah himpunan kunci.
- Pemecahan edge saat insert dan penggabungan edge setelah delete harus menjaga label edge tidak kosong dan terminal key tetap tepat.
- Top-$K$ autocomplete memerlukan metadata frekuensi atau batas skor per subtree untuk memangkas kandidat dengan aman.

← [17 · Segment Tree (lazy propagation) & Fenwick Tree (BIT)](../17-segment-tree-dan-fenwick-bit/README.md) · [Bagian III](../README.md) · [Silabus](../../../SILABUS.md) · [19 · Dynamic Programming: optimal substructure & memoization vs tabulation](../../bagian-4-paradigma-algoritma/19-dynamic-programming-dasar/README.md) →
