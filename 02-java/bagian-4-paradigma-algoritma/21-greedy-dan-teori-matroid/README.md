# Modul 21 · Greedy algorithms & pengantar teori matroid

> **Track:** Java (Java 25 / Maven) · **Bagian IV:** Paradigma perancangan algoritma · **Estimasi:** ±4 jam · **Prasyarat:** M10 · Pengurutan; M19 · Optimasi dan pembuktian.

Algoritma **Greedy** memilih langkah terbaik lokal di setiap tahap. Modul ini membuktikan kapan pilihan Greedy bersifat optimal global melalui **Exchange Argument** serta kerangka aljabar **Matroid** (Hereditary & Exchange Property).

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan Interval Scheduling dan Huffman Coding dengan Exchange Argument.
2. Menyatakan aksioma Matroid $(S, \mathcal{I})$ dan Teorema Rado-Edmonds.
3. Mengimplementasikan Interval Scheduling, Huffman Coding prefix-free, dan Job Scheduling.

---

## 1. Struktur matroid & keputusan greedy

```mermaid
flowchart LR
    PRB["Persoalan optimasi himpunan"] --> MAT{"Memenuhi Hereditary & Exchange Property?"}
    MAT -- "Ya" --> GRD["Greedy (urutkan bobot lalu pilih) dijamin optimal"]
    MAT -- "Tidak" --> DPB["Perlu DP / Branch-and-Bound / pembuktian khusus"]
```

---

## Implementasi & verifikasi

Implementasi tersedia pada project Maven mandiri [kode/pom.xml](kode/pom.xml):
- [GreedyMatroid.java](kode/src/main/java/com/handbook/dsa/m21/GreedyMatroid.java)
- [GreedyMatroidTest.java](kode/src/test/java/com/handbook/dsa/m21/GreedyMatroidTest.java)

```powershell
Set-Location kode
.\mvnw.cmd -B test
```

> [!IMPORTANT]
> **Di dunia nyata:** Kompresi DEFLATE (`java.util.zip`), Kruskal MST, dan penjadwalan task berbatas tenggat bertumpu pada sifat Greedy dan Matroid.

> [!WARNING]
> **Jebakan:** Greedy rasio nilai/berat gagal pada 0/1 Knapsack karena himpunan kelayakan kapasitas bukan Matroid (melanggar Exchange Property).

---

## Latihan

1. Buktikan bahwa subset pekerjaan yang dapat selesai sebelum tenggat membentuk Matroid.
2. Buat counterexample 3 item di mana Greedy gagal pada 0/1 Knapsack.

## Ringkasan

- Greedy memerlukan bukti bahwa pilihan lokal dapat diperluas menjadi solusi optimal.
- Exchange argument membuktikan strategi interval, sedangkan aksioma matroid menjelaskan kelas masalah dengan greedy yang valid.
- Kelayakan knapsack 0/1 bukan matroid sehingga urutan rasio nilai/berat tidak selalu optimal.

**Solusi latihan:** [Lihat pembahasan](solusi/README.md).

---

← [20 · DP lanjutan: interval, tree, bitmask & digit DP](../20-dynamic-programming-lanjutan/README.md) · [Bagian IV](../README.md) · [Silabus](../../../SILABUS.md) · [22 · Backtracking, pruning & branch-and-bound](../22-backtracking-dan-branch-and-bound/README.md) →
