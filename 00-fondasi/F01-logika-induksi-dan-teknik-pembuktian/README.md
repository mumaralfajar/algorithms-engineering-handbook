# F01 · Logika proposisional, induksi matematis & teknik pembuktian

> **Bagian:** 00 · Fondasi matematika & kompleksitas · **Estimasi:** ±3 jam · **Prasyarat:** Aljabar dasar dan pemahaman fungsi.

Sebelum membuktikan bahwa sebuah algoritma sorting selalu benar atau sebuah Red-Black Tree tetap seimbang setelah satu juta mutasi, kita memerlukan bahasa pembuktian yang presisi. Modul ini membangun fondasi logika proposisional, kuantor, teknik pembuktian kontrapositif dan kontradiksi, serta induksi matematis (Weak, Strong, dan Structural Induction) yang menjadi tulang punggung seluruh analisis di handbook ini.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membedakan pernyataan implikasi ($P \implies Q$), konvers ($Q \implies P$), dan kontrapositif ($\neg Q \implies \neg P$) beserta negasi kuantor ($\forall, \exists$).
2. Membuktikan pernyataan algoritmik memakai Direct Proof, Proof by Contraposition, dan Proof by Contradiction.
3. Menerapkan Weak Induction, Strong Induction, dan Structural Induction pada struktur data rekursif seperti pohon biner.

---

## 1. Logika proposisional, kuantor, dan negasi

Dalam spesifikasi algoritma, klaim kebenaran hampir selalu berbentuk implikasi berkuantor:

$$
\forall x \in D, \; P(x) \implies Q(x)
$$

Aturan logika yang paling sering dipakai saat membuktikan atau menyangkal klaim kompleksitas:
- **Kontrapositif (ekuivalen logis):** $(P \implies Q) \equiv (\neg Q \implies \neg P)$.
- **Konvers (TIDAK ekuivalen):** $Q \implies P$ belum tentu benar meski $P \implies Q$ benar.
- **Negasi implikasi:** $\neg(P \implies Q) \equiv (P \land \neg Q)$ — satu counterexample di mana $P$ benar tetapi $Q$ salah sudah cukup menggugurkan klaim.
- **Hukum De Morgan untuk kuantor:**

$$
\neg(\forall x, P(x)) \equiv \exists x, \neg P(x) \qquad \text{dan} \qquad \neg(\exists x, P(x)) \equiv \forall x, \neg P(x)
$$

Contohnya, menyangkal klaim $f(n) \in O(g(n))$ berarti membuktikan negasinya: untuk setiap konstanta $c > 0$ dan setiap batas $n_0$, terdapat $n \ge n_0$ sehingga $f(n) > c\,g(n)$.

---

## 2. Direct proof, kontraposisi, dan kontradiksi

```mermaid
flowchart TD
    S["Pernyataan yang Ingin Dibuktikan: P => Q"] --> Q1{"Apakah Q mengikuti P secara aljabar langsung?"}
    Q1 -- "Ya" --> D["Kandidat utama: Direct Proof (asumsikan P, turunkan Q)"]
    Q1 -- "Tidak" --> Q2{"Apakah pernyataan terhubung rekursif ke kasus lebih kecil (n-1, n/2, subpohon)?"}
    Q2 -- "Ya" --> IND["Kandidat kuat: Weak / Strong / Structural Induction"]
    Q2 -- "Tidak" --> Q3{"Apakah negasi Q (not Q) lebih mudah dimanipulasi?"}
    Q3 -- "Ya" --> C1["Contraposition: asumsikan not Q, turunkan not P"]
    Q3 -- "Tidak" --> C2["Contradiction: asumsikan P dan not Q, temukan kontradiksi"]
```

> [!NOTE]
> Diagram di atas adalah **heuristik pemilihan kandidat**, bukan aturan wajib yang memaksa satu teknik tunggal. Jika jawaban pada cabang rekursif adalah **Tidak**, pertimbangkan teknik pembuktian non-induksi (Contraposition atau Contradiction). Sebaliknya, jawaban **Ya** (atau sekadar adanya variabel $n$ diskrit) **tidak mewajibkan** penggunaan induksi — induksi hanyalah kandidat kuat ketika klaim pada ukuran $n$ bergantung pada subkasus lebih kecil ($n - 1$, $\lfloor n/2 \rfloor$, atau subpohon). Contohnya, untuk pernyataan *"Untuk setiap bilangan bulat $n$, jika $n$ genap maka $n^2$ genap"*, meskipun bergantung pada $n$ diskrit, pembuktian memakai Direct Proof ($n = 2k \implies n^2 = 4k^2 = 2(2k^2)$) jauh lebih ringkas dan alami daripada induksi.

### Contoh Proof by Contradiction: Irasionalitas $\sqrt{2}$

**Klaim:** Tidak ada bilangan rasional $p/q$ sehingga $(p/q)^2 = 2$.
**Bukti:** Andaikan sebaliknya, $\sqrt{2} = p/q$ dengan $p, q \in \mathbb{Z}$, $q \neq 0$, dan $\gcd(p, q) = 1$ (pecahan paling sederhana). Maka $p^2 = 2q^2$, sehingga $p^2$ genap dan akibatnya $p$ genap ($p = 2k$). Substitusi menghasilkan $4k^2 = 2q^2 \implies q^2 = 2k^2$, sehingga $q$ juga genap. Ini bertentangan dengan asumsi $\gcd(p, q) = 1$. Terjadi kontradiksi, maka $\sqrt{2}$ irasional. $\blacksquare$

---

## 3. Weak Induction, Strong Induction, dan Structural Induction

1. **Weak Mathematical Induction:** Untuk membuktikan $\forall n \ge n_0, P(n)$:
   - **Base Case:** Buktikan $P(n_0)$ benar.
   - **Inductive Step:** Asumsikan $P(k)$ benar (inductive hypothesis), lalu buktikan $P(k + 1)$ benar.

   *Contoh deret geometri* ($r \neq 1$): $\sum_{i=0}^{n} r^i = \frac{r^{n+1} - 1}{r - 1}$. Pada base case $n=0$, ruas kiri $r^0 = 1$ dan ruas kanan $(r-1)/(r-1) = 1$. Pada langkah induktif:

$$
\sum_{i=0}^{k+1} r^i = \left(\sum_{i=0}^{k} r^i\right) + r^{k+1} = \frac{r^{k+1} - 1}{r - 1} + r^{k+1} = \frac{r^{k+2} - 1}{r - 1}
$$

2. **Strong Induction:** Dalam langkah induktif, asumsikan $P(j)$ benar **untuk semua** $n_0 \le j \le k$, bukan hanya $P(k)$. Ini krusial untuk algoritma divide-and-conquer (seperti Merge Sort) di mana subproblem berukuran $\lfloor n/2 \rfloor$, bukan $n - 1$.

3. **Structural Induction pada pohon biner penuh:**
   **Klaim:** Setiap full binary tree (setiap node punya 0 atau 2 anak) yang memiliki $L$ leaf node memiliki tepat $I = L - 1$ internal node.
   - **Base Case:** Pohon dengan 1 node adalah 1 leaf ($L = 1$) dan $I = 0 = 1 - 1$. Benar.
   - **Inductive Step:** Pohon $T$ dengan root yang punya dua subpohon penuh $T_1$ (dengan $L_1$ leaf) dan $T_2$ (dengan $L_2$ leaf). Menurut hipotesis induksi, $I_1 = L_1 - 1$ dan $I_2 = L_2 - 1$. Total leaf $L = L_1 + L_2$, sedangkan total internal node adalah $I = 1 + I_1 + I_2 = 1 + (L_1 - 1) + (L_2 - 1) = (L_1 + L_2) - 1 = L - 1$. Terbukti. $\blacksquare$

## Implementasi: pembuktian sebagai checklist

Untuk algoritma rekursif, tulis kontrak sebelum kode: input nonnegatif, basis `n = 0`, dan setiap panggilan rekursif memakai nilai yang lebih kecil. Contoh faktorial:

```text
factorial(n):
    require n >= 0
    if n == 0: return 1
    return n * factorial(n - 1)
```

Kebenaran mengikuti induksi kuat pada $n$: basis menghasilkan $0! = 1$; untuk $n > 0$, asumsi bahwa `factorial(n-1) = (n-1)!` membuat hasil $n(n-1)! = n!$. Ukuran `n` turun ketat sampai nol, jadi rekursi berhenti. Verifikasi kasus batas `n = 0`, `n = 1`, dan nilai negatif yang harus ditolak menguji basis dan prasyarat secara langsung.

> [!IMPORTANT]
> **Di dunia nyata:** Teknik Proof by Contradiction dan Strong Induction menjadi dasar pembuktian algoritma greedy (exchange argument di Kruskal/Dijkstra) dan batas tinggi pohon seimbang (AVL dan Red-Black Tree).

> [!WARNING]
> **Jebakan:** Kesalahan klasik induksi adalah melupakan kasus batas base case (misalnya $n = 0$ atau $n = 1$) atau mengasumsikan secara keliru bahwa $P(k) \implies P(k+1)$ berlaku untuk $k = 1$ padahal langkah induksi baru valid mulai $k \ge 2$ (paradoks "semua kuda berwarna sama").

---

## Latihan

1. Buktikan dengan induksi matematis bahwa $\sum_{i=1}^{n} i^2 = \frac{n(n+1)(2n+1)}{6}$ untuk setiap $n \ge 1$.
2. Gunakan Strong Induction untuk membuktikan bahwa setiap bilangan bulat $n \ge 2$ dapat ditulis sebagai hasil kali satu atau lebih bilangan prima.
3. Buktikan dengan Structural Induction bahwa tinggi pohon biner dengan $n$ node minimal $\lfloor \log_2 n \rfloor$.

Solusi beralasan dan analisis kompleksitas: [solusi F01](solusi/solusi.md).

---

## Ringkasan

- Kontrapositif $(\neg Q \implies \neg P)$ selalu ekuivalen dengan $P \implies Q$, sedangkan konvers belum tentu benar.
- Strong Induction dibutuhkan ketika langkah rekursif memecah masalah menjadi subproblem berukuran lebih kecil dari $k$ (misalnya $k/2$).
- Structural Induction membuktikan properti struktur data rekursif seperti tree dengan menurunkan sifat dari subpohon ke root.

---

[Fondasi](../README.md) · [Silabus](../../SILABUS.md) · [F02 · Loop invariant & pembuktian kebenaran algoritma](../F02-loop-invariant-dan-kebenaran-algoritma/README.md) →
