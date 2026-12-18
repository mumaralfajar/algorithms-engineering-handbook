# Modul 38 · NP-Completeness & reduksi polinomial formal

> **Track:** Java (Java 25 / Maven) · **Bagian VII:** Teori kompleksitas & optimasi runtime · **Estimasi:** ±4 jam
> **Prasyarat:** M37 (verifier dan NP), logika SAT, graf/CLIQUE/Vertex Cover, serta reduksi polinomial.

Modul ini membahas konsep **NP-Completeness** dan **polynomial-time Karp reduction** ($\le_p$). Anda akan mempelajari intuisi Teorema Cook-Levin serta membangun rantai reduksi formal dari `3-SAT` ke `CLIQUE` dan `VERTEX-COVER`, lengkap dengan oracle pembuktian ekuivalensi dua arah.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Mendefinisikan NP-Hard dan NP-Complete secara formal menggunakan reduksi polinomial $\le_p$.
2. Membuktikan kebenaran reduksi dua arah ($\Rightarrow$ dan $\Leftarrow$) tanpa arah yang terbalik.
3. Mengonstruksi reduksi $\text{3-SAT} \le_p \text{CLIQUE} \le_p \text{VERTEX-COVER}$ dalam waktu polinomial.
4. Memverifikasi ekuivalensi instans hasil reduksi menggunakan oracle eksak di Java 25.

---

## Fondasi teori & pembuktian

### 1. Intuisi Teorema Cook-Levin & kelas NP-Complete

Suatu bahasa $L$ disebut **NP-Hard** jika $\forall A \in \text{NP}, A \le_p L$. Jika $L \in \text{NP}$ sekaligus NP-Hard, maka $L$ disebut **NP-Complete**. Teorema Cook-Levin membuktikan bahwa `SAT` adalah masalah NP-Complete pertama dengan mengodekan tabel komputasi mesin Turing nondeterministik ke dalam rumus Boolean CNF.

### 2. Rantai reduksi: 3-SAT ke CLIQUE ke VERTEX-COVER

Diberikan rumus 3-CNF $\phi = C_1 \land C_2 \land \dots \land C_m$:

1. **Konstruksi $\text{3-SAT} \le_p \text{CLIQUE}$:**
   - Buat 3 simpul untuk setiap klausa $C_i$, masing-masing mewakili satu literal $(C_i, p)$ dengan $p \in \{0, 1, 2\}$. Total simpul $3m$.
   - Tambahkan sisi tak berarah antara $(C_i, p)$ dan $(C_j, q)$ jika dan hanya jika $i \neq j$ dan literalnya tidak saling bertentangan ($\ell_{i,p} \neq \neg \ell_{j,q}$).
   - Tetapkan target $k = m$.
2. **Pembuktian ekuivalensi:**
   - ($\Rightarrow$) Jika $\phi$ terpenuhi, setiap klausa $C_i$ memiliki minimal satu literal bernilai benar. Karena tidak mungkin $x$ dan $\neg x$ keduanya benar, seluruh $m$ simpul terpilih saling terhubung membentuk clique berukuran $m$.
   - ($\Leftarrow$) Clique berukuran $m$ harus mengambil tepat satu simpul dari tiap klausa (karena tidak ada sisi dalam klausa yang sama) dan literalnya konsisten (tidak saling menegasikan), sehingga assignment tersebut memenuhi seluruh klausa $\phi$.
3. **Konstruksi $\text{CLIQUE} \le_p \text{VERTEX-COVER}$:**
   - Graf $G = (V, E)$ memiliki clique berukuran $k$ jika dan hanya jika graf komplemennya $\overline{G} = (V, \overline{E})$ memiliki independent set berukuran $k$, yang ekuivalen dengan vertex cover berukuran $|V| - k$.

```mermaid
flowchart LR
    S["3-SAT (m klausa)"] -->|"O(m^2) simpul 3m"| C["CLIQUE (k = m)"]
    C -->|"Graf komplemen G_bar"| V["VERTEX-COVER (k' = 3m - m)"]
    Q{"Arah reduksi benar?"} -->|Ya| OK["Masalah baru minimal sesulit masalah lama"]
    Q -->|Tidak| ERR["Salah arah: gagal membuktikan NP-Hard"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Mengenali reduksi ke `3-SAT`, `VERTEX-COVER`, atau `ILP` memungkinkan engineer langsung memakai solver industri (seperti Z3, MiniSat, atau OR-Tools) untuk masalah penjadwalan, alokasi register, dan perutean kendaraan tanpa menulis heuristik ad-hoc dari nol.

> [!WARNING]
> **Jebakan:** Kesalahan paling sering dalam pembuktian NP-Completeness adalah membalik arah reduksi ($B \le_p A$ padahal ingin membuktikan $B$ NP-Hard). Untuk membuktikan $B$ sulit, Anda harus mereduksi masalah yang **sudah diketahui NP-Complete ($A$)** **menuju** masalah target ($B$): $A \le_p B$.

---

## Implementasi & pengujian (Java 25)

Project mandiri modul ini berada di [kode/pom.xml](kode/pom.xml):

- [PolynomialReductions.java](kode/src/main/java/com/handbook/dsa/reductions/PolynomialReductions.java): `reduceThreeSatToClique`, `reduceCliqueToVertexCover`, serta oracle eksak `solveThreeSatBruteForce`, `hasCliqueBruteForce`, dan `hasVertexCoverBruteForce`.
- [PolynomialReductionsTest.java](kode/src/test/java/com/handbook/dsa/reductions/PolynomialReductionsTest.java): verifikasi ekuivalensi pada formula satisfiable dan unsatisfiable di seluruh rantai reduksi.

```powershell
Set-Location kode
.\mvnw.cmd -B test
```

---

## Bukti dan analisis

**Kebenaran 3-SAT→CLIQUE.** Buat satu vertex untuk setiap literal pada setiap klausa dan hubungkan vertex dari klausa berbeda bila keduanya bukan pasangan literal komplemen. Jika formula satisfiable, pilih satu literal benar dari tiap klausa; pilihan itu konsisten dan setiap pasangan terhubung, sehingga membentuk clique ukuran jumlah klausa. Sebaliknya, clique berukuran jumlah klausa harus mengambil satu vertex per klausa (tak ada edge intra-klausa) dan tidak mengandung pasangan komplemen; tetapkan literal terpilih benar untuk memperoleh assignment yang memenuhi semua klausa. Konstruksi berukuran polinomial. Reduksi menjaga jawaban Ya/Tidak, jadi bersama hardness sumber memberi hardness target.

## Latihan

Reduksi formula `(x∨y∨¬z) ∧ (¬x∨z∨w)` ke graph: sebutkan enam kandidat literal-vertex, beberapa edge kompatibel dan non-edge pasangan komplemen. Berikan clique ukuran 2 untuk assignment `x=true,z=true`; tunjukkan mengapa `x` dan `¬x` tidak boleh sama-sama dipilih.

**Praktik:** untuk semua assignment kecil, cocokkan hasil formula 3-SAT dengan oracle brute force clique pada graph hasil reduksi; batasi ukuran instance agar oracle eksak berakhir.

**Catatan Java:** representasi `boolean[][]` berukuran Θ(V²); spesifikasi [`Math`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Math.html#multiplyExact(int,int)) menyediakan perkalian checked bila menghitung kapasitas array.

Konstruksi dan arah ekuivalensi lengkap: [solusi modul 38](solusi/README.md).

## Ringkasan

- Reduksi many-one polynomial mempertahankan jawaban Ya/Tidak dan dapat dikomposisikan.
- 3-SAT ke CLIQUE memilih satu literal kompatibel dari tiap klausa.
- Pembuktian dua arah ekuivalensi adalah syarat correctness reduksi, bukan sekadar transformasi contoh.

---

← [37 · Kelas P, NP, co-NP & verifikasi waktu polinomial](../37-kelas-p-np-dan-verifikasi/README.md) · [Bagian VII](../README.md) · [Silabus](../../../SILABUS.md) · [39 · Approximation algorithms, rasio aproksimasi & FPTAS](../39-approximation-algorithms/README.md) →
