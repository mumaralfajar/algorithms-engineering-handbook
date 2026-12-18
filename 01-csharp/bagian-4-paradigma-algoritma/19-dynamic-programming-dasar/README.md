# Modul 19 · Dynamic Programming: optimal substructure & memoization vs tabulation

> **Track:** C# (C# 14 / .NET 10) · **Bagian IV:** Paradigma perancangan algoritma · **Estimasi:** ±4 jam · **Prasyarat:** Modul 18 (konsep dan implementasi sebelumnya pada track ini).

Banyak persoalan optimasi kombinatorial memiliki ruang solusi eksponensial $\Omega(2^n)$ jika diselesaikan dengan enumerasi naif, namun subproblemnya saling tumpang tindih (overlapping subproblems). **Dynamic Programming (DP)** memecah persoalan menjadi graf dependensi asiklik berarah (**Subproblem DAG**), menyimpan hasil setiap state tepat satu kali, lalu merekonstruksi solusi optimalnya.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan dua syarat mutlak DP: **Optimal Substructure** dan **Overlapping Subproblems** pada Subproblem DAG.
2. Membandingkan **Top-Down Memoization** dan **Bottom-Up Tabulation** beserta optimasi memori rolling-array.
3. Mengimplementasikan LCS, 0/1 Knapsack beserta rekonstruksi pilihan item, dan Edit Distance dengan verifikasi oracle brute-force.

---

## 1. Subproblem DAG & memoization vs tabulation

- **Top-Down Memoization:** Menjelajahi Subproblem DAG secara rekursif sesuai permintaan (lazy), hanya menghitung state yang benar-benar dibutuhkan, namun menanggung overhead call stack.
- **Bottom-Up Tabulation:** Mengisi tabel DP mengikuti **topological order** Subproblem DAG secara iteratif tanpa rekursi, ramah terhadap CPU cache dan mudah dipadatkan ruangnya (misalnya dua baris `prev`/`curr` pada `EditDistance`).

```mermaid
flowchart LR
    DAG["Subproblem DAG tanpa siklus"] --> DIR{"Hanya sebagian kecil state terpakai?"}
    DIR -- "Ya" --> MEM["Top-Down Memoization (DFS + cache)"]
    DIR -- "Tidak" --> TAB["Bottom-Up Tabulation (iteratif, cache-friendly)"]
```

---

## 2. LCS, Knapsack 0/1 & rekonstruksi solusi

Pada **0/1 Knapsack**, state $\text{dp}[i][c]$ menyatakan nilai maksimum dari $i$ item pertama dengan batas kapasitas $c$:

$$
\text{dp}[i][c] = \max\!\left(\text{dp}[i-1][c], \; \text{dp}[i-1][c - w_i] + v_i\right)
$$

Untuk merekonstruksi item yang dipilih, cukup telusuri balik dari $(n, W)$: item ke-$i$ dipilih jika $\text{dp}[i][c] \neq \text{dp}[i - 1][c]$, lalu kurangi $c \leftarrow c - w_i$.

---

## Implementasi & verifikasi

Implementasi tersedia pada project mandiri [kode/DpBasicsLab.slnx](kode/DpBasicsLab.slnx):
- [kode/src/DpBasicsLab/DpBasics.cs](kode/src/DpBasicsLab/DpBasics.cs): `LcsWithReconstruction`, `Knapsack01WithItems`, `Knapsack01Memoized`, dan `EditDistance`.
- [kode/tests/DpBasicsLab.Tests/DpBasicsTests.cs](kode/tests/DpBasicsLab.Tests/DpBasicsTests.cs): uji LCS/Edit Distance serta differential oracle 30 kasus acak 0/1 Knapsack (tabulation vs memoization vs brute-force $O(2^n)$).

```powershell
Set-Location kode
dotnet test -c Release
```

> [!IMPORTANT]
> **Di dunia nyata:** Algoritma diff (`git diff` berbasis variasi LCS/Myers), spell checker & fuzzy search (Edit Distance), dan perencana pemilihan segmen compaction pada Storage Engine (0/1 Knapsack beranggaran I/O) semuanya bertumpu pada DP klasik.

> [!WARNING]
> **Jebakan:** Jika transisi DP memiliki ketergantungan siklik (bukan DAG), memoization akan mengalami infinite recursion / stack overflow. Selalu pastikan ada ukuran parameter yang menyusut ketat pada setiap transisi.

---

## Latihan

[Pembahasan dan solusi bekerja](solusi/README.md).

1. Buktikan bahwa `EditDistance` memiliki optimal substructure dengan argumen cut-and-paste.
2. Ubah `Knapsack01WithItems` agar memakai satu array 1D berukuran `capacity + 1` untuk menghitung nilai optimal (jelaskan mengapa loop kapasitas harus berjalan mundur).

## Ringkasan

- DP memecah masalah menjadi submasalah yang berulang pada DAG dependensi; memoization mengikuti kebutuhan, tabulation mengikuti urutan topologis.
- Edit distance memilih minimum dari substitusi, penghapusan, dan penyisipan setelah menentukan kesesuaian karakter terakhir.
- Knapsack 0/1 memerlukan tiap item dipakai paling banyak sekali; iterasi kapasitas menurun mencegah membaca nilai yang baru ditulis pada item yang sama.
- Rekonstruksi solusi memerlukan keputusan predecessor, dengan biaya waktu umumnya sama dengan pengisian tabel.

---

← [18 · Trie, compressed radix tree & Patricia trie](../../bagian-3-pohon-dan-indexing/18-trie-dan-radix-tree/README.md) · [Bagian IV](../README.md) · [Silabus](../../../SILABUS.md) · [20 · DP lanjutan: interval, tree, bitmask & digit DP](../20-dynamic-programming-lanjutan/README.md) →
