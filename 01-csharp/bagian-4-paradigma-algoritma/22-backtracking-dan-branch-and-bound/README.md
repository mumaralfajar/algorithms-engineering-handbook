# Modul 22 · Backtracking, pruning & branch-and-bound

> **Track:** C# (C# 14 / .NET 10) · **Bagian IV:** Paradigma perancangan algoritma · **Estimasi:** ±3 jam · **Prasyarat:** Modul 21 (konsep dan implementasi sebelumnya pada track ini).

Untuk persoalan NP-Hard atau pencacahan kendala (constraint satisfaction) di mana struktur subproblem tidak dapat diringkas menjadi tabel DP polinomial, **Backtracking** menelusuri pohon ruang pencarian secara mendalam dan memangkas cabang sesegera mungkin ketika kendala dilanggar. **Branch-and-Bound** melangkah lebih jauh pada persoalan optimasi dengan menghitung batas atas (upper bound) relaksasi agar cabang yang mustahil melampaui solusi terbaik saat ini langsung dipangkas.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Memangkas pohon pencarian Backtracking memakai representasi bitmask dan heuristik **Minimum Remaining Values (MRV)**.
2. Mengimplementasikan solver N-Queens dan Sudoku dengan constraint propagation cepat.
3. Menerapkan Branch-and-Bound pada 0/1 Knapsack memakai upper bound fraksional dan mengukur pengurangan simpul yang dikunjungi.

---

## 1. Constraint pruning & Branch-and-Bound

- **Backtracking + Bitmask (N-Queens):** Pelacakan kolom dan dua diagonal cukup memakai tiga integer 32-bit (`cols`, `diag1`, `diag2`) serta ekstraksi bit terendah `available & -available` dalam $O(1)$.
- **Sudoku MRV:** Selalu memilih sel kosong dengan jumlah kandidat legal paling sedikit untuk memicu kegagalan sedini mungkin (fail-first).
- **Branch-and-Bound (0/1 Knapsack):** Mengurutkan item berdasarkan rasio `value / weight` menurun, lalu menghitung batas atas kontinyu (LP relaxation). Jika `UpperBound(idx, curW, curV) <= bestValue`, seluruh subpohon di bawah simpul tersebut dipangkas.

```mermaid
flowchart LR
    NODE["Simpul pencarian saat ini"] --> FEAS{"Memenuhi kendala kapasitas/aturan?"}
    FEAS -- "Tidak" --> PRUNE["Pangkas cabang (infeasible)"]
    FEAS -- "Ya" --> BND{"UpperBound > bestValue?"}
    BND -- "Tidak" --> PRUNE2["Pangkas cabang (bound pruning)"]
    BND -- "Ya" --> EXP["Ekspansi anak (ambil / lewati)"]
```

---

## Implementasi & verifikasi

Implementasi tersedia pada project mandiri [kode/BacktrackingLab.slnx](kode/BacktrackingLab.slnx):
- [kode/src/BacktrackingLab/BacktrackingSolvers.cs](kode/src/BacktrackingLab/BacktrackingSolvers.cs): `CountNQueens`, `SolveSudoku`, dan `BranchAndBoundKnapsack`.
- [kode/tests/BacktrackingLab.Tests/BacktrackingTests.cs](kode/tests/BacktrackingLab.Tests/BacktrackingTests.cs): verifikasi N-Queens ($n = 1 \dots 10$), validasi Sudoku, dan differential oracle `BranchAndBoundKnapsack` terhadap DP pada $n = 22$.

```powershell
Set-Location kode
dotnet test -c Release
```

> [!IMPORTANT]
> **Di dunia nyata:** Solver MILP (Mixed-Integer Linear Programming), SAT/SMT solver (seperti Z3), dan optimasi penjadwalan logistik menggunakan Branch-and-Bound serta MRV/CDCL untuk menyelesaikan instans ribuan variabel yang mustahil diselesaikan brute-force.

> [!WARNING]
> **Jebakan:** Mengabaikan pengurutan item atau memilih variabel secara naif (bukan MRV) membuat pohon pencarian meledak eksponensial sebelum pemangkasan sempat terjadi.

---

## Latihan

[Pembahasan dan solusi bekerja](solusi/README.md).

1. Bandingkan jumlah `VisitedNodes` pada `BranchAndBoundKnapsack` untuk $n = 22$ dengan dan tanpa pemangkasan `UpperBound`.
2. Ubah `SolveSudoku` menjadi penghitung semua solusi yang valid untuk memverifikasi keunikan sebuah papan Sudoku.

## Analisis kompleksitas dan kebenaran

Jika faktor percabangan maksimum adalah $b$ dan kedalaman keputusan $d$, pencarian tanpa pruning memiliki batas terburuk $O(b^d)$ waktu dan $O(d)$ ruang rekursif (di luar state). Pruning hanya aman jika syarat yang dilanggar memang mustahil diperbaiki, atau bound optimistis tidak dapat mengalahkan solusi terbaik yang telah ditemukan. Karena itu pruning mempertahankan kelengkapan pencarian optimum; jumlah node aktual bergantung pada data dan urutan cabang.

## Ringkasan

- Backtracking membangun kandidat secara inkremental dan memutus cabang segera saat constraint tidak mungkin dipenuhi.
- Branch-and-bound memakai bound optimistis untuk menolak subpohon yang tidak dapat memperbaiki incumbent, sambil tetap menjamin optimum.
- Batas terburuk tetap eksponensial; kualitas pruning memengaruhi praktik tetapi tidak menghapus kasus terburuk.
- Untuk menghitung semua solusi (misalnya Sudoku), jangan berhenti pada solusi pertama dan gunakan penghitung dengan state yang dipulihkan saat backtrack.

---

← [21 · Greedy algorithms & pengantar teori matroid](../21-greedy-dan-teori-matroid/README.md) · [Bagian IV](../README.md) · [Silabus](../../../SILABUS.md) · [23 · Two pointers, sliding window & binary search on answer](../23-two-pointers-sliding-window-dan-binary-search/README.md) →
