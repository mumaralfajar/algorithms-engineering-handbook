# F03 · Notasi asimtotik (O, Omega, Theta, o, omega) & pertumbuhan fungsi

> **Bagian:** 00 · Fondasi matematika & kompleksitas · **Estimasi:** ±3 jam · **Prasyarat:** F01 · Logika proposisional dan kalkulus limit dasar.

Notasi asimtotik mengukur bagaimana kebutuhan waktu atau memori sebuah algoritma tumbuh saat ukuran input $n \to \infty$, terlepas dari kecepatan CPU spesifik maupun constant factor kecil. Modul ini memformalkan kelima notasi standar CLRS ($O, \Omega, \Theta, o, \omega$) beserta alat bantu matematis yang paling sering muncul dalam analisis algoritma.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan hubungan $O$, $\Omega$, $\Theta$, $o$, dan $\omega$ langsung dari definisi kuantor dan uji limit.
2. Menggunakan sifat transpose symmetry serta menyusun hierarki laju pertumbuhan fungsi.
3. Menerapkan aproksimasi Stirling dan batas deret harmonik dalam analisis sorting dan algoritma acak.

---

## 1. Definisi formal lima notasi asimtotik

Misalkan $f(n)$ dan $g(n)$ adalah fungsi asimtotik non-negatif untuk $n$ cukup besar:

| Notasi | Makna Intuitif | Definisi Formal (CLRS) |
|---|---|---|
| $f(n) \in O(g(n))$ | Batas atas ($\le$) | $\exists c > 0, \exists n_0 > 0 : \forall n \ge n_0, \; 0 \le f(n) \le c\,g(n)$ |
| $f(n) \in \Omega(g(n))$ | Batas bawah ($\ge$) | $\exists c > 0, \exists n_0 > 0 : \forall n \ge n_0, \; 0 \le c\,g(n) \le f(n)$ |
| $f(n) \in \Theta(g(n))$ | Batas ketat ($=$) | $\exists c_1, c_2 > 0, \exists n_0 > 0 : \forall n \ge n_0, \; 0 \le c_1 g(n) \le f(n) \le c_2 g(n)$ |
| $f(n) \in o(g(n))$ | Tumbuh strictly lebih lambat ($<$) | $\forall c > 0, \exists n_0 > 0 : \forall n \ge n_0, \; 0 \le f(n) < c\,g(n)$ |
| $f(n) \in \omega(g(n))$ | Tumbuh strictly lebih cepat ($>$) | $\forall c > 0, \exists n_0 > 0 : \forall n \ge n_0, \; 0 \le c\,g(n) < f(n)$ |

**Teorema penghubung:** $f(n) = \Theta(g(n)) \iff f(n) = O(g(n)) \land f(n) = \Omega(g(n))$.

Untuk fungsi yang memiliki limit, berlaku uji cepat:
- $\lim_{n \to \infty} \frac{f(n)}{g(n)} = 0 \implies f(n) \in o(g(n))$ (otomatis juga $O(g(n))$).
- $\lim_{n \to \infty} \frac{f(n)}{g(n)} = L \in (0, \infty) \implies f(n) \in \Theta(g(n))$.
- $\lim_{n \to \infty} \frac{f(n)}{g(n)} = \infty \implies f(n) \in \omega(g(n))$ (otomatis juga $\Omega(g(n))$).

---

## 2. Hierarki laju pertumbuhan & batas praktis input

Urutan pertumbuhan dari paling lambat hingga paling cepat untuk $n \to \infty$:

$$
1 \prec \alpha(n) \prec \log \log n \prec \log n \prec \sqrt{n} \prec n \prec n \log n \prec n^2 \prec n^3 \prec 2^n \prec n!
$$

Di mana $\alpha(n)$ adalah inverse Ackermann function ($\alpha(n) \le 4$ untuk semua ukuran input fisika di alam semesta).

```mermaid
flowchart LR
    A["Budget 1 detik (~10^8 op)"] --> B["O(n log n): n <= 10^6"]
    A --> C["O(n^2): n <= 10^4"]
    A --> D["O(2^n): n <= 25"]
    A --> E["O(n!): n <= 11"]
```

---

## 3. Deret harmonik & aproksimasi Stirling

Dua identitas berikut muncul berulang kali di Modul Sorting dan Randomized Algorithms:

1. **Deret Harmonik ($H_n$):** Dengan pendekatan integral $\int_1^{n+1} \frac{1}{x}\,dx \le \sum_{k=1}^n \frac{1}{k} \le 1 + \int_1^n \frac{1}{x}\,dx$:

$$
H_n = \sum_{k=1}^{n} \frac{1}{k} = \ln n + \gamma + O\!\left(\frac{1}{n}\right) = \Theta(\ln n)
$$

2. **Aproksimasi Stirling untuk faktorial:**

$$
n! = \sqrt{2\pi n}\left(\frac{n}{e}\right)^n \left(1 + \Theta\!\left(\frac{1}{n}\right)\right) \implies \log_2(n!) = \Theta(n \log n)
$$

Hasil $\log_2(n!) = \Theta(n \log n)$ inilah yang menjadi kunci pembuktian lower bound $\Omega(n \log n)$ bagi semua algoritma sorting berbasis perbandingan pada Modul M10.

## Implementasi: uji batas dengan aljabar

Untuk $n \ge 1$, berlaku $3n^2 \le 3n^2+10n+5 \le 18n^2$, sebab $10n \le 10n^2$ dan $5 \le 5n^2$. Jadi definisi memberi konstanta $c_1=3$, $c_2=18$, dan $n_0=1$, sehingga fungsi berada di $\Theta(n^2)$. Argumen ini adalah cara memverifikasi klaim analisis: isolasi suku dominan, pilih konstanta eksplisit, lalu periksa domain awal. Saat mengestimasi ukuran input, bandingkan batas kuantitatif itu dengan waktu/ruang yang tersedia, bukan sekadar label Big-O.

> [!IMPORTANT]
> **Di dunia nyata:** Memilih algoritma bukan sekadar membandingkan notasi $O$. Untuk $n = 16$, Insertion Sort ($O(n^2)$ dengan constant factor sangat kecil) hampir selalu lebih cepat daripada Merge Sort ($O(n \log n)$)—karena itulah Timsort dan Introsort menggabungkan keduanya.

> [!WARNING]
> **Jebakan:** Menganggap $O(\dots)$ selalu berarti "worst case"! Notasi $O$ hanyalah batas atas matematis suatu fungsi: Anda bisa membicarakan $O(n^2)$ untuk worst-case Quicksort, atau $\Theta(n \log n)$ untuk expected-case Quicksort, atau $\Omega(n \log n)$ untuk lower-bound semua comparison sort.

---

## Latihan

1. Buktikan langsung dari definisi kuantor ($c, n_0$) bahwa $3n^2 + 10n + 5 \in \Theta(n^2)$.
2. Bandingkan laju pertumbuhan $n^{\log_2 n}$ vs $2^{\sqrt{\log_2 n}}$ dan $(\log n)^{\log n}$ vs $n / \log n$ saat $n \to \infty$.
3. Buktikan bahwa $\sum_{k=1}^n \log_2 k = \Theta(n \log n)$ tanpa memakai Stirling (gunakan batas bawah $n/2$ suku terakhir dan batas atas $n \log_2 n$).

Pembuktian dan perhitungan limit untuk seluruh soal: [solusi F03](solusi/solusi.md).

---

## Ringkasan

- $O$ menyatakan batas atas, $\Omega$ batas bawah, $\Theta$ batas ketat, sedangkan $o$ dan $\omega$ menyatakan ketidaksamaan asimtotik ketat.
- Sifat transpose symmetry: $f(n) \in O(g(n)) \iff g(n) \in \Omega(f(n))$.
- Deret harmonik $H_n = \Theta(\ln n)$ dan $\log(n!) = \Theta(n \log n)$ adalah dua perkakas paling sering dipakai pada analisis algoritma.

---

← [F02 · Loop invariant & pembuktian kebenaran algoritma](../F02-loop-invariant-dan-kebenaran-algoritma/README.md) · [Fondasi](../README.md) · [Silabus](../../SILABUS.md) · [F04 · Relasi rekurensi, pohon rekursi, Master Theorem & Akra-Bazzi](../F04-rekurensi-dan-master-theorem/README.md) →
