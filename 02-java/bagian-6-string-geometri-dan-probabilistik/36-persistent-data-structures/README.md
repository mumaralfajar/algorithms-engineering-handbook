# Modul 36 · Persistent & immutable data structures

> **Track:** Java (Java 25 / Maven) · **Bagian VI:** String, geometri & struktur probabilistik · **Estimasi:** ±3 jam · **Status:** Selesai
> **Prasyarat:** M17 (segment/Fenwick tree), rekursi, dan referential transparency.

Struktur data persisten menjaga seluruh riwayat versi secara immutable tanpa menyalin seluruh elemen. Di JVM, `List.copyOf` melakukan copy penuh $\Theta(N)$, sedangkan Path Copying pada Persistent Segment Tree hanya mengalokasikan $\Theta(\log N)$ simpul baru pada array primitif arena sehingga terhindar dari object header overhead.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Mengimplementasikan `PersistentSegmentTree` dengan Path Copying pada array primitif (`sums`, `lefts`, `rights`).
2. Membuktikan pertumbuhan simpul $O(N + Q \log N)$ pada skenario percabangan versi historis.
3. Membandingkan `List.copyOf` ($\Theta(N)$) dengan Structural Sharing $O(1)$ / $O(\log N)$ pada `PersistentStack` dan persistent tree.

---

## Path Copying vs `List.copyOf` di Java

| Pendekatan | Update / Buat Versi Baru | Ruang per Versi | Kapan Dipakai |
|---|---|---|---|
| `List.copyOf` | $\Theta(N)$ | $\Theta(N)$ | Koleksi kecil yang jarang berubah |
| `PersistentStack<T>` | $O(1)$ | 1 node | Undo/history LIFO bercabang |
| `PersistentSegmentTree` | $O(\log N)$ | $\Theta(\log N)$ simpul primitif | Query rentang historis & time-travel array |

```mermaid
flowchart TD
    UPD["update(baseVersion, index, val)"] --> LEAF{"Apakah simpul adalah daun?"}
    LEAF -- "Ya" --> NEWL["Alokasikan simpul daun baru"]
    LEAF -- "Tidak" --> DIR{"Apakah index <= mid?"}
    DIR -- "Ya" --> L["Salin simpul, ganti anak kiri, bagikan anak kanan lama"]
    DIR -- "Tidak" --> R["Salin simpul, bagikan anak kiri lama, ganti anak kanan"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Bahasa dan ekosistem JVM fungsional seperti Clojure (`PersistentVector` / HAMT 32-way branching) dan engine versioned database memakai structural sharing untuk menyediakan concurrency aman tanpa lock.

> [!WARNING]
> **Jebakan:** Menggunakan `List.copyOf` di dalam loop pembaruan bertahap akan memicu kompleksitas kuadratik $\Theta(N^2)$ dan banjir alokasi Garbage Collector. Gunakan structural sharing atau arena primitif ketika jumlah versi besar.

---

## Implementasi & kompleksitas

Implementasi tersedia di [PersistentStructures.java](kode/src/main/java/com/handbook/dsa/persistent/PersistentStructures.java) dan diuji pada [PersistentStructuresTest.java](kode/src/test/java/com/handbook/dsa/persistent/PersistentStructuresTest.java).

```powershell
Set-Location kode
.\mvnw.cmd -B test
```

---

## Ringkasan

- Arena primitif (`long[] sums`, `int[] lefts`, `int[] rights`) menghilangkan alokasi objek `Node` per pembaruan pada `PersistentSegmentTree`.
- `PersistentStack` berbagi referensi ekor yang sama antar-cabang.

---

## Bukti dan analisis

**Batas node Path Copying.** Pada pohon biner seimbang dengan `N` daun, tinggi `h=⌈log₂N⌉`. Update menyalin tepat satu node di tiap level pada jalur root-ke-leaf dan membagikan subtree lain tanpa perubahan; maka update membuat `h+1=O(log N)` node baru. Untuk `Q` update bercabang, total node dibatasi `O(N+Q log N)`, sedangkan menyalin seluruh array pada tiap versi memerlukan Θ(NQ).

## Latihan

Mulai dari array `[2,1,4,3]`, buat versi 1 dengan mengubah indeks 1 menjadi 7, lalu versi 2 dari versi awal dengan mengubah indeks 3 menjadi 9. Tulis jumlah seluruh rentang untuk ketiga versi dan hitung batas node baru. Mengapa membangun versi 2 dari versi 1 menghasilkan jawaban berbeda?

**Praktik:** buat branching history lalu query versi lama setelah beberapa update; pastikan hasil tak berubah. Bandingkan jumlah node tambahan dengan `N` untuk setiap copy penuh.

**Rujukan Java:** [`List.copyOf`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/List.html#copyOf(java.util.Collection)) menghasilkan list unmodifiable, tetapi bukan jaminan structural sharing atau kompleksitas salinan tertentu.

Jawaban lengkap: [solusi modul 36](solusi/README.md).

---

← [35 · Consistent hashing & arsitektur LSM-Tree](../35-consistent-hashing-dan-lsm-tree/README.md) · [Bagian VI](../README.md) · [Silabus](../../../SILABUS.md) · [37 · Kelas P, NP, co-NP & verifikasi waktu polinomial](../../bagian-7-kompleksitas-dan-topik-khusus/37-kelas-p-np-dan-verifikasi/README.md) →
