# Modul 15 · Red-Black Tree & pembuktian invariant formal

> **Track:** C# (C# 14 / .NET 10) · **Bagian III:** Pohon seimbang & indexing · **Estimasi:** ±5 jam · **Prasyarat:** Modul 14 (konsep dan implementasi sebelumnya pada track ini).

Sementara AVL Tree menjaga keseimbangan ketat dengan selisih tinggi $\le 1$, **Red-Black Tree** melonggarkan syarat tersebut menggunakan pewarnaan node Merah/Hitam sehingga tinggi terpanjang tidak pernah lebih dari dua kali tinggi terpendek. Imbalannya, setiap `Insert` atau `Remove` hanya memerlukan paling banyak $2$ hingga $3$ rotasi di kasus terburuk, menjadikannya struktur dasar di `SortedDictionary<TKey, TValue>` (.NET BCL) dan `std::map` (C++).

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Menyatakan lima properti formal Red-Black Tree serta peran sentinel `Nil` hitam.
2. Membuktikan batas tinggi $h \le 2 \log_2(n + 1)$ melalui induksi black-height $\text{bh}(x)$.
3. Mengimplementasikan `InsertFixup` (3 kasus) dan `DeleteFixup` (4 kasus double-black) serta memverifikasi seluruh properti CLRS lewat fuzz oracle.

---

## 1. Lima properti Red-Black & bukti tinggi $h \le 2 \log_2(n + 1)$

Setiap node pada Red-Black Tree memenuhi lima invariant berikut:
1. Setiap node berwarna **Merah** atau **Hitam**.
2. **Root** selalu berwarna **Hitam**.
3. Setiap leaf sentinel (`Nil`) berwarna **Hitam**.
4. Jika suatu node berwarna **Merah**, maka kedua anaknya wajib berwarna **Hitam** (tidak boleh ada dua node Merah berturut-turut).
5. Untuk setiap node $x$, seluruh jalur sederhana dari $x$ menuju leaf turunannya memuat jumlah node Hitam yang sama (**black-height** $\text{bh}(x)$).

**Lema CLRS:** Subpohon berakar di $x$ memuat minimal $2^{\text{bh}(x)} - 1$ node internal (dibuktikan dengan induksi pada tinggi $x$). Karena Properti 4 menjamin minimal setengah node pada setiap jalur root-ke-leaf berwarna Hitam, berlaku $\text{bh}(\text{root}) \ge h/2$, sehingga:

$$
n \ge 2^{h/2} - 1 \implies h \le 2 \log_2(n + 1)
$$

---

## 2. Insert fixup (3 kasus) & delete fixup (4 kasus)

Saat menyisipkan node baru $z$ berwarna Merah, pelanggaran Properti 4 (`z.Parent` juga Merah) diselesaikan berdasarkan warna paman (`uncle`) $y$:
- **Kasus 1 (Uncle Merah):** Ubah warna `Parent` dan `Uncle` menjadi Hitam, `Grandparent` menjadi Merah, lalu geser pointer $z$ naik ke `Grandparent`.
- **Kasus 2 (Uncle Hitam, bentuk zig-zag):** Rotasi pada `Parent` untuk meluruskan menjadi Kasus 3.
- **Kasus 3 (Uncle Hitam, bentuk lurus):** Recolor `Parent` (Hitam) & `Grandparent` (Merah), lalu rotasi tunggal pada `Grandparent`.

Saat menghapus node Hitam, kekosongan satu bobot Hitam (double-black) pada node $x$ diselesaikan dengan memeriksa saudara (`sibling`) $w$ melalui empat kasus simetris.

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

## 3. Perbandingan dengan `SortedDictionary<TKey, TValue>`

Di .NET BCL, `SortedDictionary<TKey, TValue>` diimplementasikan secara internal sebagai Red-Black Tree berbasis node heap (identik dengan pola di modul ini), sedangkan `SortedList<TKey, TValue>` memakai dua array kontigu yang di-shift $\Theta(n)$ saat penyisipan. Pilih `SortedDictionary` ketika rasio `Insert`/`Remove` tinggi, atau `SortedList` ketika data mayoritas statis dan lookup biner butuh cache locality.

---

## Implementasi & verifikasi

Implementasi tersedia pada project mandiri [kode/RedBlackTreeLab.slnx](kode/RedBlackTreeLab.slnx):
- [kode/src/RedBlackTreeLab/RedBlackTree.cs](kode/src/RedBlackTreeLab/RedBlackTree.cs): `RedBlackTree<TKey, TValue>` dengan sentinel `_nil`, `InsertFixup`, `DeleteFixup`, dan `AssertInvariants()`.
- [kode/tests/RedBlackTreeLab.Tests/RedBlackTreeTests.cs](kode/tests/RedBlackTreeLab.Tests/RedBlackTreeTests.cs): verifikasi batas tinggi $2\log_2(n+1)$ pada 4.000 penyisipan terurut dan 4.000 operasi fuzz differential oracle terhadap `SortedDictionary<int, int>`.

```powershell
Set-Location kode
dotnet test -c Release
```

> [!IMPORTANT]
> **Di dunia nyata:** Penjadwal proses Linux CFS (Completely Fair Scheduler), `epoll` file descriptor table di kernel Linux, serta `SortedDictionary` di .NET memakai Red-Black Tree karena batas rotasi per mutasi tetap konstan $O(1)$ secara terburuk.

> [!WARNING]
> **Jebakan:** Menggunakan `null` biasa alih-alih objek sentinel `_nil` hitam tunggal memicu puluhan pengecekan null yang rentan salah saat mengakses `w.Left.IsRed` atau `x.Parent` di dalam `DeleteFixup`. Selalu pakai sentinel `_nil` yang `IsRed = false`.

---

## Latihan

[Pembahasan dan solusi bekerja](solusi/README.md).

1. Buktikan dengan induksi matematis bahwa jumlah node internal di subpohon berakar $x$ pada Red-Black Tree selalu $\ge 2^{\text{bh}(x)} - 1$.
2. Tambahkan operasi `Split` atau `Join` atau verifikasi kasus khusus `Delete` root beranak tunggal pada `RedBlackTree`.

## Ringkasan

- Properti warna dan black-height membatasi tinggi Red-Black Tree menjadi paling banyak $2\log_2(n+1)$.
- Insert dan delete memulihkan invariant melalui recoloring dan rotasi terbatas, sehingga pencarian serta mutasi berbiaya $O(\log n)$.
- Kasus delete harus memperhitungkan node pengganti, warna node yang dihapus, serta perbaikan black-height pada ancestor.
- Verifikasi invariant setelah setiap mutasi membantu menangkap pelanggaran warna merah dan black-height.

---

← [14 · AVL Tree & rotasi seimbang](../14-avl-tree/README.md) · [Bagian III](../README.md) · [Silabus](../../../SILABUS.md) · [16 · B-Tree & B+Tree untuk disk & database indexing](../16-btree-dan-bplus-tree/README.md) →
