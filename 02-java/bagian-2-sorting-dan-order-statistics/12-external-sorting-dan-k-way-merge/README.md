# Modul 12 · External sorting, K-way merge & replacement selection

> **Track:** Java (Java 25 / Maven) · **Bagian II:** Sorting & order statistics · **Estimasi:** ±3 jam · **Prasyarat:** F07 · External Memory Model & M09 · Priority Queue.

Saat data melebihi kapasitas JVM heap (`-Xmx`), kita tidak bisa memuat seluruh array ke RAM tanpa `OutOfMemoryError`. **External Merge Sort** memecah file menjadi run terurut berukuran terbatas, lalu menggabungkannya dengan streaming **K-Way Merge** berbasis `PriorityQueue` dan **Buffered Streams Java NIO**.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Menghitung jumlah block transfer $\Theta\!\left(\frac{N}{B}\log_{M/B}\frac{N}{B}\right)$ pada External Memory Model.
2. Mengimplementasikan K-Way Merge $O(N \log K)$ dengan Min-Heap.
3. Menggunakan `Files.newBufferedReader` / `Files.newBufferedWriter` secara streaming untuk mengurutkan dataset disk besar dengan memori RAM tetap.

---

## 1. Analisis External Memory Model (DAM)

Dengan RAM sebesar $M$, ukuran blok disk $B$, dan $K = \lfloor M/B \rfloor - 1$ run yang digabung sekaligus per pass, jumlah pass adalah $\lceil \log_K (N/M) \rceil$ dan total I/O adalah:

$$
\text{I/O}_{\text{total}} = \Theta\!\left(\frac{N}{B} \log_{M/B} \frac{N}{B}\right)
$$

---

## 2. Visualisasi Streaming K-Way Merge di Java NIO

```mermaid
flowchart LR
    I["Input File Besar"] --> R["Run Files (Sorted Chunks)"]
    R --> B["BufferedReader[0..K-1]"]
    B --> PQ["PriorityQueue Min-Heap (K elemen)"]
    PQ --> W["BufferedWriter Output"]
```

---

## 3. Implementasi & verifikasi

Project Maven mandiri tersedia di [kode/pom.xml](kode/pom.xml):
- [ExternalMergeSorter.java](kode/src/main/java/com/handbook/dsa/m12/ExternalMergeSorter.java): `kWayMerge` dan `externalSortFile` menggunakan Java NIO `Files.newBufferedReader`/`Writer`.
- [ExternalSortTest.java](kode/src/test/java/com/handbook/dsa/m12/ExternalSortTest.java): menguji pengurutan 10.000 integer di disk melalui 14 file run sementara.

> [!IMPORTANT]
> **Di dunia nyata:** Pada pemrosesan batch besar di JVM (seperti Kafka Streams RocksDB compaction atau Apache Spark external shuffle spill), menggabungkan beberapa file run terurut memakai K-Way Merge berbuffer adalah pola standar agar heap JVM tidak meledak.

> [!WARNING]
> **Jebakan:** Memanggil `Files.readAllLines()` atau membuka ratusan `BufferedReader` tanpa blok `try/finally` untuk menutup seluruh stream—`readAllLines()` langsung memuat seluruh file ke heap, sementara stream yang bocor menghabiskan file descriptor OS.

---

## Latihan

1. **Teori:** Jelaskan mengapa Replacement Selection menghasilkan run rata-rata sepanjang $2M$ pada data acak.
2. **Implementasi:** Ubah `externalSortFile` agar memakai format biner `DataInputStream`/`DataOutputStream` berbuffer (`BufferedInputStream`) dan ukur selisih waktu vs format teks.
3. **Verifikasi:** Jalankan `.\mvnw.cmd -B test` di folder `kode/`.

---

## Ringkasan

**Solusi latihan:** [Lihat pembahasan](solusi/README.md).

- External Merge Sort menukar akses acak dengan streaming sekuensial berbuffer di Java NIO.
- K-Way Merge menggunakan Min-Heap berukuran $K$ mencapai $O(N \log K)$ waktu dan $O(K)$ memori.
- Selalu tutup seluruh stream reader di blok `finally` dan hapus direktori temporer setelah merge selesai.

---

← [11 · Order statistics: Quickselect & Median-of-Medians](../11-order-statistics-dan-median-of-medians/README.md) · [Bagian II](../README.md) · [Silabus](../../../SILABUS.md) · [13 · Binary Search Tree & Order-Statistic Tree](../../bagian-3-pohon-dan-indexing/13-bst-dan-order-statistic-tree/README.md) →
