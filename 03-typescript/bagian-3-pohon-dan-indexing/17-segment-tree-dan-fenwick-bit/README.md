# Modul 17 · Segment Tree (lazy propagation) & Fenwick Tree (BIT)

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian III:** Pohon seimbang & indexing · **Estimasi:** ±4 jam
> **Prasyarat:** M13 (pohon dan ukuran subpohon); dasar operasi rentang.

**Segment Tree** dengan Lazy Propagation dan **Fenwick Tree (BIT)** berbasis `Int32Array` memungkinkan pembaruan serta query rentang berjalan dalam $O(\log n)$, tanpa perlu membangun ulang seluruh prefix sum setiap kali ada perubahan data.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan batas ukuran $4n$ dan kompleksitas $O(\log n)$ pada Segment Tree.
2. Menerapkan Lazy Propagation untuk `rangeAdd`, `querySum`, dan `queryMax`.
3. Menerapkan Fenwick Tree berbasis `Int32Array` beserta binary lifting `lowerBoundPrefix`.

---

## 1. Segment tree & lazy propagation

```mermaid
flowchart LR
    Q["Kunjungi node [s, e] untuk query/update [l, r]"] --> COV{"[s, e] tercakup penuh di [l, r]?"}
    COV -- "Ya" --> APP["Terapkan operasi / kembalikan agregat O(1)"]
    COV -- "Tidak" --> PSH["Push tag lazy ke kedua anak, rekursi, lalu pull"]
```

## 2. Fenwick tree berbasis `Int32Array`

Pada indeks 1-based di dalam `Int32Array(n + 1)`, setiap sel `bit[i]` menyimpan jumlah blok sepanjang $i \mathbin{\&} -i$ elemen yang berakhir di $i$. Karena seluruh penyimpanan berada dalam satu `TypedArray` kontigu, `FenwickTree` bebas alokasi objek heap dan memiliki konstanta waktu sangat rendah di V8.

---

## Implementasi & verifikasi

Implementasi tersedia pada project mandiri [kode/package.json](kode/package.json):
- [kode/src/lazySegmentTree.ts](kode/src/lazySegmentTree.ts): `LazySegmentTree` (`Float64Array`).
- [kode/src/fenwickTree.ts](kode/src/fenwickTree.ts): `FenwickTree` (`Int32Array`).
- [kode/tests/rangeQuery.test.ts](kode/tests/rangeQuery.test.ts): 2.000 operasi fuzz oracle `LazySegmentTree` dan 1.500 operasi `FenwickTree` terhadap brute-force.

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

> [!IMPORTANT]
> **Di dunia nyata:** Sistem analitik real-time dan indeks skor popularitas dinamis di search engine menggunakan Fenwick Tree agar pembaruan skor klik dan agregasi rentang berjalan dalam mikrodetik.

> [!WARNING]
> **Jebakan:** `Int32Array` di JavaScript melakukan wrap-around 32-bit secara diam-diam (silent overflow) jika total jumlah melampaui $2^{31} - 1$. Untuk nilai atau jumlah besar, gunakan `Float64Array` (aman hingga $2^{53} - 1$) atau `BigInt64Array`.

---

## Latihan

> Pembahasan lengkap: [solusi latihan](solusi/README.md).

1. Buktikan bahwa pada setiap level Segment Tree, paling banyak $4$ node mengalami partial overlap untuk satu rentang query $[l, r]$.
2. Ubah `FenwickTree` agar mendukung range update + point query menggunakan teknik difference array.

---

## Ringkasan

- Segment Tree mendukung agregasi rentang dan pembaruan dalam $O(\log n)$; lazy propagation menunda pembaruan pada subtree.
- Fenwick Tree memanfaatkan bit terendah `i & -i` untuk agregasi prefix dan pembaruan dalam $O(\log n)$.
- Range update/point query dapat direduksi menjadi pembaruan difference array pada dua batas.

← [16 · B-Tree & B+Tree untuk disk & database indexing](../16-btree-dan-bplus-tree/README.md) · [Bagian III](../README.md) · [Silabus](../../../SILABUS.md) · [18 · Trie, compressed radix tree & Patricia trie](../18-trie-dan-radix-tree/README.md) →
