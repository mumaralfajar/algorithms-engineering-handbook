# Modul 34 · Struktur data probabilistik: Bloom Filter, Count-Min Sketch & HyperLogLog

> **Track:** Java (Java 25 / Maven) · **Bagian VI:** String, geometri & struktur probabilistik · **Estimasi:** ±4 jam · **Status:** Selesai

Struktur data probabilistik memungkinkan kita menjawab pertanyaan keanggotaan, estimasi frekuensi, dan jumlah elemen unik pada stream data raksasa dengan konsumsi memori beberapa kilobyte saja menggunakan array primitif di JVM.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Menghitung ukuran bitset $m$ dan jumlah fungsi hash $k$ optimal untuk Bloom Filter dengan 0 false negative.
2. Menganalisis jaminan tidak pernah underestimate pada Count-Min Sketch.
3. Mengimplementasikan HyperLogLog berbasis `Long.numberOfLeadingZeros` untuk estimasi kardinalitas dalam ruang konstan.

---

## Perbandingan tiga struktur probabilistik

| Struktur | Pertanyaan | Jenis Galat | Memori Khas |
|---|---|---|---|
| Bloom Filter | Apakah $x \in S$? | False positive $\le p$; 0 false negative | ~10 bit per elemen |
| Count-Min Sketch | Berapa frekuensi $x$? | Hanya overestimate | $O((1/\varepsilon) \ln(1/\delta))$ |
| HyperLogLog | Berapa $|S|$ (kardinalitas)? | Galat standar $\approx 1.04/\sqrt{m}$ | ~1.5–4 KB |

```mermaid
flowchart TD
    Q{"Pertanyaan apa yang perlu dijawab pada stream data besar?"}
    Q -- "Ya, uji keanggotaan set" --> BF["Bloom Filter (0 false negative)"]
    Q -- "Tidak" --> F{"Apakah butuh estimasi frekuensi atau heavy hitters?"}
    F -- "Ya" --> CMS["Count-Min Sketch (minimum antar-baris)"]
    F -- "Tidak" --> HLL["HyperLogLog (rata-rata harmonik leading zeros)"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Apache Spark, Guava (`BloomFilter`), dan sistem telemetri Kafka Streams menggunakan HyperLogLog serta Count-Min Sketch untuk menghitung pengguna unik harian dan mendeteksi heavy hitters tanpa out-of-memory.

> [!WARNING]
> **Jebakan:** Operator `%` di Java mengembalikan nilai negatif jika operand `long` bertanda negatif. Selalu gunakan `Long.remainderUnsigned(hash, mod)` saat memetakan hash 64-bit ke indeks array agar tidak memicu `ArrayIndexOutOfBoundsException`.

---

## Implementasi & kompleksitas

Implementasi tersedia di [ProbabilisticStructures.java](kode/src/main/java/com/handbook/dsa/probabilistic/ProbabilisticStructures.java) dan diuji pada [ProbabilisticStructuresTest.java](kode/src/test/java/com/handbook/dsa/probabilistic/ProbabilisticStructuresTest.java).

```powershell
Set-Location kode
.\mvnw.cmd -B test
```

---

## Ringkasan

- Double hashing (`h1 + i * h2`) dengan `h2` ganjil menghasilkan $k$ probe bit independen.
- HyperLogLog memadukan rata-rata harmonik dan LinearCounting pada register yang masih banyak bernilai nol.

---

← [33 · Computational geometry: orientation, Convex Hull & Closest Pair](../33-computational-geometry/README.md) · [Bagian VI](../README.md) · [Silabus](../../../SILABUS.md) · [35 · Consistent hashing & arsitektur LSM-Tree](../35-consistent-hashing-dan-lsm-tree/README.md) →
