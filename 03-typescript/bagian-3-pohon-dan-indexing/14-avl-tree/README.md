# Modul 14 · AVL Tree & rotasi seimbang

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian III:** Pohon seimbang & indexing · **Estimasi:** ±4 jam
> **Prasyarat:** M13 (invariant BST dan successor).

Adelson-Velsky dan Landis (1962) memperkenalkan **AVL Tree** untuk membatasi selisih tinggi subpohon kiri dan kanan setiap node paling banyak $1$. Dengan invariant ketat tersebut, lookup, penyisipan, dan penghapusan dijamin berjalan dalam $O(\log n)$ terburuk.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan batas tinggi AVL Tree $h < 1.4404 \log_2(n + 2)$ menggunakan deret Fibonacci.
2. Mengimplementasikan empat kasus rotasi (LL, RR, LR, RL) pada penyisipan dan penghapusan.
3. Memverifikasi balance factor invariant lewat differential oracle.

---

## 1. Bukti tinggi $h < 1.4404 \log_2(n + 2)$

Jumlah node minimum $N(h)$ pada AVL Tree setinggi $h$ memenuhi $N(h) = 1 + N(h - 1) + N(h - 2) = F_{h+2} - 1$. Dengan rasio emas $\varphi = \frac{1+\sqrt{5}}{2}$:

$$
n \ge F_{h+2} - 1 > \frac{\varphi^{h+2}}{\sqrt{5}} - 1 \implies h < 1.4404 \log_2(n + 2)
$$

---

## 2. Single & double rotation (LL, RR, LR, RL)

```mermaid
flowchart TD
    BF{"|bf(node)| > 1?"} -- "Tidak" --> OK["Tinggi terbarui, seimbang"]
    BF -- "Ya" --> LFT{"bf(node) > 1 (berat kiri)?"}
    LFT -- "Ya" --> LR{"bf(node.left) < 0?"}
    LR -- "Ya" --> ROTLR["Double Rotation LR: rotateLeft(left) lalu rotateRight(node)"]
    LR -- "Tidak" --> ROTLL["Single Rotation LL: rotateRight(node)"]
    LFT -- "Tidak" --> RL{"bf(node.right) > 0?"}
    RL -- "Ya" --> ROTRL["Double Rotation RL: rotateRight(right) lalu rotateLeft(node)"]
    RL -- "Tidak" --> ROTRR["Single Rotation RR: rotateLeft(node)"]
```

---

## Implementasi & verifikasi

Implementasi tersedia pada project mandiri [kode/package.json](kode/package.json):
- [kode/src/avlTree.ts](kode/src/avlTree.ts): `AvlTree<K, V>` dengan `insert`, `get`, `remove`, `rebalance`, dan `assertInvariants()`.
- [kode/tests/avlTree.test.ts](kode/tests/avlTree.test.ts): uji 4 rotasi, batas tinggi Fibonacci pada $n = 5.000$, dan 3.000 operasi fuzz oracle.

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

> [!IMPORTANT]
> **Di dunia nyata:** AVL Tree unggul pada beban kerja read-heavy di memori karena tingginya lebih rapat dibanding Red-Black Tree.

> [!WARNING]
> **Jebakan:** Pada penghapusan (`remove`), ketidakseimbangan dapat merambat hingga ke akar sehingga `rebalance` wajib dijalankan di sepanjang lintasan naik.

---

## Latihan

1. Berikan urutan 6 kunci yang memicu rotasi ganda saat `remove`.
2. Tambahkan pelacakan jumlah rotasi pada `AvlTree` untuk membandingkan biaya insert vs delete.

---

← [13 · Binary Search Tree & Order-Statistic Tree](../13-bst-dan-order-statistic-tree/README.md) · [Bagian III](../README.md) · [Silabus](../../../SILABUS.md) · [15 · Red-Black Tree & pembuktian invariant formal](../15-red-black-tree/README.md) →
