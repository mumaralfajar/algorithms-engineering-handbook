# Modul 37 · Kelas P, NP, co-NP & verifikasi waktu polinomial

> **Track:** C# (C# 14 / .NET 10) · **Bagian VII:** Teori kompleksitas & optimasi runtime · **Estimasi:** ±3 jam · **Status:** Selesai · **Prasyarat:** Analisis polynomial/exponential dan notasi asimtotik (M19, M23).

Teori kompleksitas memisahkan antara seberapa cepat sebuah masalah **diselesaikan** dan seberapa cepat sebuah kandidat solusi (sertifikat) **diverifikasi**. Masalah seperti Hamiltonian Cycle, Subset Sum, dan SAT belum diketahui algoritma polinomialnya, tetapi bukti jawabannya dapat diverifikasi dalam waktu polinomial $O(n^k)$ oleh sebuah polynomial-time verifier.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Membedakan decision problem (keluaran `YES`/`NO`) dengan optimization problem.
2. Mendefinisikan secara formal kelas **P**, **NP**, dan **co-NP** melalui verifier polinomial.
3. Mengimplementasikan verifier waktu polinomial untuk Hamiltonian Cycle, Subset Sum, dan CNF-SAT.

---

## Kelas P, NP, dan co-NP

| Kelas | Definisi Formal | Contoh Masalah |
|---|---|---|
| **P** | Bahasa yang dapat diputuskan oleh algoritma deterministik dalam $O(n^k)$ | Shortest Path, MST, Linear Programming |
| **NP** | Bahasa yang jawaban `YES`-nya memiliki sertifikat $c$ berpanjang polinomial yang dapat diverifikasi dalam $O(n^k)$ | Hamiltonian Cycle, Subset Sum, 3-SAT |
| **co-NP** | Bahasa yang jawaban `NO`-nya memiliki sertifikat yang dapat diverifikasi dalam $O(n^k)$ | Unsatisfiability (UNSAT), Tautology |

```mermaid
flowchart TD
    Q{"Apakah solusi dapat ditemukan deterministik dalam O(n^k)?"}
    Q -- "Ya" --> P["Masalah berada di kelas P (otomatis di NP dan co-NP)"]
    Q -- "Tidak" --> V{"Apakah sertifikat jawaban YES dapat diverifikasi dalam O(n^k)?"}
    V -- "Ya" --> NP["Masalah berada di kelas NP"]
    V -- "Tidak" --> HARD["Di luar NP atau butuh kelas kompleksitas lebih tinggi (PSPACE/EXPTIME)"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Verifier polinomial menjadi dasar zero-knowledge proof (zk-SNARKs) dan proof-carrying code: pihak pembukti melakukan komputasi berat untuk mencari solusi, sementara verifier cukup mengecek kebenaran sertifikat dalam hitungan milidetik.

> [!WARNING]
> **Jebakan:** Pada verifier `SubsetSum`, menerima indeks yang sama dua kali (`[1, 1]`) akan melanggar definisi himpunan bagian (subset) dan mengesahkan sertifikat palsu. Selalu periksa keunikan indeks atau rentang simpul pada sertifikat.

---

## Implementasi & kompleksitas

Implementasi tersedia di [PolynomialVerifiers.cs](kode/src/ComplexityVerifierLab/PolynomialVerifiers.cs) dan diuji pada [PolynomialVerifierTests.cs](kode/tests/ComplexityVerifierLab.Tests/PolynomialVerifierTests.cs).

```powershell
Set-Location kode
dotnet test -c Release
```

---

## Bukti dan analisis

Verifier NP hanya perlu menerima/menolak sertifikat yang diberikan dalam waktu polinomial; ia tidak mencari sertifikat. Untuk Hamiltonian cycle, cek panjang V, validitas indeks, tidak ada duplikasi, dan V edge termasuk edge penutup. Sertifikat indeks simpul berukuran O(V log V), jadi tetap polinomial.

Rujukan teknis: [Clay Mathematics Institute: P vs NP](https://www.claymath.org/millennium/p-vs-np/).

## Latihan

1. Susun pemeriksaan untuk siklus `[0,2,1,3]` pada graf 4 simpul.
2. Mengapa SAT punya verifier polinomial meski enumerasi brute-force eksponensial?

[Solusi lengkap dan pembahasan langkah demi langkah](solusi/README.md).

---

## Ringkasan

- Setiap masalah di **P** otomatis berada di **NP** (verifier cukup mengabaikan sertifikat dan menjalankan solver polinomial).
- Pertanyaan terbuka terbesar ilmu komputer adalah apakah $\mathbf{P} = \mathbf{NP}$.

---

← [36 · Persistent & immutable data structures](../../bagian-6-string-geometri-dan-probabilistik/36-persistent-data-structures/README.md) · [Bagian VII](../README.md) · [Silabus](../../../SILABUS.md) · [38 · NP-Completeness & reduksi polinomial formal](../38-np-completeness-dan-reduksi/README.md) →
