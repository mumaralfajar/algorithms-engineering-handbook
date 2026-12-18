# Modul 14 · AVL Tree & rotasi seimbang

> **Track:** C# (C# 14 / .NET 10) · **Bagian III:** Pohon seimbang & indexing · **Estimasi:** ±4 jam · **Prasyarat:** Modul 13 (konsep dan implementasi sebelumnya pada track ini).

Adelson-Velsky dan Landis (1962) memperkenalkan **AVL Tree** sebagai Binary Search Tree penyeimbang diri pertama. Dengan membatasi selisih tinggi subpohon kiri dan kanan setiap node paling banyak $1$, AVL Tree menjamin seluruh operasi pencarian, penyisipan, dan penghapusan berjalan dalam waktu terburuk $O(\log n)$, bahkan ketika data masuk dalam urutan menaik ketat.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan batas tinggi AVL Tree $h < 1.4404 \log_2(n + 2)$ menggunakan bilangan Fibonacci.
2. Mengimplementasikan empat kasus rotasi (LL, RR, LR, RL) pada penyisipan dan penghapusan.
3. Memverifikasi balance factor invariant di setiap node lewat differential oracle fuzz test.

---

## 1. Bukti tinggi $h < 1.4404 \log_2(n + 2)$ (Fibonacci)

Definisikan **balance factor** $\text{bf}(v) = \text{height}(v.\text{Left}) - \text{height}(v.\text{Right}) \in \{-1, 0, +1\}$. Misalkan $N(h)$ adalah jumlah node minimum pada AVL Tree dengan tinggi $h$ (dengan konvensi $N(0) = 0, N(1) = 1, N(2) = 2$). Untuk tinggi $h \ge 2$, subpohon paling tipis memiliki tinggi $h - 1$ dan $h - 2$:

$$
N(h) = 1 + N(h - 1) + N(h - 2)
$$

Dengan induksi, $N(h) = F_{h + 2} - 1$ (di mana $F_1 = 1, F_2 = 1, F_3 = 2, \dots$). Menggunakan sifat rasio emas $\varphi = \frac{1 + \sqrt{5}}{2} \approx 1.61803$:

$$
n \ge N(h) = F_{h + 2} - 1 > \frac{\varphi^{h + 2}}{\sqrt{5}} - 1 \implies h < \log_\varphi(\sqrt{5}(n + 1)) \approx 1.4404 \log_2(n + 2)
$$

---

## 2. Single & double rotation (LL, RR, LR, RL)

Ketika `bf(v) = +2` (berat ke kiri) atau `bf(v) = -2` (berat ke kanan), keseimbangan dipulihkan lewat rotasi lokal $O(1)$:
- **LL / RR (Single Rotation):** Anak yang berat searah dengan ketidakseimbangan (`bf(v.Left) >= 0` atau `bf(v.Right) <= 0`). Satu rotasi kanan (LL) atau rotasi kiri (RR) memulihkan keseimbangan.
- **LR / RL (Double Rotation):** Bentuk zig-zag (`bf(v.Left) < 0` atau `bf(v.Right) > 0`). Lakukan rotasi anak terlebih dahulu untuk meluruskan jalur, lalu rotasi simpul utama.

```mermaid
flowchart TD
    BF{"bf(node) > 1 atau < -1?"} -- "Tidak" --> OK["Tinggi terbarui, seimbang"]
    BF -- "Ya" --> LFT{"bf(node) > 1 (berat kiri)?"}
    LFT -- "Ya" --> LR{"bf(node.Left) < 0?"}
    LR -- "Ya" --> ROTLR["Double Rotation LR: RotateLeft(Left) lalu RotateRight(node)"]
    LR -- "Tidak" --> ROTLL["Single Rotation LL: RotateRight(node)"]
    LFT -- "Tidak" --> RL{"bf(node.Right) > 0?"}
    RL -- "Ya" --> ROTRL["Double Rotation RL: RotateRight(Right) lalu RotateLeft(node)"]
    RL -- "Tidak" --> ROTRR["Single Rotation RR: RotateLeft(node)"]
```

---

## Implementasi & verifikasi

Implementasi tersedia pada project mandiri [kode/AvlTreeLab.slnx](kode/AvlTreeLab.slnx):
- [kode/src/AvlTreeLab/AvlTree.cs](kode/src/AvlTreeLab/AvlTree.cs): `AvlTree<TKey, TValue>` dengan `Insert`, `Remove`, `TryGet`, `Rebalance`, dan `AssertInvariants()`.
- [kode/tests/AvlTreeLab.Tests/AvlTreeTests.cs](kode/tests/AvlTreeLab.Tests/AvlTreeTests.cs): uji eksplisit rotasi LL/RR/LR/RL, verifikasi batas tinggi Fibonacci pada $n = 5.000$ penyisipan terurut, dan 3.000 operasi fuzz oracle terhadap `SortedDictionary<int, int>`.

```powershell
Set-Location kode
dotnet test -c Release
```

> [!IMPORTANT]
> **Di dunia nyata:** AVL Tree unggul pada beban kerja **read-heavy** (banyak lookup dibanding mutasi) karena batas tingginya $1.44 \log_2 n$ lebih rapat daripada Red-Black Tree ($2 \log_2 n$), sehingga rata-rata jalur pencarian lebih pendek.

> [!WARNING]
> **Jebakan:** Pada penghapusan (`Remove`), tidak seperti `Insert` yang berhenti setelah maksimal satu rotasi, ketidakseimbangan dapat merambat hingga ke akar sehingga `Rebalance` wajib dipanggil di setiap tingkat rekursi saat kembali ke atas.

---

## Latihan

[Pembahasan dan solusi bekerja](solusi/README.md).

1. Berikan urutan penyisipan 6 kunci yang memaksa terjadinya rotasi ganda saat `Remove` (bukan saat `Insert`).
2. Tambahkan penghitung `RotationCount` pada `AvlTree` dan bandingkan jumlah rotasi antara $5.000$ penyisipan acak vs $5.000$ penyisipan terurut.

## Ringkasan

- AVL menjaga selisih tinggi kedua subtree tiap node paling besar satu; recurrence jumlah node minimum memberi tinggi $O(\log n)$.
- Setelah perubahan tinggi, perbaiki keseimbangan dari bawah ke atas dengan rotasi LL, RR, LR, atau RL.
- Penyisipan memerlukan paling banyak satu rebalance lokal (satu atau dua rotasi); penghapusan dapat memicu rebalance pada beberapa ancestor.
- Semua operasi pencarian dan mutasi berjalan dalam $O(\log n)$, dengan biaya rotasi konstan per node yang diperiksa.

---

← [13 · Binary Search Tree & Order-Statistic Tree](../13-bst-dan-order-statistic-tree/README.md) · [Bagian III](../README.md) · [Silabus](../../../SILABUS.md) · [15 · Red-Black Tree & pembuktian invariant formal](../15-red-black-tree/README.md) →
