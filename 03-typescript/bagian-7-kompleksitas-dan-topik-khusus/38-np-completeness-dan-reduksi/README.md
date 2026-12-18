# Modul 38 · NP-Completeness & reduksi polinomial formal

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian VII:** Teori kompleksitas & optimasi runtime · **Estimasi:** ±4 jam
> **Prasyarat:** M37 (verifier dan definisi NP), logika proposisional.

Modul ini membahas konsep **NP-Completeness** dan **polynomial-time Karp reduction** ($\le_p$). Anda akan mempelajari intuisi Teorema Cook-Levin serta membangun rantai reduksi formal $\text{3-SAT} \le_p \text{CLIQUE} \le_p \text{VERTEX-COVER}$ lengkap dengan oracle pembuktian ekuivalensi dua arah.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Mendefinisikan kelas NP-Hard dan NP-Complete menggunakan reduksi polinomial $\le_p$.
2. Membuktikan kebenaran reduksi dua arah ($\Rightarrow$ dan $\Leftarrow$) tanpa arah yang terbalik.
3. Mengonstruksi reduksi $\text{3-SAT} \le_p \text{CLIQUE} \le_p \text{VERTEX-COVER}$ dalam waktu polinomial.
4. Memverifikasi ekuivalensi instans hasil reduksi dengan oracle eksak di TypeScript 7.

---

## Fondasi teori & pembuktian

### 1. Intuisi Teorema Cook-Levin & kelas NP-Complete

Bahasa $L$ adalah **NP-Hard** bila $\forall A \in \text{NP}, A \le_p L$, dan **NP-Complete** jika $L \in \text{NP}$ sekaligus NP-Hard. Teorema Cook-Levin membuktikan `SAT` sebagai masalah NP-Complete pertama melalui pengodean tabel komputasi mesin Turing nondeterministik menjadi rumus CNF.

### 2. Rantai reduksi 3-SAT ke CLIQUE ke VERTEX-COVER

- **$\text{3-SAT} \le_p \text{CLIQUE}$:** Untuk $m$ klausa, buat $3m$ simpul (3 literal per klausa) dan hubungkan $(C_i, p)$ dengan $(C_j, q)$ jika $i \neq j$ dan $\ell_{i,p} \neq \neg \ell_{j,q}$. Rumus terpenuhi $\iff$ terdapat clique berukuran $m$.
- **$\text{CLIQUE} \le_p \text{VERTEX-COVER}$:** Graf $G$ memiliki clique berukuran $k$ $\iff$ graf komplemen $\overline{G}$ memiliki vertex cover berukuran $|V| - k$.

```mermaid
flowchart LR
    S["3-SAT (m klausa)"] -->|"3m simpul"| C["CLIQUE (k = m)"]
    C -->|"Graf komplemen G_bar"| V["VERTEX-COVER (k' = 3m - m)"]
    Q{"Arah reduksi benar?"} -->|Ya| OK["Masalah baru minimal sesulit masalah lama"]
    Q -->|Tidak| ERR["Salah arah: gagal membuktikan NP-Hard"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Mengenali reduksi ke `SAT` atau `ILP` memungkinkan engineer menyelesaikan masalah penjadwalan, konfigurasi dependensi paket, dan routing menggunakan solver industri secara deklaratif.

> [!WARNING]
> **Jebakan:** Jangan membalik arah reduksi. Untuk membuktikan masalah baru $B$ bersifat NP-Hard, Anda wajib mereduksi masalah yang sudah terbukti NP-Complete ($A$) menuju $B$ ($A \le_p B$), bukan sebaliknya.

---

## Implementasi & pengujian (TypeScript 7)

Project mandiri modul ini berada di [kode/package.json](kode/package.json):

- [polynomialReductions.ts](kode/src/polynomialReductions.ts): `reduceThreeSatToClique`, `reduceCliqueToVertexCover`, serta oracle `solveThreeSatBruteForce`, `hasCliqueBruteForce`, dan `hasVertexCoverBruteForce`.
- [polynomialReductions.test.ts](kode/tests/polynomialReductions.test.ts): verifikasi ekuivalensi pada instans satisfiable dan unsatisfiable.

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

---

## Analisis, bukti, dan latihan

### Bukti dan analisis reduksi

Pada reduksi 3-SAT ke CLIQUE, buat satu vertex per literal per klausa dan hubungkan dua vertex bila berasal dari klausa berbeda serta tidak bertentangan (bukan pasangan `x` dan `¬x`). Jika formula memiliki assignment memuaskan, pilih satu literal benar dari tiap klausa; pilihan-pilihan itu saling kompatibel dan membentuk clique ukuran m. Sebaliknya, clique ukuran m harus memilih tepat satu vertex tiap klausa (tak ada edge dalam klausa yang sama), dan tidak memuat kontradiksi; assignment konsisten yang membuat literal terpilih benar memuaskan seluruh klausa. Konstruksi berukuran polynomial.

CLIQUE pada G ekuivalen dengan VERTEX-COVER ukuran `|V|-k` pada graf komplemen: himpunan S clique berarti tidak ada edge komplemen di antara S, sehingga semua edge komplemen menyentuh komplemen S; argumen sebaliknya sama.

## Latihan
1. Untuk klausa `(x∨y∨¬z)` dan `(¬x∨z∨y)`, pilih literal benar yang membentuk edge antar-klausa.
2. Mengapa reduksi many-one polynomial mempertahankan status “ya” dan “tidak” untuk membuktikan NP-hardness?
3. Pada graf G dengan 5 vertex, apa target cover hasil reduksi dari CLIQUE(G,2)?

[Solusi langkah demi langkah](solusi/README.md).

## Referensi runtime dan implementasi

**Runtime version-sensitive:** jangan menarik kesimpulan kompleksitas dari waktu pada satu V8 build; ukuran input dan encoding bit menentukan model kompleksitas. [Node.js performance hooks](https://nodejs.org/docs/latest-v24.x/api/perf_hooks.html) hanya menyediakan alat timing.

## Ringkasan

- Reduksi polynomial mempertahankan jawaban “ya/tidak” dan memindahkan hardness dari masalah sumber ke target.
- Pada 3-SAT → CLIQUE, pilihan literal konsisten satu per klausa membentuk clique; clique tersebut menghasilkan assignment yang memuaskan.

---

← [37 · Kelas P, NP, co-NP & verifikasi waktu polinomial](../37-kelas-p-np-dan-verifikasi/README.md) · [Bagian VII](../README.md) · [Silabus](../../../SILABUS.md) · [39 · Approximation algorithms, rasio aproksimasi & FPTAS](../39-approximation-algorithms/README.md) →
