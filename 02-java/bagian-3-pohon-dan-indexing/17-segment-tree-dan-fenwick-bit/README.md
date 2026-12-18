# Modul 17 · Segment Tree (lazy propagation) & Fenwick Tree (BIT)

> **Track:** Java (Java 25 / Maven) · **Bagian III:** Pohon seimbang & indexing · **Estimasi:** ±4 jam · **Prasyarat:** M04 · Struktur linear; F04 · Rekurensi dan pohon.

**Segment Tree** dengan Lazy Propagation dan **Fenwick Tree (BIT)** memungkinkan pembaruan serta query rentang berjalan serentak dalam $O(\log n)$, tanpa perlu membangun ulang seluruh prefix sum setiap kali data berubah.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan batas ukuran $4n$ dan kompleksitas $O(\log n)$ pada Segment Tree.
2. Menerapkan Lazy Propagation untuk `rangeAdd`, `querySum`, dan `queryMax`.
3. Menerapkan operasi bit `i & -i` pada Fenwick Tree beserta binary lifting `lowerBoundPrefix`.

---

## 1. Segment tree & lazy propagation

```mermaid
flowchart LR
    Q["Kunjungi node [s, e] untuk query/update [l, r]"] --> COV{"[s, e] tercakup penuh di [l, r]?"}
    COV -- "Ya" --> APP["Terapkan operasi / kembalikan agregat O(1)"]
    COV -- "Tidak" --> PSH["Push tag lazy ke kedua anak, rekursi, lalu pull"]
```

## 2. Fenwick tree via `i & -i`

Pada indeks 1-based, $\text{BIT}[i]$ menyimpan jumlah blok sepanjang $i \mathbin{\&} -i$ elemen yang berakhir di $i$, dengan ruang hanya $n + 1$ elemen `long[]`.

---

## Implementasi & verifikasi

Implementasi tersedia pada project Maven mandiri [kode/pom.xml](kode/pom.xml):
- [LazySegmentTree.java](kode/src/main/java/com/handbook/dsa/m17/LazySegmentTree.java)
- [FenwickTree.java](kode/src/main/java/com/handbook/dsa/m17/FenwickTree.java)
- [RangeQueryTest.java](kode/src/test/java/com/handbook/dsa/m17/RangeQueryTest.java)

```powershell
Set-Location kode
.\mvnw.cmd -B test
```

> [!IMPORTANT]
> **Di dunia nyata:** Sistem agregasi telemetri dan pemantauan kepadatan segmen jaringan secara dinamis menggunakan Segment Tree untuk query total maupun puncak beban dalam $O(\log n)$.

> [!WARNING]
> **Jebakan:** Fenwick Tree tidak mendukung agregat non-invertible seperti `rangeMax` atau `rangeMin` pada rentang sembarang $[l, r]$; gunakan Segment Tree untuk kasus tersebut.

---

## Latihan

1. Buktikan bahwa setiap level Segment Tree mengunjungi paling banyak $4$ node partial-overlap per query.
2. Tambahkan dukungan `rangeAssign(left, right, val)` pada `LazySegmentTree`.

## Ringkasan

- Segment Tree menggabungkan agregat anak untuk query dan update rentang dalam $O(\log n)$.
- Lazy tags menunda pembaruan homogen tanpa mengunjungi seluruh daun.
- Fenwick Tree memakai `i & -i` untuk prefix sum ringkas, tetapi tidak menggantikan Segment Tree untuk agregat umum.

**Solusi latihan:** [Lihat pembahasan](solusi/README.md).

---

← [16 · B-Tree & B+Tree untuk disk & database indexing](../16-btree-dan-bplus-tree/README.md) · [Bagian III](../README.md) · [Silabus](../../../SILABUS.md) · [18 · Trie, compressed radix tree & Patricia trie](../18-trie-dan-radix-tree/README.md) →
