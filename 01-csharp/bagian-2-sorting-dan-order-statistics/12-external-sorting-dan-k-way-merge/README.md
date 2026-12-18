# Modul 12 · External sorting, K-way merge & replacement selection

> **Track:** C# (C# 14 / .NET 10) · **Bagian II:** Sorting & order statistics · **Estimasi:** ±3 jam · **Prasyarat:** F07 · External Memory Model & M09 · Priority Queue.

Saat data berukuran 100 GB harus diurutkan pada mesin ber-RAM 4 GB, algoritma in-memory seperti Quicksort gagal total karena thrashing page swap. **External Merge Sort** memecahkan masalah ini dalam dua fase—Run Generation seukuran RAM dan streaming K-way Merge—yang menjadi fondasi operator `ORDER BY` dan pembangunan index di database relasional.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Menghitung jumlah I/O disk pada External Merge Sort menggunakan External Memory Model (DAM).
2. Mengimplementasikan K-Way Merge $O(N \log K)$ memakai Min-Heap.
3. Mengimplementasikan pipeline streaming External Sort file-ke-file dengan memori terbatas $O(M)$.

---

## 1. Analisis I/O External Memory Model (DAM)

Misalkan total data $N$, kapasitas RAM $M$, dan ukuran blok/halaman disk $B$ (dalam jumlah record):

1. **Fase 1 (Run Generation):** Membaca data per potongan $M$, mengurutkan di RAM, lalu menulis $\lceil N / M \rceil$ run terurut ke disk. Biaya I/O: $2 \cdot (N / B)$.
2. **Fase 2 (Multi-Pass $K$-Way Merge):** Setiap pass menggabungkan $K = \lfloor M/B \rfloor - 1$ run sekaligus menggunakan 1 buffer input per run dan 1 buffer output. Jumlah pass adalah $\lceil \log_K (N/M) \rceil$, sehingga total biaya I/O:

$$
\text{I/O}_{\text{total}} = \Theta\!\left(\frac{N}{B} \log_{M/B} \frac{N}{B}\right)
$$

**Replacement Selection:** Dengan mempertahankan Min-Heap berukuran $M$ di RAM saat membaca input stream, elemen yang lebih kecil dari elemen terakhir yang ditulis ke run aktif ditahan untuk run berikutnya. Pada data acak, teknik ini menghasilkan run sepanjang rata-rata **$2M$** (mengurangi jumlah run separuhnya!).

---

## 2. Visualisasi External K-Way Merge

```mermaid
flowchart LR
    F["File Besar N >> M"] --> R1["Chunk 1..K di-sort di RAM"]
    R1 --> D["Run Files Terurut di Disk"]
    D --> H["Min-Heap Ukuran K (Streaming)"]
    H --> O["Output Terurut Final"]
```

---

## 3. Implementasi & verifikasi

Project mandiri tersedia di [kode/ExternalSortLab.slnx](kode/ExternalSortLab.slnx):
- [ExternalMergeSorter.cs](kode/src/ExternalSortLab/ExternalMergeSorter.cs): `KWayMerge` ($O(N \log K)$) serta `ExternalSortFile` streaming antar file disk dengan batas run deterministik.
- [ExternalSortTests.cs](kode/tests/ExternalSortLab.Tests/ExternalSortTests.cs): memverifikasi pengurutan 10.000 integer di disk dengan batas 750 integer/run (14 file run sementara).

> [!IMPORTANT]
> **Di dunia nyata:** PostgreSQL (`work_mem`) dan SQL Server (`Sort` operator di `tempdb`) menerapkan External Merge Sort persis seperti pola ini—jika data melebihi `work_mem`, query berpindah ke `External Merge Disk` menggunakan K-way merge run sementara.

> [!WARNING]
> **Jebakan:** Mengatur $K$ (jumlah run yang di-merge sekaligus) terlalu besar tanpa menyisakan buffer baca per file—jika $K$ mendekati batas file descriptor OS (`ulimit -n`) atau membuat buffer disk terlalu kecil ($< 4$ KB), disk seek random akan menghancurkan throughput I/O.

---

## Latihan

[Pembahasan dan solusi bekerja](solusi/README.md).

1. **Teori:** Berapa pass merge yang dibutuhkan untuk mengurutkan 1 TB data dengan RAM 8 GB dan ukuran blok buffer 1 MB ($K \approx 8.000$)?
2. **Implementasi:** Implementasikan fungsi `GenerateRunsReplacementSelection` berbasis Min-Heap dan uji bahwa panjang rata-rata run pada 10.000 angka acak mendekati $2M$.
3. **Verifikasi:** Jalankan `dotnet test -c Release` di folder `kode/`.

---

## Ringkasan

- External Merge Sort meminimalkan I/O acak dengan memproses run berurutan berukuran RAM $M$ lalu menggabungkannya via K-way Min-Heap.
- Biaya I/O total adalah $\Theta\!\left(\frac{N}{B} \log_{M/B}\frac{N}{B}\right)$ block transfer.
- K-way merge juga dipakai langsung pada proses Compaction SSTable di LSM-Tree (Modul M35 dan Capstone Storage Engine).

---

← [11 · Order statistics: Quickselect & Median-of-Medians](../11-order-statistics-dan-median-of-medians/README.md) · [Bagian II](../README.md) · [Silabus](../../../SILABUS.md) · [13 · Binary Search Tree & Order-Statistic Tree](../../bagian-3-pohon-dan-indexing/13-bst-dan-order-statistic-tree/README.md) →
