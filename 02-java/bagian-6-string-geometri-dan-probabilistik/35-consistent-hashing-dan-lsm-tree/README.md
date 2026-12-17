# Modul 35 · Consistent hashing & arsitektur LSM-Tree

> **Track:** Java (Java 25 / Maven) · **Bagian VI:** String, geometri & struktur probabilistik · **Estimasi:** ±4 jam · **Status:** Selesai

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

← [34 · Struktur data probabilistik: Bloom Filter, Count-Min Sketch & HyperLogLog](../34-probabilistic-data-structures/README.md) · [Bagian VI](../README.md) · [Silabus](../../../SILABUS.md) · [36 · Persistent & immutable data structures](../36-persistent-data-structures/README.md) →
