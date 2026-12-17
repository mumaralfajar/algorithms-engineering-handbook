# Capstone · Mini Embedded Storage Engine

> **Track:** C# 14 (.NET 10) · Dibangun bertahap dalam 5 milestone (`M1`–`M5`)

Proyek akhir Track C# adalah membangun **Mini Embedded Storage Engine** berbasis disk/page dan LSM-Tree dari nol—menggabungkan struktur data linear, pohon indexing, struktur probabilistik, dan optimasi memori `Span<T>`.

---

## Peta milestone (`M1`–`M5`)

| Milestone | Dikerjakan setelah | Fase | Komponen & Algoritma yang Dibangun |
|---|---|---|---|
| **M1** | Bagian I | 2 | Buffer Pool (`LRU` via Hash Table + Doubly Linked List $O(1)$) & Write-Ahead Log (`WAL`) CRC32 |
| **M2** | Bagian III | 3 | B+Tree Page Index (split/merge & range scan) + MemTable berbasis SkipList |
| **M3** | Bagian IV | 4 | Optimasi Compaction Window (Greedy / DP pemilih SSTable) & Binary Search page offset |
| **M4** | Bagian V | 5 | Dependency Graph compaction & deteksi siklus referensi snapshot |
| **M5** | Bagian VII | 7 | Bloom Filter per SSTable, Concurrent Lock-Free MemTable, & suite benchmark `BenchmarkDotNet` |

---

## Status implementasi

- **Milestone M1 (Selesai):** Implementasi tersedia di [kode/MiniStorage.slnx](kode/MiniStorage.slnx) mencakup `Crc32Checksum`, `LruBufferPool<TKey, TValue>` $O(1)$ dengan `AssertInvariants()`, `WriteAheadLog` biner (deteksi korupsi CRC32 & pemotongan aman torn write), serta `MiniStorageEngineM1`.
- **Milestone M2 (Selesai):** Menambahkan `SkipListMemTable` terurut (dengan tombstone & PRNG deterministik), `BPlusTreePageIndex` (split/borrow/merge + `RangeScan`), serta fasad `MiniStorageEngineM2` yang memadukan WAL, auto-flush MemTable ke B+Tree, LRU cache, dan `RangeScan` lintas MemTable + B+Tree.
- **Milestone M3 (Selesai):** Menambahkan `SstPageBlock` (blok SSTable kontigu dengan Binary Search offset $O(\log N)$), `CompactionPlanner` (0/1 Knapsack DP vs Greedy Ratio beranggaran I/O), dan fasad `MiniStorageEngineM3` dengan bottommost tombstone purging.
- **Milestone M4 (Selesai):** Menambahkan `CompactionDependencyGraph` (Kahn Topological Sort, Tarjan SCC untuk deteksi siklus referensi korup, dan BFS reachability untuk garbage collection) serta fasad `MiniStorageEngineM4` dengan snapshot pinning dan penolakan siklus antar-snapshot.
- **Milestone M5 (Selesai):** Menambahkan `SstBloomFilter` (Bloom Filter 64-bit per blok SSTable untuk memotong negative lookup), `LockFreeMemTable` konkuren (`ConcurrentDictionary` + `Interlocked` sequence), serta fasad final `MiniStorageEngineM5` lengkap dengan `RunMicroBenchmark`.

```powershell
Set-Location kode
dotnet test -c Release
```

```mermaid
flowchart LR
    W["Write Request"] --> WAL["WAL Append"]
    WAL --> MEM["SkipList MemTable"]
    MEM --> SST["SSTable + Bloom Filter"]
    R["Read / Range Scan"] --> LRU["LRU Page Cache"]
    LRU --> BT["B+Tree / SSTable Index"]
```

---

← [Track C#](../README.md) · [Silabus](../../SILABUS.md)
