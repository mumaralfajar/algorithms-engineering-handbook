# Modul 19 · Dynamic Programming: optimal substructure & memoization vs tabulation

> **Track:** Java (Java 25 / Maven) · **Bagian IV:** Paradigma perancangan algoritma · **Estimasi:** ±4 jam · **Prasyarat:** M07 · Rekurensi dan analisis; M10 · Array dan indeks.

**Dynamic Programming (DP)** memecah persoalan optimasi menjadi graf ketergantungan asiklik berarah (**Subproblem DAG**), menyimpan hasil setiap state tepat satu kali, lalu merekonstruksi solusi optimalnya tanpa enumerasi ulang eksponensial.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan **Optimal Substructure** dan **Overlapping Subproblems** pada Subproblem DAG.
2. Membandingkan **Top-Down Memoization** vs **Bottom-Up Tabulation** beserta pemadatan memori rolling-array.
3. Mengimplementasikan LCS, 0/1 Knapsack beserta rekonstruksi item, dan Edit Distance.

---

## 1. Subproblem DAG & memoization vs tabulation

```mermaid
flowchart LR
    DAG["Subproblem DAG tanpa siklus"] --> DIR{"Hanya sebagian kecil state terpakai?"}
    DIR -- "Ya" --> MEM["Top-Down Memoization (DFS + cache)"]
    DIR -- "Tidak" --> TAB["Bottom-Up Tabulation (iteratif, cache-friendly)"]
```

## 2. Knapsack 0/1 & rekonstruksi

$$
\text{dp}[i][c] = \max\!\left(\text{dp}[i-1][c], \; \text{dp}[i-1][c - w_i] + v_i\right)
$$

---

## Implementasi & verifikasi

Implementasi tersedia pada project Maven mandiri [kode/pom.xml](kode/pom.xml):
- [DpBasics.java](kode/src/main/java/com/handbook/dsa/m19/DpBasics.java)
- [DpBasicsTest.java](kode/src/test/java/com/handbook/dsa/m19/DpBasicsTest.java)

```powershell
Set-Location kode
.\mvnw.cmd -B test
```

> [!IMPORTANT]
> **Di dunia nyata:** Algoritma diff kode sumber, pencocokan sekuens DNA, dan penentuan rencana eksekusi query berbasis biaya memakai Dynamic Programming.

> [!WARNING]
> **Jebakan:** Jika transisi state memiliki siklus, Top-Down Memoization akan memicu `StackOverflowError` di JVM. Pastikan setiap transisi bergerak menuju base case yang lebih kecil.

---

## Latihan

1. Buktikan optimal substructure Edit Distance dengan argumen cut-and-paste.
2. Padatkan `knapsack01WithItems` menjadi array 1D untuk menghitung nilai maksimum saja.

## Ringkasan

- DP menyimpan setiap submasalah pada DAG agar tidak menghitungnya berulang.
- Memoization menghitung state yang terjangkau; tabulation mengisi state dalam urutan topologis.
- Knapsack 0/1 harus membaca kapasitas menurun saat tabel dipadatkan agar satu item tidak dipakai berulang.

**Solusi latihan:** [Lihat pembahasan](solusi/README.md).

---

← [18 · Trie, compressed radix tree & Patricia trie](../../bagian-3-pohon-dan-indexing/18-trie-dan-radix-tree/README.md) · [Bagian IV](../README.md) · [Silabus](../../../SILABUS.md) · [20 · DP lanjutan: interval, tree, bitmask & digit DP](../20-dynamic-programming-lanjutan/README.md) →
