# Modul 21 · Greedy algorithms & pengantar teori matroid

> **Track:** C# (C# 14 / .NET 10) · **Bagian IV:** Paradigma perancangan algoritma · **Estimasi:** ±4 jam · **Prasyarat:** Modul 20 (konsep dan implementasi sebelumnya pada track ini).

Algoritma **Greedy** mengambil pilihan terbaik secara lokal di setiap langkah tanpa melihat ke belakang. Pendekatan ini sangat cepat, tetapi sering kali menghasilkan solusi suboptimal jika diterapkan sembarangan (misalnya pada 0/1 Knapsack). Modul ini membahas pembuktian formal **Greedy-Choice Property** melalui **Exchange Argument** serta kerangka aljabar **Teori Matroid** yang menjamin kapan Greedy pasti optimal.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan kebenaran Interval Scheduling dan Huffman Coding dengan teknik Exchange Argument.
2. Menyatakan dua aksioma utama Matroid (Hereditary Property dan Exchange Property).
3. Mengimplementasikan Interval Scheduling, Huffman Coding prefix-free, dan Job Scheduling dengan Deadline.

---

## 1. Greedy-choice property & exchange argument

Untuk membuktikan solusi Greedy $G$ sama optimalnya dengan solusi optimal sembarang $O$:
1. Temukan titik perbedaan pertama antara $G$ dan $O$.
2. Tukar elemen pilihan di $O$ dengan pilihan Greedy di $G$ (**Exchange Argument**) sambil membuktikan bahwa kelayakan (feasibility) terjaga dan nilai objektif tidak memburuk.
3. Ulangi hingga $O$ berubah menjadi $G$.

Pada **Interval Scheduling**, memilih aktivitas dengan waktu selesai (`End`) paling awal selalu menyisakan ruang waktu terbesar bagi aktivitas berikutnya.

---

## 2. Struktur matroid $(S, \mathcal{I})$

Pasangan $(S, \mathcal{I})$ dengan $S$ himpunan elemen dan $\mathcal{I} \subseteq 2^S$ himpunan bagian independen membentuk **Matroid** jika memenuhi:
- **Hereditary Property:** Jika $B \in \mathcal{I}$ dan $A \subseteq B$, maka $A \in \mathcal{I}$.
- **Exchange Property:** Jika $A, B \in \mathcal{I}$ dan $|A| < |B|$, maka terdapat $x \in B \setminus A$ sehingga $A \cup \{x\} \in \mathcal{I}$.

**Teorema Rado-Edmonds:** Untuk setiap matroid berbobot positif, algoritma Greedy (urutkan bobot menurun lalu tambahkan selama tetap independen) **selalu** menghasilkan himpunan independen berbobot maksimum (contohnya Kruskal MST dan Unit-Time Job Scheduling dengan Deadline).

```mermaid
flowchart LR
    PRB["Persoalan optimasi himpunan"] --> MAT{"Memenuhi Hereditary & Exchange Property?"}
    MAT -- "Ya" --> GRD["Greedy (urutkan bobot lalu pilih) dijamin optimal"]
    MAT -- "Tidak" --> DPB["Perlu DP / Branch-and-Bound / pembuktian khusus"]
```

---

## Implementasi & verifikasi

Implementasi tersedia pada project mandiri [kode/GreedyMatroidLab.slnx](kode/GreedyMatroidLab.slnx):
- [kode/src/GreedyMatroidLab/GreedyMatroid.cs](kode/src/GreedyMatroidLab/GreedyMatroid.cs): `MaxNonOverlappingIntervals`, `BuildHuffmanCodes` / `EncodeHuffman` / `DecodeHuffman`, dan `ScheduleJobsWithDeadlines`.
- [kode/tests/GreedyMatroidLab.Tests/GreedyMatroidTests.cs](kode/tests/GreedyMatroidLab.Tests/GreedyMatroidTests.cs): differential oracle Interval Scheduling vs DP $O(n^2)$, verifikasi prefix-free & round-trip Huffman, dan uji matroid Job Scheduling.

```powershell
Set-Location kode
dotnet test -c Release
```

> [!IMPORTANT]
> **Di dunia nyata:** Huffman Coding menjadi tahap akhir kompresi entropi di format DEFLATE (`gzip`, PNG, HTTP compression), sedangkan Greedy matroid mendasari algoritma Kruskal MST dan penjadwalan task berbatas tenggat.

> [!WARNING]
> **Jebakan:** Mengira algoritma Greedy bekerja pada 0/1 Knapsack (mengurutkan rasio `value/weight`) menghasilkan jawaban salah bila item tidak boleh dipecah. Pada kasus non-matroid tersebut, wajib memakai DP atau Branch-and-Bound.

---

## Latihan

[Pembahasan dan solusi bekerja](solusi/README.md).

1. Buktikan bahwa himpunan subset pekerjaan yang dapat dijadwalkan sebelum tenggatnya membentuk sebuah Matroid.
2. Berikan counterexample 3 item di mana Greedy rasio `value/weight` gagal pada 0/1 Knapsack.

## Ringkasan

- Greedy tepat bila pilihan lokal dapat diperluas menjadi solusi optimal; exchange argument menunjukkan cara mengganti pilihan solusi optimum.
- Matroid menggabungkan heredity dan augmentation, yang menjamin algoritma greedy berdasarkan bobot menghasilkan basis/independent set maksimum.
- Jadwal pekerjaan unit-waktu dengan deadline membentuk matroid karena himpunan feasible memenuhi batas kapasitas pada setiap prefix deadline.
- Rasio nilai/berat untuk fractional knapsack tidak otomatis benar untuk 0/1 knapsack karena item tidak dapat dibagi.

---

← [20 · DP lanjutan: interval, tree, bitmask & digit DP](../20-dynamic-programming-lanjutan/README.md) · [Bagian IV](../README.md) · [Silabus](../../../SILABUS.md) · [22 · Backtracking, pruning & branch-and-bound](../22-backtracking-dan-branch-and-bound/README.md) →
