# Modul 14 · AVL Tree & rotasi seimbang

> **Track:** Java (Java 25 / Maven) · **Bagian III:** Pohon seimbang & indexing · **Estimasi:** ±4 jam · **Prasyarat:** M13 · BST dan invariant urutan.

Adelson-Velsky dan Landis (1962) memperkenalkan **AVL Tree** untuk menjaga selisih tinggi subpohon kiri dan kanan setiap simpul paling banyak $1$. Dengan invariant ketat tersebut, operasi lookup, penyisipan, dan penghapusan dijamin berjalan dalam $O(\log n)$ terburuk.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan batas tinggi AVL Tree $h < 1.4404 \log_2(n + 2)$ menggunakan bilangan Fibonacci.
2. Mengimplementasikan empat kasus rotasi (LL, RR, LR, RL) saat penyisipan maupun penghapusan.
3. Memverifikasi balance factor invariant lewat differential oracle terhadap `TreeMap`.

---

## 1. Bukti tinggi $h < 1.4404 \log_2(n + 2)$

Jumlah node minimum $N(h)$ pada AVL Tree setinggi $h$ memenuhi rekurensi Fibonacci $N(h) = 1 + N(h - 1) + N(h - 2)$, yang menghasilkan $N(h) = F_{h+2} - 1$. Menggunakan rasio emas $\varphi = \frac{1+\sqrt{5}}{2}$:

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

Implementasi tersedia pada project Maven mandiri [kode/pom.xml](kode/pom.xml):
- [AvlTree.java](kode/src/main/java/com/handbook/dsa/m14/AvlTree.java): `AvlTree<K, V>` dengan `insert`, `get`, `remove`, `rebalance`, dan `assertInvariants()`.
- [AvlTreeTest.java](kode/src/test/java/com/handbook/dsa/m14/AvlTreeTest.java): uji rotasi LL/RR/LR/RL, batas tinggi Fibonacci pada $n = 5.000$ penyisipan berurutan, dan 3.000 operasi fuzz oracle.

```powershell
Set-Location kode
.\mvnw.cmd -B test
```

> [!IMPORTANT]
> **Di dunia nyata:** AVL Tree unggul pada struktur baca-dominan (read-heavy) karena batas tinggi $1.44 \log_2 n$ lebih rendah daripada Red-Black Tree ($2 \log_2 n$).

> [!WARNING]
> **Jebakan:** Pada penghapusan (`remove`), pemulihan ketidakseimbangan dapat merambat hingga ke root sehingga `rebalance` wajib dipanggil di setiap level rekursi.

---

## Latihan

1. Berikan urutan 6 kunci yang memicu rotasi ganda saat `remove`.
2. Bandingkan jumlah rotasi rata-rata `AvlTree` dengan `RedBlackTree` pada $5.000$ operasi acak.

## Ringkasan

- Invariant selisih tinggi AVL paling banyak satu menjamin tinggi $O(\log n)$.
- Empat pola rotasi memulihkan keseimbangan setelah penyisipan maupun penghapusan.
- Penghapusan dapat memicu rebalance berulang sampai akar, tidak seperti beberapa kasus penyisipan.

**Solusi latihan:** [Lihat pembahasan](solusi/README.md).

---

← [13 · Binary Search Tree & Order-Statistic Tree](../13-bst-dan-order-statistic-tree/README.md) · [Bagian III](../README.md) · [Silabus](../../../SILABUS.md) · [15 · Red-Black Tree & pembuktian invariant formal](../15-red-black-tree/README.md) →
