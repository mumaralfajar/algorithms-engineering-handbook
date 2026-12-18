# Modul 22 · Backtracking, pruning & branch-and-bound

> **Track:** Java (Java 25 / Maven) · **Bagian IV:** Paradigma perancangan algoritma · **Estimasi:** ±3 jam · **Prasyarat:** M19 · DP; M21 · Greedy dan batas kelayakan.

**Backtracking** menelusuri ruang solusi dan memangkas cabang segera saat kendala dilanggar, sedangkan **Branch-and-Bound** menambahkan batas atas relaksasi untuk memangkas cabang yang mustahil melampaui solusi terbaik saat ini.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Menggunakan bitmask pruning pada N-Queens dan heuristik MRV pada Sudoku.
2. Menerapkan Branch-and-Bound pada 0/1 Knapsack memakai fractional upper bound.
3. Memverifikasi hasil Branch-and-Bound terhadap oracle DP.

---

## 1. Alur pemangkasan Branch-and-Bound

```mermaid
flowchart LR
    NODE["Simpul pencarian saat ini"] --> FEAS{"Memenuhi kendala?"}
    FEAS -- "Tidak" --> PRUNE["Pangkas cabang (infeasible)"]
    FEAS -- "Ya" --> BND{"UpperBound > bestValue?"}
    BND -- "Tidak" --> PRUNE2["Pangkas cabang (bound pruning)"]
    BND -- "Ya" --> EXP["Ekspansi anak"]
```

---

## Implementasi & verifikasi

Implementasi tersedia pada project Maven mandiri [kode/pom.xml](kode/pom.xml):
- [BacktrackingSolvers.java](kode/src/main/java/com/handbook/dsa/m22/BacktrackingSolvers.java)
- [BacktrackingSolversTest.java](kode/src/test/java/com/handbook/dsa/m22/BacktrackingSolversTest.java)

```powershell
Set-Location kode
.\mvnw.cmd -B test
```

> [!IMPORTANT]
> **Di dunia nyata:** Solver MILP dan optimasi rute kendaraan (seperti `BranchAndBoundRouter` pada Capstone Routing Engine M3) mengandalkan lower/upper bound pruning untuk memangkas ruang permutasi eksponensial.

> [!WARNING]
> **Jebakan:** Tanpa pengurutan kandidat yang baik (seperti MRV atau rasio nilai/berat), pemangkasan terjadi terlalu terlambat sehingga waktu eksekusi tetap meledak.

---

## Latihan

1. Hitung rasio simpul yang dipangkas `branchAndBoundKnapsack` pada $n = 22$ dibanding $2^{22}$.
2. Terapkan Sudoku solver untuk menghitung semua solusi yang mungkin pada papan hampir kosong.

## Analisis kebenaran Branch-and-Bound

Untuk knapsack, fractional relaxation membolehkan fraksi item terakhir sehingga nilainya merupakan **upper bound** bagi setiap solusi integer yang berasal dari node pencarian. Karena itu node dengan bound $\le$ nilai solusi layak terbaik tidak mungkin memperbaiki jawaban dan aman dipangkas. Pencarian tetap benar bila setiap node layak yang tidak dipangkas dieksplorasi; batas ini tidak mengubah worst-case eksponensial $O(2^n)$, tetapi dapat memangkas banyak node pada data praktis.

## Ringkasan

- Backtracking membatalkan pilihan ketika prefix tidak lagi memenuhi kendala.
- Branch-and-Bound memangkas node hanya jika bound yang admissible tidak dapat mengalahkan solusi incumbent.
- Urutan kandidat memengaruhi jumlah node yang dikunjungi, bukan kebenaran hasil selama bound tetap valid.

**Solusi latihan:** [Lihat pembahasan](solusi/README.md).

---

← [21 · Greedy algorithms & pengantar teori matroid](../21-greedy-dan-teori-matroid/README.md) · [Bagian IV](../README.md) · [Silabus](../../../SILABUS.md) · [23 · Two pointers, sliding window & binary search on answer](../23-two-pointers-sliding-window-dan-binary-search/README.md) →
