# Modul 34 · Struktur data probabilistik: Bloom Filter, Count-Min Sketch & HyperLogLog

> **Track:** C# (C# 14 / .NET 10) · **Bagian VI:** String, geometri & struktur probabilistik · **Estimasi:** ±4 jam · **Status:** Selesai · **Prasyarat:** M05 (hashing), probabilitas dasar dan analisis ekspektasian.

Ketika himpunan data mencapai miliaran entri, menyimpan `HashSet<string>` atau `Dictionary<string, long>` persis di RAM tidak lagi ekonomis. Struktur data probabilistik menukar sedikit ketepatan deterministik dengan penghematan memori hingga 100×–1000× menggunakan ruang sublinear $O(1)$ per elemen.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Menghitung jumlah bit optimal $m = \lceil -n \ln p / (\ln 2)^2 \rceil$ dan jumlah hash $k$ pada Bloom Filter beserta jaminan nol false negative.
2. Menganalisis batas galat aditif Count-Min Sketch ($\hat{f}_x \le f_x + \varepsilon \|f\|_1$ dengan probabilitas $\ge 1 - \delta$).
3. Mengimplementasikan HyperLogLog berbasis `BitOperations.LeadingZeroCount` untuk estimasi kardinalitas miliaran item unik dalam beberapa kilobyte saja.

---

## Perbandingan tiga struktur probabilistik

| Struktur | Pertanyaan yang Dijawab | Jenis Galat | Memori Khas |
|---|---|---|---|
| Bloom Filter | Apakah $x \in S$? | False positive $\le p$; 0 false negative | ~10 bit per elemen ($p = 1\%$) |
| Count-Min Sketch | Berapa frekuensi $x$? | Tidak pernah underestimate (hanya overestimate) | $O((1/\varepsilon) \ln(1/\delta))$ |
| HyperLogLog | Berapa $|S|$ (jumlah elemen unik)? | Galat standar $\approx 1.04 / \sqrt{m}$ | ~1.5–4 KB untuk $p = 12$ |

```mermaid
flowchart TD
    Q{"Pertanyaan apa yang perlu dijawab pada stream data besar?"}
    Q -- "Ya, uji keanggotaan set" --> BF["Bloom Filter (0 false negative)"]
    Q -- "Tidak" --> F{"Apakah butuh estimasi frekuensi atau heavy hitters?"}
    F -- "Ya" --> CMS["Count-Min Sketch (ambil nilai minimum antar-baris)"]
    F -- "Tidak" --> HLL["HyperLogLog (rata-rata harmonik leading zeros)"]
```

> [!IMPORTANT]
> **Di dunia nyata:** RocksDB/Cassandra memakai Bloom Filter untuk menghindari disk seek yang sia-sia; Redis menyediakan `BF.*`, `CMS.*`, dan `PFADD`/`PFCOUNT` (HyperLogLog) untuk analitik real-time.

> [!WARNING]
> **Jebakan:** Menggunakan `string.GetHashCode()` di .NET tidak bersifat deterministik antar-proses (randomized per eksekusi untuk mitigasi HashDoS) dan tidak cocok untuk struktur data yang disimpan ke disk. Selalu gunakan fungsi hash deterministik seperti FNV-1a + SplitMix64 atau xxHash64.

---

## Implementasi & kompleksitas

Implementasi tersedia di [ProbabilisticStructures.cs](kode/src/ProbabilisticLab/ProbabilisticStructures.cs) dan diuji pada [ProbabilisticTests.cs](kode/tests/ProbabilisticLab.Tests/ProbabilisticTests.cs).

```powershell
Set-Location kode
dotnet test -c Release
```

---

## Bukti dan analisis

Bloom Filter tidak false-negative: insert menyetel k bit dan bit tidak dihapus, sehingga item tersimpan selalu lolos query. Item lain dapat lolos sebagai false-positive. Perkiraan peluangnya `(1−e^(−kn/m))^k`; optimum k≈(m/n)ln2. Count-Min Sketch hanya overestimate sebab collision menambah counter.

Rujukan teknis: [Bloom, “Space/Time Trade-offs in Hash Coding with Allowable Errors”](https://doi.org/10.1145/362686.362692).

## Latihan

1. Jelaskan hasil query terhadap item yang baru dimasukkan dan terhadap key berbeda dengan hash sama.
2. Sketch melaporkan frekuensi 15 untuk key yang frekuensi sebenarnya 12. Batas arah error?

[Solusi lengkap dan pembahasan langkah demi langkah](solusi/README.md).

---

## Ringkasan

- Double hashing (`h1 + i * h2`) menghasilkan $k$ indeks independen cukup baik hanya dari 2 komputasi hash 64-bit.
- HyperLogLog memadukan rata-rata harmonik di rentang besar dan LinearCounting di rentang kardinalitas kecil.

---

← [33 · Computational geometry: orientation, Convex Hull & Closest Pair](../33-computational-geometry/README.md) · [Bagian VI](../README.md) · [Silabus](../../../SILABUS.md) · [35 · Consistent hashing & arsitektur LSM-Tree](../35-consistent-hashing-dan-lsm-tree/README.md) →
