# Modul 35 · Consistent hashing & arsitektur LSM-Tree

> **Track:** Java (Java 25 / Maven) · **Bagian VI:** String, geometri & struktur probabilistik · **Estimasi:** ±4 jam · **Status:** Selesai
> **Prasyarat:** M05 (hash tables), M34 (Bloom Filter), sorting/tree map, dan konsep storage.

Consistent Hashing memecah ruang hash menjadi cincin virtual nodes agar penambahan atau penghapusan server hanya memindahkan $\sim 1/N$ kunci. Di tingkat node lokal, LSM-Tree (Log-Structured Merge-Tree) menyerap throughput tulis tinggi lewat MemTable lalu melakukan flush ke SSTable immutable yang dilindungi Bloom Filter.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Mengimplementasikan Consistent Hashing Ring dengan Virtual Nodes dan perbandingan hash 64-bit unsigned (`Long.compareUnsigned`).
2. Memahami alur MemTable (`TreeMap`) $\to$ Immutable SSTable + Tombstone pada LSM-Tree.
3. Mengukur pengurangan disk/SSTable scan pada negative lookup berkat Bloom Filter per SSTable.

---

## Consistent Hashing & LSM-Tree

| Komponen | Masalah yang Diselesaikan | Kompleksitas | Trade-off |
|---|---|---|---|
| Consistent Hash Ring + Virtual Nodes | Minimal key movement saat scale-out | $O(\log(N \cdot R))$ | Memori ring $N \cdot R$ entri |
| MemTable + SSTable | Sequential write menggantikan random write | Write $O(\log M)$ di RAM | Perlu membaca beberapa run saat lookup |
| Bloom Filter per SSTable | Menghindari `Arrays.binarySearch` pada kunci hilang | $O(k)$ bit probe | Memori ekstra ~10 bit per kunci |

```mermaid
flowchart TD
    K["Operasi get(key) pada LSM-Tree"] --> MEM{"Apakah key ada di MemTable?"}
    MEM -- "Ya" --> RET["Kembalikan nilai atau tombstone"]
    MEM -- "Tidak" --> BL{"Apakah Bloom Filter SSTable menyatakan mungkin ada?"}
    BL -- "Tidak" --> SKIP["Lewati SSTable tanpa binary search"]
    BL -- "Ya" --> BS["Binary Search SSTable O(log N)"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Apache Cassandra (berbasis JVM) menggunakan Consistent Hashing untuk partisi token antar-node dan LSM-Tree dengan Bloom Filter di tiap SSTable untuk melayani jutaan operasi tulis per detik.

> [!WARNING]
> **Jebakan:** Di Java, `TreeMap<String, String>` dapat menyimpan nilai `null` sehingga `memTable.get(key) == null` bersifat ambigu antara tidak ada dan tombstone. Selalu periksa `memTable.containsKey(key)` (atau `Arrays.binarySearch >= 0` di SSTable) untuk membedakan keduanya.

---

## Implementasi & kompleksitas

Implementasi tersedia di [DistributedStructures.java](kode/src/main/java/com/handbook/dsa/distributed/DistributedStructures.java) dan diuji pada [DistributedStructuresTest.java](kode/src/test/java/com/handbook/dsa/distributed/DistributedStructuresTest.java).

```powershell
Set-Location kode
.\mvnw.cmd -B test
```

---

## Ringkasan

- Virtual nodes meratakan beban shard dan menjaga perpindahan kunci tetap sekitar $\frac{1}{N+1}$ saat menambah node.
- Bloom Filter memangkas biaya negative lookup di SSTable secara drastis.

---

## Bukti dan analisis

**Batas perpindahan consistent hash.** Dengan hash key seragam pada cincin dan `N` node yang seimbang, menambah node mengambil suatu interval dari successor lama. Tiap key berpindah hanya bila hash-nya jatuh di interval itu; nilai harapan bagian ruang tersebut sekitar `1/(N+1)` untuk node ideal seragam. Virtual node mengurangi variansi ukuran interval, tetapi tidak mengubah jaminan deterministik bahwa hanya rentang lokal yang berubah.

**Tombstone LSM.** Saat pencarian dari MemTable menuju SSTable lama, tombstone yang ditemukan harus menghentikan pencarian dan menandakan penghapusan. Mengabaikannya dapat “menghidupkan kembali” nilai lama. Bloom negative hanya mengizinkan skip file; Bloom positive bukan bukti key ada, sehingga pencarian SSTable tetap wajib.

## Latihan

Ring memiliki token node A:10, B:40, C:80 dan key hash 35, 45, 90. Tentukan owner dengan successor rule. Tambahkan token node D:42; key mana yang pindah? Lalu gambarkan pembacaan `get(k)` ketika MemTable berisi tombstone tetapi SSTable lama masih berisi nilai.

**Praktik:** uji pembandingan token unsigned memakai nilai negatif `long`; uji pula lookup yang Bloom-filter-positive tetapi key tidak ada.

**Rujukan Java:** kontrak [`TreeMap`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/TreeMap.html) mendefinisikan ordering dan `containsKey`; penggunaan `null` sebagai tombstone tetap memerlukan pemeriksaan keberadaan.

Jawaban terurai: [solusi modul 35](solusi/README.md).

---

← [34 · Struktur data probabilistik: Bloom Filter, Count-Min Sketch & HyperLogLog](../34-probabilistic-data-structures/README.md) · [Bagian VI](../README.md) · [Silabus](../../../SILABUS.md) · [36 · Persistent & immutable data structures](../36-persistent-data-structures/README.md) →
