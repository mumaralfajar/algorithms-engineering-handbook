# Modul 35 · Consistent hashing & arsitektur LSM-Tree

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian VI:** String, geometri & struktur probabilistik · **Estimasi:** ±4 jam · **Status:** Selesai

Consistent Hashing dengan Virtual Nodes mendistribusikan kunci ke shard secara merata sekaligus menjaga perpindahan kunci tetap sekitar $1/N$ saat menambah node baru. Di setiap node penyimpanan, LSM-Tree menulis ke MemTable di memori dan me-flush ke SSTable immutable yang dilindungi Bloom Filter.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Mengimplementasikan Consistent Hashing Ring 64-bit (`bigint`) dengan Virtual Nodes dan binary search wrap-around.
2. Memahami siklus tulis LSM-Tree: MemTable $\to$ Immutable SSTable + Tombstone untuk operasi hapus.
3. Mengukur penghematan binary search SSTable pada negative lookup menggunakan Bloom Filter per run.

---

## Consistent Hashing & LSM-Tree

| Komponen | Masalah yang Diselesaikan | Kompleksitas | Trade-off |
|---|---|---|---|
| Consistent Hash Ring + Virtual Nodes | Rebalancing shard minimal saat scale-out | $O(\log(N \cdot R))$ | Memori ring $N \cdot R$ entri |
| MemTable + Immutable SSTable | Sequential flush menggantikan random write | Flush $O(M \log M)$ | Read amplification lintas beberapa run |
| Bloom Filter per SSTable | Menghindari binary search pada kunci hilang | $O(k)$ bit lookup | Memori ekstra ~10 bit per kunci |

```mermaid
flowchart TD
    K["Operasi get(key) pada LSM-Tree"] --> MEM{"Apakah key ada di MemTable?"}
    MEM -- "Ya" --> RET["Kembalikan nilai atau null tombstone"]
    MEM -- "Tidak" --> BL{"Apakah Bloom Filter SSTable menyatakan mungkin ada?"}
    BL -- "Tidak" --> SKIP["Lewati SSTable tanpa binary search"]
    BL -- "Ya" --> BS["Binary Search SSTable O(log N)"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Router partisi terdistribusi (DynamoDB, Cassandra) dan embedded key-value store Node.js (LevelDB/RocksDB binding) mengombinasikan konsep partisi ring dengan arsitektur LSM-Tree + Bloom Filter.

> [!WARNING]
> **Jebakan:** Di JavaScript, `Map.get(key)` mengembalikan `undefined` untuk kunci yang tidak ada, sedangkan `null` dapat dipakai untuk menandai tombstone. Jangan menyamakan `null` dan `undefined` dengan `== null` saat membaca SSTable—selalu kembalikan flag `{ found: boolean, value: string | null }` agar tombstone di generasi baru tetap menutupi nilai lama!

---

## Implementasi & kompleksitas

Implementasi tersedia di [kode/src/distributed.ts](kode/src/distributed.ts) dan diuji pada [kode/tests/distributed.test.ts](kode/tests/distributed.test.ts).

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

---

## Ringkasan

- Virtual nodes membuat distribusi kunci jauh lebih seimbang di seluruh node fisik.
- Bloom Filter memangkas scan SSTable secara dramatis ketika query mencari kunci yang tidak ada.

---

← [34 · Struktur data probabilistik: Bloom Filter, Count-Min Sketch & HyperLogLog](../34-probabilistic-data-structures/README.md) · [Bagian VI](../README.md) · [Silabus](../../../SILABUS.md) · [36 · Persistent & immutable data structures](../36-persistent-data-structures/README.md) →
