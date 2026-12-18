# Modul 36 · Persistent & immutable data structures

> **Track:** C# (C# 14 / .NET 10) · **Bagian VI:** String, geometri & struktur probabilistik · **Estimasi:** ±3 jam · **Status:** Selesai · **Prasyarat:** M17 (range query) dan pohon (M13).

Struktur data persisten mempertahankan seluruh versi historisnya setiap kali dimodifikasi, tanpa menyalin seluruh struktur dari nol. Melalui teknik Path Copying dan Structural Sharing, sebuah Persistent Segment Tree hanya mengalokasikan $\Theta(\log N)$ simpul baru per pembaruan sambil tetap mengizinkan query historis maupun percabangan versi dalam $O(\log N)$.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Mengimplementasikan Persistent Segment Tree berbasis Path Copying pada arena `List<Node>` untuk query rentang historis $O(\log N)$.
2. Membuktikan bagaimana Structural Sharing mempertahankan konsumsi ruang total $O(N + Q \log N)$ untuk $Q$ pembaruan.
3. Memahami desain struktur immutable produksi di .NET (`System.Collections.Immutable`) seperti `ImmutableStack<T>` dan `ImmutableDictionary<TKey, TValue>`.

---

## Path Copying & Structural Sharing

| Struktur | Operasi Update | Ruang per Update | Perbandingan .NET `System.Collections.Immutable` |
|---|---|---|---|
| `PersistentSegmentTree` | $O(\log N)$ | $\Theta(\log N)$ simpul | Tidak tersedia di BCL (khusus query rentang historis) |
| `PersistentStack<T>` | $O(1)$ | 1 node | Setara dengan `ImmutableStack<T>` (linked list berbagi tail) |
| `ImmutableList<T>` / `ImmutableDictionary` | $O(\log N)$ | $\Theta(\log N)$ node AVL/HAMT | Memakai AVL Tree (bukan array) agar update persisten tetap $O(\log N)$ |

```mermaid
flowchart TD
    UPD["Update(baseVersion, index, val)"] --> LEAF{"Apakah simpul adalah daun?"}
    LEAF -- "Ya" --> NEWL["Buat simpul daun baru"]
    LEAF -- "Tidak" --> DIR{"Apakah index <= mid?"}
    DIR -- "Ya" --> L["Salin simpul saat ini, ganti anak kiri, bagikan anak kanan lama"]
    DIR -- "Tidak" --> R["Salin simpul saat ini, bagikan anak kiri lama, ganti anak kanan"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Sistem snapshot undo/redo editor, compiler Roslyn (Immutable Syntax Trees yang dibagikan lintas edit di IDE), dan database MVCC/time-travel semuanya mengandalkan Path Copying dan Structural Sharing.

> [!WARNING]
> **Jebakan:** Menyimpan `ImmutableArray<T>` untuk pembaruan yang sangat sering bukan struktur persisten $O(\log N)$—setiap mutasi `SetItem` pada `ImmutableArray<T>` menyalin seluruh $N$ elemen dalam $O(N)$. Gunakan struktur berbasis pohon seperti `ImmutableList<T>` atau Persistent Segment Tree jika Anda sering membuat versi baru.

---

## Implementasi & kompleksitas

Implementasi tersedia di [PersistentStructures.cs](kode/src/PersistentStructuresLab/PersistentStructures.cs) dan diuji pada [PersistentStructuresTests.cs](kode/tests/PersistentStructuresLab.Tests/PersistentStructuresTests.cs).

```powershell
Set-Location kode
dotnet test -c Release
```

---

## Bukti dan analisis

Path-copying persistent tree menyalin hanya jalur root-ke-leaf yang berubah; subtree lain tetap dibagi ant versi. Pada tree seimbang update membuat O(log n) node, berbeda dari salin array penuh O(n). Versi lama tetap immutable dan query dapat diarahkan ke versi mana pun.

Rujukan teknis: [Persistent segment tree dan pelestarian versi](https://cp-algorithms.com/data_structures/segment_tree.html#preserving-the-history-of-its-values-persistent-segment-tree).

## Latihan

1. Dari `[2,4,6,8]`, buat versi baru dengan indeks 1 menjadi 9. Hitung jumlah masing-masing versi.
2. Bandingkan jumlah node update untuk n=16 dengan salin penuh.

[Solusi lengkap dan pembahasan langkah demi langkah](solusi/README.md).

---

## Ringkasan

- Path Copying hanya menyalin simpul di sepanjang lintasan dari akar ke daun yang berubah, sehingga versi lama dan versi baru berbagi seluruh subtree lainnya.
- Dengan arena `List<Node>`, alokasi simpul menjadi sangat padat tanpa pointer GC individual per node pohon.

---

← [35 · Consistent hashing & arsitektur LSM-Tree](../35-consistent-hashing-dan-lsm-tree/README.md) · [Bagian VI](../README.md) · [Silabus](../../../SILABUS.md) · [37 · Kelas P, NP, co-NP & verifikasi waktu polinomial](../../bagian-7-kompleksitas-dan-topik-khusus/37-kelas-p-np-dan-verifikasi/README.md) →
