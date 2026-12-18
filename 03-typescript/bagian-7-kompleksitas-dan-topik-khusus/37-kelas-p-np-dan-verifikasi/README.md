# Modul 37 · Kelas P, NP, co-NP & verifikasi waktu polinomial

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian VII:** Teori kompleksitas & optimasi runtime · **Estimasi:** ±3 jam
> **Prasyarat:** Logika proposisional, notasi big-O, serta konsep sertifikat/witness.

Modul ini membangun fondasi formal teori kompleksitas komputasi: membedakan **decision problem** dari **optimization problem**, memformalkan kelas $\text{P}$, $\text{NP}$, dan $\text{co-NP}$ melalui verifier waktu polinomial, serta mengimplementasikan **polynomial verifier** untuk Hamiltonian Cycle, Subset Sum (`bigint` bebas overflow), dan Boolean SAT.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Mengubah masalah optimasi menjadi masalah keputusan yang ekuivalen secara polinomial.
2. Mendefinisikan kelas $\text{NP}$ secara formal menggunakan sertifikat berukuran polinomial dan verifier deterministik $V(x, c)$.
3. Membedakan kompleksitas **pencarian solusi** dengan **verifikasi sertifikat solusi** dalam waktu $O(n^k)$.
4. Mengimplementasikan verifier Hamiltonian Cycle $O(V)$, Subset Sum $O(|S|)$, dan CNF-SAT $O(\sum |C_j|)$ di TypeScript 7.

---

## Fondasi teori & pembuktian

### 1. Decision problem vs optimization problem

Masalah optimasi dikonversi menjadi pertanyaan Ya/Tidak dengan parameter batas $k$ (misalnya TSP-DEC: apakah terdapat tur dengan biaya $\le k$?). Jika masalah keputusan dapat diputuskan dalam waktu polinomial, nilai optimum dapat dicari menggunakan binary search pada rentang biaya.

### 2. Formalisme kelas P, NP, dan co-NP

- **Kelas $\text{P}$:** Bahasa $L$ yang dapat diputuskan oleh algoritma deterministik dalam waktu $O(|x|^k)$.
- **Kelas $\text{NP}$:** Bahasa $L$ yang memiliki verifier deterministik $V(x, c)$ waktu polinomial dan polinomial $p(\cdot)$ sedemikian sehingga:
  $$x \in L \iff \exists c \text{ dengan } |c| \le p(|x|) \text{ dan } V(x, c) = \text{true}$$
- **Kelas $\text{co-NP}$:** Bahasa $L$ yang komplemennya $\overline{L} \in \text{NP}$.

```mermaid
flowchart TD
    Q1{"Apakah sertifikat solusi berukuran polinomial?"} -->|Tidak| R1["Di luar model verifier NP standar"]
    Q1 -->|Ya| Q2{"Apakah verifier V berjalan dalam O(n^k)?"}
    Q2 -->|Tidak| R2["Verifikasi terlalu mahal (bukan NP)"]
    Q2 -->|Ya| R3["Bahasa termasuk dalam kelas NP"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Pemisahan antara sulitnya menemukan solusi dan cepatnya verifikasi menjadi dasar kriptografi kunci publik, zero-knowledge proof, dan audit sertifikat dari SAT/SMT solver.

> [!WARNING]
> **Jebakan:** Pada JavaScript/TypeScript, tipe `number` hanya presisi hingga $2^{53} - 1$ (`Number.MAX_SAFE_INTEGER`). Untuk verifier Subset Sum dengan bobot besar, gunakan `bigint` agar penjumlahan bebas galat pembulatan.

---

## Implementasi & pengujian (TypeScript 7)

Project mandiri modul ini berada di [kode/package.json](kode/package.json):

- [polynomialVerifiers.ts](kode/src/polynomialVerifiers.ts): `verifyHamiltonianCycle`, `verifySubsetSum`, dan `verifySatAssignment`.
- [polynomialVerifiers.test.ts](kode/tests/polynomialVerifiers.test.ts): pengujian sertifikat valid, duplikat simpul, sisi penutup hilang, indeks duplikat, dan klausa CNF tidak terpenuhi.

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

---

## Analisis, bukti, dan latihan

### Bukti dan analisis verifier polynomial

Bahasa L berada di NP bila ada verifier deterministik V dan polinomial p sehingga `x∈L` tepat ketika ada witness w dengan panjang `|w|≤p(|x|)` dan V menerima `(x,w)` dalam waktu polynomial. Ini membuktikan keanggotaan dengan sertifikat yang dapat diperiksa, bukan menemukan sertifikat secara efisien.

Contoh subset sum: witness adalah indeks elemen yang dipilih. Verifier memeriksa indeks valid/tidak berulang lalu menjumlahkan nilai, sehingga operasi linear dalam panjang daftar (dengan biaya bit-aritmetika yang bergantung panjang integer). Sertifikat yang salah ditolak; sertifikat benar diterima. Ukuran witness dan ukuran encoding input perlu dihitung dalam model bit, bukan hanya banyaknya elemen.

## Latihan
1. Definisikan witness untuk Hamiltonian cycle dan berikan biaya verifikasi asimtotik pada matriks adjacency n×n.
2. Mengapa verifier polynomial tidak membuktikan bahwa pencarian witness juga polynomial?
3. Apa yang salah bila verifier subset-sum menerima indeks yang sama dua kali?

[Solusi langkah demi langkah](solusi/README.md).

## Referensi runtime dan implementasi

**Runtime version-sensitive:** batas waktu pada verifier harus berbasis operasi dan ukuran bit; untuk eksperimen Node gunakan [`perf_hooks`](https://nodejs.org/docs/latest-v24.x/api/perf_hooks.html), tetapi timing bukan bukti kompleksitas polynomial.

## Ringkasan

- NP menyatakan witness berukuran polinomial dapat diverifikasi dalam waktu polinomial; bukan bahwa witness dapat ditemukan dengan cepat.
- Verifier harus memvalidasi format, batas indeks, keunikan, dan nilai sertifikat sesuai definisi masalah.

---

← [36 · Persistent & immutable data structures](../../bagian-6-string-geometri-dan-probabilistik/36-persistent-data-structures/README.md) · [Bagian VII](../README.md) · [Silabus](../../../SILABUS.md) · [38 · NP-Completeness & reduksi polinomial formal](../38-np-completeness-dan-reduksi/README.md) →
