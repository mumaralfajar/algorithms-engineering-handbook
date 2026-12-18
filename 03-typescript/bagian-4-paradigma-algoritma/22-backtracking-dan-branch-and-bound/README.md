# Modul 22 · Backtracking, pruning & branch-and-bound

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian IV:** Paradigma perancangan algoritma · **Estimasi:** ±3 jam · **Status:** Selesai
> **Prasyarat:** M19 (state/rekurensi) dan backtracking dasar.

Ketika suatu masalah NP-hard tidak memiliki skema DP polinomial yang memadai, kita menelusuri state-space tree secara sistematis sambil memangkas cabang yang mustahil menghasilkan solusi sah (Backtracking) atau mustahil melampaui solusi terbaik yang sudah ditemukan (Branch-and-Bound).

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Memodelkan masalah pencacahan dan constraint satisfaction (N-Queens, Sudoku) sebagai state-space tree.
2. Menerapkan bitmask 32-bit serta heuristik Minimum Remaining Values (MRV) untuk memangkas faktor percabangan secara drastis.
3. Membedakan Backtracking (feasibility pruning) dan Branch-and-Bound (optimality pruning menggunakan upper/lower bound relaksasi).

---

## Backtracking vs Branch-and-Bound

| Dimensi | Backtracking | Branch-and-Bound |
|---|---|---|
| Jenis masalah | Constraint satisfaction dan pencacahan solusi | Optimasi global (maksimasi/minimasi) |
| Mekanisme pruning | Pelanggaran constraint parsial | Batas optimis (upper/lower bound) kalah dari incumbent terbaik |
| Heuristik percepatan | MRV, forward checking, bitmask | Pengurutan kandidat berdasarkan rasio terbaik |

```mermaid
flowchart TD
    NODE["Kunjungi Simpul pada State-Space Tree"] --> FEAS{"Apakah state parsial memenuhi seluruh constraint?"}
    FEAS -- "Tidak" --> PRUNE["Pangkas cabang dan backtrack"]
    FEAS -- "Ya" --> BND{"Apakah upper bound masih lebih baik dari solusi terbaik saat ini?"}
    BND -- "Tidak" --> PRUNE
    BND -- "Ya" --> EXP["Perluas cabang anak dengan heuristik MRV atau rasio terbaik"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Solver SAT modern (CDCL), Mixed-Integer Linear Programming (MILP) seperti HiGHS/Gurobi, dan penjadwalan rute logistik berskala industri menggabungkan Branch-and-Bound dengan relaksasi linear untuk memangkas ruang pencarian eksponensial.

> [!WARNING]
> **Jebakan:** Pada `avail & -avail` untuk mengambil lowest set bit di JavaScript/TypeScript, posisi bit $0 \dots 30$ dapat dihitung cepat lewat `Math.clz32(bit) ^ 31`. Pastikan jumlah variabel atau bit per kata tidak melewati 31 jika tetap memakai operasi bitwise 32-bit bertanda.

---

## Implementasi & kompleksitas

Implementasi tersedia di [kode/src/backtracking.ts](kode/src/backtracking.ts) dan diuji pada [kode/tests/backtracking.test.ts](kode/tests/backtracking.test.ts).

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

---

## Ringkasan

- Bitmask `cols`, `diag1`, dan `diag2` membuat pengecekan konflik N-Queens berjalan dalam $O(1)$ per kandidat.
- Heuristik MRV pada Sudoku selalu memilih sel dengan kandidat paling sedikit agar kegagalan terdeteksi sedini mungkin di dekat akar pohon pencarian.
- Relaksasi fraksional pada Branch-and-Bound 0/1 Knapsack memberikan upper bound yang valid tanpa pernah memangkas solusi optimal.

---

## Latihan

> Pembahasan lengkap: [solusi latihan](solusi/README.md).

1. Untuk N-Queens berukuran 4, tuliskan dua solusi sebagai urutan kolom per baris dan jelaskan bagaimana bitmask kolom/diagonal menolak penempatan yang konflik.
2. Knapsack memiliki kapasitas 10 dan item `(berat,nilai) = (6,30), (5,25), (5,20)`. Hitung upper bound relaksasi fraksional pada akar dan pada cabang yang telah mencapai nilai 30 dengan sisa kapasitas 4. Jika incumbent bernilai 50, apakah cabang itu dapat dipangkas?

← [21 · Greedy algorithms & pengantar teori matroid](../21-greedy-dan-teori-matroid/README.md) · [Bagian IV](../README.md) · [Silabus](../../../SILABUS.md) · [23 · Two pointers, sliding window & binary search on answer](../23-two-pointers-sliding-window-dan-binary-search/README.md) →
