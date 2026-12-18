# F04 · Relasi rekurensi, pohon rekursi, Master Theorem & Akra-Bazzi

> **Bagian:** 00 · Fondasi matematika & kompleksitas · **Estimasi:** ±4 jam · **Prasyarat:** F01 · Induksi matematis dan F03 · Notasi asimtotik.

Algoritma divide-and-conquer memecah masalah berukuran $n$ menjadi $a$ subproblem berukuran $n/b$ lalu menggabungkan hasilnya dalam waktu $f(n)$. Waktu eksekusinya tidak ditulis langsung sebagai bentuk tertutup, melainkan sebagai relasi rekurensi $T(n)$. Modul ini membedah tiga metode penyelesaian rekurensi CLRS—Substitution, Recursion Tree, dan Master Theorem—ditambah Teorema Akra-Bazzi untuk partisi yang tidak seimbang.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Menyelesaikan relasi rekurensi dengan Substitution Method secara cermat termasuk trik mengurangi suku berorde lebih rendah.
2. Menurunkan tebakan batas asimtotik secara visual menggunakan Recursion Tree.
3. Menerapkan Master Theorem (termasuk kasus 2 perluasan polylog) dan Teorema Akra-Bazzi untuk rekurensi berpartisi tak seimbang.

---

## 1. Substitution Method & trik konstanta

Langkah Substitution Method: (1) tebak bentuk batas asimtotik, (2) buktikan dengan Strong Induction bahwa tebakan tersebut berlaku untuk konstanta $c > 0$.

**Contoh jebakan klasik:** Untuk $T(n) = 2T(\lfloor n/2 \rfloor) + n$, tebak $T(n) \le c n \log_2 n$.
Pada langkah induksi:

$$
T(n) \le 2 \cdot c \frac{n}{2} \log_2\!\left(\frac{n}{2}\right) + n = cn \log_2 n - cn + n \le cn \log_2 n \quad (\text{untuk } c \ge 1)
$$

Namun untuk $T(n) = T(\lfloor n/2 \rfloor) + T(\lceil n/2 \rceil) + 1$, jika kita menebak $T(n) \le c n$, kita mendapat $T(n) \le cn + 1$ yang **gagal** membuktikan $\le cn$. Triknya adalah **mengurangi suku berorde rendah**, yakni menebak $T(n) \le cn - d$ ($d \ge 1$):

$$
T(n) \le \left(c\frac{n}{2} - d\right) + \left(c\frac{n}{2} - d\right) + 1 = cn - 2d + 1 \le cn - d \quad (\text{untuk } d \ge 1)
$$

---

## 2. Recursion Tree & Master Theorem

```mermaid
flowchart TD
    M["T(n) = a T(n/b) + f(n), bandingkan f(n) vs n^(log_b a)"] --> C1{"Kasus 1: f(n) = O(n^(log_b a - eps))"}
    M --> C2{"Kasus 2: f(n) = Theta(n^(log_b a) log^k n), k >= 0"}
    M --> C3{"Kasus 3: f(n) = Omega(n^(log_b a + eps)) + regularity"}
    C1 --> R1["T(n) = Theta(n^(log_b a)) — didominasi leaf"]
    C2 --> R2["T(n) = Theta(n^(log_b a) log^(k+1) n) — kerja merata di tiap level"]
    C3 --> R3["T(n) = Theta(f(n)) — didominasi root"]
```

Misalkan $a \ge 1$ dan $b > 1$ adalah konstanta, dengan $T(n) = a\,T(n/b) + f(n)$ (mengabaikan floor/ceiling karena tetap valid secara asimtotik):

1. **Kasus 1 (Leaf-heavy):** Jika $f(n) = O(n^{\log_b a - \epsilon})$ untuk suatu $\epsilon > 0$, maka $T(n) = \Theta(n^{\log_b a})$.
   *Contoh:* $T(n) = 4T(n/2) + n \implies n^{\log_2 4} = n^2$, dan $n = O(n^{2-1})$, maka $T(n) = \Theta(n^2)$.
2. **Kasus 2 (Balanced across levels):** Jika $f(n) = \Theta(n^{\log_b a} \log^k n)$ untuk $k \ge 0$, maka $T(n) = \Theta(n^{\log_b a} \log^{k+1} n)$.
   *Contoh:* Merge Sort $T(n) = 2T(n/2) + \Theta(n)$ memiliki $n^{\log_2 2} = n$ ($k = 0$), sehingga $T(n) = \Theta(n \log n)$.
3. **Kasus 3 (Root-heavy):** Jika $f(n) = \Omega(n^{\log_b a + \epsilon})$ untuk suatu $\epsilon > 0$ **dan** memenuhi kondisi regularitas $a\,f(n/b) \le c\,f(n)$ untuk suatu $c < 1$ dan $n$ cukup besar, maka $T(n) = \Theta(f(n))$.

**Celah Master Theorem:** Jika $f(n)$ lebih besar atau lebih kecil dari $n^{\log_b a}$ namun hanya sebesar faktor $\log n$ (bukan polinomial $n^\epsilon$), Master Theorem tidak berlaku—contohnya $T(n) = 2T(n/2) + \frac{n}{\log n}$, yang dengan Recursion Tree menghasilkan $\Theta(n \log \log n)$.

---

## 3. Teorema Akra-Bazzi untuk partisi tak seimbang

Master Theorem tidak menangani subproblem dengan ukuran berbeda seperti pada algoritma Median-of-Medians (Modul M11):

$$
T(n) = T\!\left(\frac{n}{5}\right) + T\!\left(\frac{7n}{10}\right) + \Theta(n)
$$

**Teorema Akra-Bazzi:** Untuk $T(n) = \sum_{i=1}^k a_i\,T(b_i n) + f(n)$ dengan $a_i > 0$ dan $0 < b_i < 1$, cari eksponen kritis $p$ unik yang memenuhi:

$$
\sum_{i=1}^{k} a_i b_i^p = 1 \implies T(n) = \Theta\!\left(n^p \left(1 + \int_1^n \frac{f(u)}{u^{p+1}}\,du\right)\right)
$$

Pada Median-of-Medians, $(1/5)^p + (7/10)^p = 1$ memiliki solusi $p < 1$ (karena $1/5 + 7/10 = 9/10 < 1$). Karena $f(n) = \Theta(n)$ dengan $1 > p$, integral menghasilkan $\Theta(n^{1-p})$, sehingga $T(n) = \Theta(n^p \cdot n^{1-p}) = \Theta(n)$!

## Implementasi: memilih metode penyelesaian

Sebelum menerapkan Master Theorem, identifikasi $a$, $b$, dan $f(n)$, lalu bandingkan $f(n)$ dengan $n^{\log_b a}$. Misalnya $T(n)=2T(n/2)+n$ memiliki $n^{\log_2 2}=n$; biaya tiap level pohon rekursi adalah $\Theta(n)$ dan ada $\Theta(\log n)$ level, maka $T(n)=\Theta(n\log n)$. Pemeriksaan kecil untuk $n=2^k$ dapat menghitung level secara eksplisit; untuk rekurensi tak seimbang, gunakan recursion tree/Akra-Bazzi, bukan memaksakan pola simetris.

> [!IMPORTANT]
> **Di dunia nyata:** Memahami ketiga kasus Master Theorem membuat Anda langsung tahu ke mana optimasi harus diarahkan: pada algoritma Kasus 1 (seperti perkalian matriks Strassen), optimasi harus mengurangi jumlah panggilan rekursif $a$; pada Kasus 3, optimasi harus menekan biaya penggabungan $f(n)$.

> [!WARNING]
> **Jebakan:** Memaksa memakai Master Theorem pada rekurensi yang berkurang secara aditif seperti $T(n) = T(n-1) + n$ (hasilnya $\Theta(n^2)$) atau $T(n) = 2T(n-1) + 1$ (hasilnya $\Theta(2^n)$)—Master Theorem hanya berlaku untuk pembagian multiplikatif $n/b$ dengan $b > 1$ konstan.

---

## Latihan

1. Selesaikan menggunakan Master Theorem (atau tunjukkan jika masuk celah):
   - $T(n) = 9T(n/3) + n$
   - $T(n) = 2T(n/2) + n \log n$
   - $T(n) = 3T(n/4) + n \log n$
2. Gunakan Recursion Tree untuk menyelesaikan $T(n) = T(n/3) + T(2n/3) + n$ (partisi Quicksort tak seimbang rasio 1:2) dan buktikan batasnya dengan Substitution Method.
3. Hitung kompleksitas $T(n) = T(\sqrt{n}) + 1$ dengan substitusi variabel $m = \log_2 n$.

Langkah penyelesaian dan pembuktian batas: [solusi F04](solusi/solusi.md).

---

## Ringkasan

- Substitution Method adalah metode paling umum, namun sering menuntut pengurangan suku berorde rendah agar langkah induksi tertutup rapat.
- Master Theorem menyelesaikan rekurensi $T(n) = aT(n/b) + f(n)$ dengan membandingkan $f(n)$ terhadap $n^{\log_b a}$ (ingat faktor $n^\epsilon$ pada Kasus 1 dan 3).
- Akra-Bazzi memperluas analisis ke rekurensi berpartisi tidak seimbang seperti $T(n/5) + T(7n/10) + \Theta(n)$.

---

← [F03 · Notasi asimtotik (O, Omega, Theta, o, omega) & pertumbuhan fungsi](../F03-notasi-asimtotik-dan-pertumbuhan-fungsi/README.md) · [Fondasi](../README.md) · [Silabus](../../SILABUS.md) · [F05 · Probabilitas diskrit, variabel acak & analisis algoritma acak](../F05-probabilitas-diskrit-dan-algoritma-acak/README.md) →
