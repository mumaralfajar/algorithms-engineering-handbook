# Modul 15 · Red-Black Tree & pembuktian invariant formal

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian III:** Pohon seimbang & indexing · **Estimasi:** ±5 jam
> **Prasyarat:** M13 (BST dan rotasi pohon).

**Red-Black Tree** melonggarkan aturan tinggi ketat AVL memakai pewarnaan node Merah/Hitam sehingga tinggi terpanjang tidak melebihi $2 \log_2(n + 1)$, namun setiap operasi `insert` maupun `remove` hanya membutuhkan paling banyak $2$–$3$ rotasi. Karena TypeScript/JavaScript tidak memiliki struktur map terurut bawaan (`Map` menjaga urutan penyisipan, bukan urutan kunci), membangun Red-Black Tree sendiri memberi kemampuan query rentang dan urutan dalam $O(\log n)$.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan batas tinggi $h \le 2 \log_2(n + 1)$ dari lima properti formal Red-Black Tree.
2. Mengimplementasikan `insertFixup` (3 kasus) dan `deleteFixup` (4 kasus double-black) menggunakan sentinel `nil` hitam.
3. Menguji seluruh lima properti CLRS secara otomatis lewat fuzz differential oracle.

---

## 1. Lima properti Red-Black & bukti tinggi $h \le 2 \log_2(n + 1)$

1. Setiap node berwarna Merah atau Hitam.
2. Root berwarna Hitam.
3. Sentinel `nil` berwarna Hitam.
4. Node Merah tidak boleh memiliki anak Merah.
5. Seluruh jalur sederhana dari node $x$ ke leaf turunannya memuat jumlah node Hitam yang sama ($\text{bh}(x)$).

Dengan induksi, subpohon berakar $x$ memiliki minimal $2^{\text{bh}(x)} - 1$ node internal, dan Properti 4 menjamin $\text{bh}(\text{root}) \ge h/2$:

$$
n \ge 2^{h/2} - 1 \implies h \le 2 \log_2(n + 1)
$$

---

## 2. Insert & delete fixup

```mermaid
flowchart LR
    INS["Insert node Merah z, Parent Merah"] --> UNC{"Uncle y berwarna Merah?"}
    UNC -- "Ya" --> C1["Kasus 1: Recolor Parent & Uncle Hitam, Grandparent Merah"]
    UNC -- "Tidak" --> ZIG{"Posisi z zig-zag terhadap Grandparent?"}
    ZIG -- "Ya" --> C2["Kasus 2: Rotasi Parent lalu lanjut Kasus 3"]
    ZIG -- "Tidak" --> C3["Kasus 3: Recolor + Rotasi Grandparent, selesai"]
    C2 --> C3
```

---

## Implementasi & verifikasi

Implementasi tersedia pada project mandiri [kode/package.json](kode/package.json):
- [kode/src/redBlackTree.ts](kode/src/redBlackTree.ts): `RedBlackTree<K, V>` dengan sentinel `nil`, `insertFixup`, `deleteFixup`, dan `assertInvariants()`.
- [kode/tests/redBlackTree.test.ts](kode/tests/redBlackTree.test.ts): verifikasi batas tinggi pada 4.000 penyisipan berurutan dan 4.000 operasi fuzz oracle terhadap `Map`.

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

> [!IMPORTANT]
> **Di dunia nyata:** Ketika aplikasi Node.js atau browser memerlukan indeks terurut dinamis (misalnya order-book bursa atau penjadwalan interval), Red-Black Tree custom atau B+Tree dipakai untuk menggantikan `Map` yang hanya mendukung lookup eksak.

> [!WARNING]
> **Jebakan:** Mengandalkan `Array.sort()` berulang kali pada daftar yang sering dimutasi akan membengkakkan kompleksitas ke $\Theta(n \log n)$ per mutasi, sedangkan Red-Black Tree menahannya di $O(\log n)$.

---

## Latihan

> Pembahasan lengkap: [solusi latihan](solusi/README.md).

1. Buktikan dengan induksi bahwa jumlah node internal pada subpohon berakar $x$ selalu $\ge 2^{\text{bh}(x)} - 1$.
2. Tambahkan metode `lowerBound(key)` pada `RedBlackTree<K, V>` untuk mencari kunci terkecil yang $\ge \text{key}$ dalam $O(\log n)$.

---

## Ringkasan

- Lima invariant Red-Black membatasi tinggi pohon hingga $2\log_2(n+1)$, sehingga operasi pencarian dan pembaruan berbiaya $O(\log n)$.
- Insert/delete fixup menggunakan recoloring dan rotasi untuk mengembalikan black-height dan aturan warna.
- Bukti batas tinggi bergantung pada lema jumlah node minimum untuk black-height; sentinel NIL diperlakukan sebagai daun hitam.

← [14 · AVL Tree & rotasi seimbang](../14-avl-tree/README.md) · [Bagian III](../README.md) · [Silabus](../../../SILABUS.md) · [16 · B-Tree & B+Tree untuk disk & database indexing](../16-btree-dan-bplus-tree/README.md) →
