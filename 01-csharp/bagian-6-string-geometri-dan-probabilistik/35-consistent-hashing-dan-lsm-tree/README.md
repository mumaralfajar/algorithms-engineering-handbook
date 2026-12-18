# Modul 35 · Consistent hashing & arsitektur LSM-Tree

> **Track:** C# (C# 14 / .NET 10) · **Bagian VI:** String, geometri & struktur probabilistik · **Estimasi:** ±4 jam · **Status:** Selesai · **Prasyarat:** M05 (hash table), graf dasar (M25) dan konsep storage.

Sistem penyimpanan terdistribusi menghadapi dua tantangan klasik: memetakan kunci ke shard tanpa rehashing massal saat node bertambah (Consistent Hashing), dan menyerap throughput tulis tinggi tanpa random I/O disk yang mahal (Log-Structured Merge-Tree dengan Bloom Filter).

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Mengimplementasikan Consistent Hashing Ring dengan Virtual Nodes dan membuktikan perpindahan kunci mendekati $1/N$ saat menambah node ke-$N$.
2. Memahami alur tulis LSM-Tree: MemTable $\to$ Immutable SSTable + Tombstone untuk delete.
3. Mengukur penghematan scan SSTable pada negative lookup menggunakan Bloom Filter per SSTable.

---

## Consistent Hashing & LSM-Tree

| Komponen | Masalah yang Diselesaikan | Kompleksitas | Trade-off |
|---|---|---|---|
| Consistent Hash Ring + Virtual Nodes | Rebalancing shard minimal saat scale-out | $O(\log(N \cdot R))$ | Memori ring $N \cdot R$ slot |
| MemTable + SSTable (LSM-Tree) | Mengubah random write menjadi sequential flush | Write $O(\log M)$ di RAM | Read Amplification pada banyak run |
| Bloom Filter per SSTable | Menghindari binary search SSTable untuk kunci tak ada | $O(k)$ bit lookup | Memori ekstra ~10 bit per kunci |

```mermaid
flowchart TD
    K["Operasi TryGet(key) pada LSM-Tree"] --> MEM{"Apakah key ada di MemTable?"}
    MEM -- "Ya" --> RET["Kembalikan nilai atau tombstone"]
    MEM -- "Tidak" --> BL{"Apakah Bloom Filter SSTable menyatakan mungkin ada?"}
    BL -- "Tidak" --> SKIP["Lewati SSTable tanpa disk read"]
    BL -- "Ya" --> BS["Binary Search SSTable O(log N)"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Apache Cassandra, DynamoDB, dan CockroachDB menggabungkan Consistent Hashing (distribusi partisi) dengan LSM-Tree + Bloom Filter (storage engine lokal tiap node).

> [!WARNING]
> **Jebakan:** Tanpa Virtual Nodes, hash ring dengan sedikit node fisik mengalami ketimpangan distribusi beban yang parah (skewed ring). Dengan 100–256 virtual nodes per node fisik, varians beban antar-node turun drastis.

---

## Implementasi & kompleksitas

Implementasi tersedia di [DistributedStructures.cs](kode/src/DistributedStructuresLab/DistributedStructures.cs) dan diuji pada [DistributedStructuresTests.cs](kode/tests/DistributedStructuresLab.Tests/DistributedStructuresTests.cs).

```powershell
Set-Location kode
dotnet test -c Release
```

---

## Bukti dan analisis

Pada consistent hashing, successor clockwise menetapkan shard key. Penambahan node hanya mengambil interval dari successor lama; untuk N node seimbang, ekspektasi perpindahan sekitar 1/(N+1). Pada LSM, lookup memeriksa generasi terbaru dahulu; tombstone terbaru menutupi nilai lama sampai compaction aman.

Rujukan teknis: [Dynamo: Amazon’s Highly Available Key-value Store](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf), yang membahas consistent hashing dan partisi key pada sistem terdistribusi.

## Latihan

1. Node ring di 10,40,70,90; key di 65. Tambahkan node 60: rentang mana berpindah?
2. Susun lookup ketika tombstone terbaru menutupi nilai di SST lama.

[Solusi lengkap dan pembahasan langkah demi langkah](solusi/README.md).

---

## Ringkasan

- Penambahan 1 node ke klaster $N$ node pada Consistent Hashing hanya memindahkan sekitar $\frac{1}{N+1}$ bagian kunci.
- Pada LSM-Tree, penghapusan tidak menimpa disk di tempat, melainkan menulis penanda tombstone agar generasi lama tetap tertutupi hingga compaction.

---

← [34 · Struktur data probabilistik: Bloom Filter, Count-Min Sketch & HyperLogLog](../34-probabilistic-data-structures/README.md) · [Bagian VI](../README.md) · [Silabus](../../../SILABUS.md) · [36 · Persistent & immutable data structures](../36-persistent-data-structures/README.md) →
