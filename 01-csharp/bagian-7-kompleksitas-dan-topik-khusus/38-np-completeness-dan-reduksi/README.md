# Modul 38 · NP-Completeness & reduksi polinomial formal

> **Track:** C# (C# 14 / .NET 10) · **Bagian VII:** Teori kompleksitas & optimasi runtime · **Estimasi:** ±4 jam · **Status:** Selesai · **Prasyarat:** M37 (sertifikat, verifier, dan kelas NP).

Untuk membuktikan suatu masalah baru $B$ adalah NP-Hard, kita mereduksi masalah NP-Complete yang sudah dikenal $A$ ke $B$ dalam waktu polinomial ($A \le_p B$). Artinya, jika Anda punya solver polinomial untuk $B$, Anda otomatis bisa menyelesaikan $A$ dalam waktu polinomial.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Memahami inti Teorema Cook-Levin (Circuit-SAT / SAT sebagai masalah NP-Complete pertama).
2. Mengimplementasikan reduksi polinomial nyata `3-SAT <=_p CLIQUE <=_p VERTEX-COVER` yang menjaga ekuivalensi `YES <-> YES`.
3. Menghindari kesalahan arah reduksi terbalik ($B \le_p A$ justru hanya membuktikan $B$ semudah $A$, bukan sesulit $A$).

---

## Rantai reduksi polinomial

1. **3-SAT $\le_p$ CLIQUE:** Setiap klausa ke-$i$ memiliki 3 literal. Buat 1 simpul untuk tiap kemunculan literal. Hubungkan dua simpul jika berasal dari klausa berbeda dan tidak saling bertentangan ($l_1 \ne \neg l_2$). Formula satisfiable $\iff$ graf memiliki clique berukuran $k$ (= jumlah klausa).
2. **CLIQUE $\le_p$ VERTEX-COVER:** Himpunan $C$ adalah clique berukuran $k$ di $G$ $\iff$ $V \setminus C$ adalah vertex cover berukuran $n - k$ pada graf komplemen $\bar{G}$.

```mermaid
flowchart LR
    COOK["Cook-Levin: SAT"] --> SAT3["3-SAT"]
    SAT3 --> CLQ["CLIQUE"]
    CLQ --> VC["VERTEX-COVER"]
    VC --> SS["SUBSET-SUM"]
```

```mermaid
flowchart TD
    DIR{"Untuk membuktikan masalah baru B adalah NP-Hard, ke mana arah reduksi?"}
    DIR -- "Ya, dari masalah NP-Complete A ke B (A <=_p B)" --> OK["Sah: B minimal sesulit A"]
    DIR -- "Tidak, dari B ke A (B <=_p A)" --> ERR["Salah arah: hanya membuktikan B berada di dalam kekuatan A"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Ketika menghadapi masalah optimasi bisnis yang ternyata NP-Hard (penjadwalan shift, vehicle routing, bin packing), membuktikan reduksi menghentikan pencarian sia-sia atas algoritma eksak polinomial dan mengarahkan tim ke MILP/SAT solver, FPTAS, atau aproksimasi.

> [!WARNING]
> **Jebakan:** Kesalahan paling umum adalah mereduksi dari masalah baru $B$ ke SAT ($B \le_p \text{SAT}$). Itu hanya membuktikan $B \in \mathbf{NP}$, bukan bahwa $B$ sulit! Untuk membuktikan NP-Hard, masalah NP-Complete yang sudah terbukti harus berada di sisi kiri ($\text{3-SAT} \le_p B$).

---

## Implementasi & kompleksitas

Implementasi tersedia di [PolynomialReductions.cs](kode/src/NpReductionLab/PolynomialReductions.cs) dan diuji pada [PolynomialReductionTests.cs](kode/tests/NpReductionLab.Tests/PolynomialReductionTests.cs).

```powershell
Set-Location kode
dotnet test -c Release
```

---

## Bukti dan analisis

Reduksi many-one f harus polynomial-time dan memenuhi x∈A iff f(x)∈B. Pada reduksi 3-SAT ke Clique, tiap literal clause menjadi vertex; vertex dari clause berbeda terhubung jika tidak saling negasi. Clique sebesar jumlah clause memilih literal benar yang konsisten. Bukti perlu completeness dan soundness.

Rujukan teknis: [Introduction to Algorithms (MIT Press), bab NP-Completeness](https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/).

## Latihan

1. Untuk `(x∨y∨¬z)∧(¬x∨z∨w)`, bentuk vertex dan pasangan yang tidak terhubung; tentukan k.
2. Syarat apa selain hubungan informal agar pemetaan valid sebagai reduksi?

[Solusi lengkap dan pembahasan langkah demi langkah](solusi/README.md).

---

## Ringkasan

- Reduksi $f: \Sigma^* \to \Sigma^*$ harus berjalan dalam waktu polinomial dan memenuhi $x \in A \iff f(x) \in B$.
- Setiap langkah pada rantai `3-SAT -> Clique -> Vertex Cover` dapat diuji langsung kesetaraan `YES`/`NO`-nya pada ukuran kecil.

---

← [37 · Kelas P, NP, co-NP & verifikasi waktu polinomial](../37-kelas-p-np-dan-verifikasi/README.md) · [Bagian VII](../README.md) · [Silabus](../../../SILABUS.md) · [39 · Approximation algorithms, rasio aproksimasi & FPTAS](../39-approximation-algorithms/README.md) →
