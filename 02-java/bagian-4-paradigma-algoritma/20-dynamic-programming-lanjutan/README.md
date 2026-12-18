# Modul 20 · DP lanjutan: interval, tree, bitmask & digit DP

> **Track:** Java (Java 25 / Maven) · **Bagian IV:** Paradigma perancangan algoritma · **Estimasi:** ±4 jam · **Prasyarat:** M19 · State, transisi, dan rekonstruksi DP.

Modul ini membahas empat pola DP lanjutan terpenting: **Interval DP** ($\Theta(n^3)$), **Tree DP + Rerooting** ($\Theta(n)$), **Bitmask TSP** Held-Karp ($O(n^2 2^n)$), dan **Digit DP**.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Menyusun transisi Interval DP pada `matrixChainOrder`.
2. Menerapkan teknik Rerooting pada `sumOfDistancesInTree` dalam $\Theta(n)$.
3. Memangkas kompleksitas TSP menjadi $O(n^2 2^n)$ dengan Bitmask DP dan menghitung batasan digit dengan Digit DP.

---

## 1. Pemilihan model state DP lanjutan

```mermaid
flowchart LR
    P["Pilih model state DP lanjutan"] --> I{"Berbasis rentang [i, j]?"}
    I -- "Ya" --> INT["Interval DP O(n^3)"]
    I -- "Tidak" --> T{"Pada struktur pohon?"}
    T -- "Ya" --> TR["Tree DP + Rerooting O(n)"]
    T -- "Tidak" --> BM["Bitmask DP O(n^2 2^n) / Digit DP"]
```

---

## Implementasi & verifikasi

Implementasi tersedia pada project Maven mandiri [kode/pom.xml](kode/pom.xml):
- [AdvancedDp.java](kode/src/main/java/com/handbook/dsa/m20/AdvancedDp.java)
- [AdvancedDpTest.java](kode/src/test/java/com/handbook/dsa/m20/AdvancedDpTest.java)

```powershell
Set-Location kode
.\mvnw.cmd -B test
```

> [!IMPORTANT]
> **Di dunia nyata:** Perencana join basis data memakai Interval DP, sedangkan routing pengiriman kecil ber-time-window memakai varian Bitmask DP (seperti pada Capstone Routing Engine M3).

> [!WARNING]
> **Jebakan:** Ukuran tabel Bitmask DP `dp[1 << n][n]` tumbuh eksponensial; pada $n > 20$, konsumsi heap JVM cepat melampaui gigabyte.

---

## Latihan

1. Hitung jumlah state pada Held-Karp TSP untuk $n = 16$.
2. Modifikasi `matrixChainOrder` untuk mencetak urutan tanda kurung optimal.

## Ringkasan

- Interval DP mengisi rentang dari yang pendek ke panjang, sedangkan rerooting menyebarkan hasil antarakar.
- Held-Karp mengodekan himpunan kunjungan dengan bitmask dan memakai $O(n^2 2^n)$ waktu.
- Digit DP merangkum prefix angka lewat state dan flag batas, bukan enumerasi setiap angka.

**Solusi latihan:** [Lihat pembahasan](solusi/README.md).

---

← [19 · Dynamic Programming: optimal substructure & memoization vs tabulation](../19-dynamic-programming-dasar/README.md) · [Bagian IV](../README.md) · [Silabus](../../../SILABUS.md) · [21 · Greedy algorithms & pengantar teori matroid](../21-greedy-dan-teori-matroid/README.md) →
