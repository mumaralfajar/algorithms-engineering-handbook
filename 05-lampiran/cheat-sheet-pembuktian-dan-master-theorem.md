# Cheat sheet pembuktian, deret & Master Theorem

> Ringkasan formula matematis dan pola pembuktian formal untuk analisis algoritma.

← [Lampiran](README.md) · [Silabus](../SILABUS.md)

---

## 1. Teknik pembuktian kebenaran

1. **Induksi Matematis (Weak & Strong):**
   - **Base case:** Buktikan $P(n_0)$ benar.
   - **Inductive hypothesis:** Asumsikan $P(k)$ benar (atau $\forall j \le k, P(j)$ untuk strong induction).
   - **Inductive step:** Buktikan $P(k+1)$ benar.
2. **Loop Invariant (3 syarat wajib):**
   - **Initialization:** Invariant benar sebelum iterasi pertama.
   - **Maintenance:** Jika benar sebelum iterasi, tetap benar setelah iterasi selesai.
   - **Termination:** Saat kondisi loop berhenti, invariant + negasi kondisi loop menyiratkan kebenaran output.
   - **Terminasi (Variant Function):** Tunjukkan suatu ekspresi integer $\ge 0$ selalu turun ketat setiap iterasi.
3. **Exchange Argument (Greedy):**
   - Ambil solusi optimal sembarang $O$ yang berbeda dari solusi greedy $G$ pada titik pertama.
   - Tukar pilihan di $O$ dengan pilihan $G$ lalu buktikan solusi baru $O'$ tetap valid dan nilainya tidak lebih buruk dari $O$.

---

## 2. Deret & aproksimasi penting

- **Deret Aritmetika:** $\sum_{i=1}^{n} i = \frac{n(n+1)}{2} = \Theta(n^2)$
- **Deret Geometri ($r \neq 1$):** $\sum_{i=0}^{n} r^i = \frac{r^{n+1} - 1}{r - 1}$; jika $|r| < 1$, $\sum_{i=0}^{\infty} r^i = \frac{1}{1 - r}$
- **Deret Harmonik:** $H_n = \sum_{i=1}^{n} \frac{1}{i} = \ln n + \gamma + O(1/n) = \Theta(\ln n)$
- **Logaritma Faktorial (Stirling):** $\log_2(n!) = \Theta(n \log n)$ (batas bawah comparison sorting!)

---

## 3. Master Theorem & Akra-Bazzi

Untuk rekurensi $T(n) = a\,T(n/b) + f(n)$ dengan $a \ge 1, b > 1$, definisikan **eksponen kritis** $c_{\text{crit}} = \log_b a$:

| Kasus | Kondisi $f(n)$ terhadap $n^{\log_b a}$ | Solusi $T(n)$ |
|---|---|---|
| **Kasus 1 (Leaf-heavy)** | $f(n) = O(n^{\log_b a - \epsilon})$ untuk suatu $\epsilon > 0$ | $T(n) = \Theta(n^{\log_b a})$ |
| **Kasus 2 (Balanced)** | $f(n) = \Theta(n^{\log_b a} \log^k n)$ dengan $k \ge 0$ | $T(n) = \Theta(n^{\log_b a} \log^{k+1} n)$ |
| **Kasus 3 (Root-heavy)** | $f(n) = \Omega(n^{\log_b a + \epsilon})$ dan $a f(n/b) \le c f(n)$ ($c < 1$) | $T(n) = \Theta(f(n))$ |

Untuk partisi tidak seimbang $T(n) = \sum_{i=1}^{k} a_i T(b_i n) + g(n)$, gunakan **Teorema Akra-Bazzi**: cari $p$ sehingga $\sum a_i b_i^p = 1$, maka $T(n) = \Theta\left(n^p \left(1 + \int_1^n \frac{g(u)}{u^{p+1}}\,du\right)\right)$.

---

## 4. Amortized Analysis & Reduksi NP

- **Potential Method:** $\hat{c}_i = c_i + \Phi(D_i) - \Phi(D_{i-1})$ dengan syarat $\Phi(D_n) \ge \Phi(D_0)$ agar $\sum \hat{c}_i \ge \sum c_i$.
- **Karp Reduction ($A \le_p B$):** Untuk membuktikan $B$ NP-Hard, transformasikan instans masalah **NP-Complete yang sudah dikenal ($A$)** ke $B$ dalam waktu polinomial sehingga $x \in A \iff f(x) \in B$.

---

← [Lampiran](README.md) · [Silabus](../SILABUS.md)
