# F05 · Probabilitas diskrit, variabel acak & analisis algoritma acak

> **Bagian:** 00 · Fondasi matematika & kompleksitas · **Estimasi:** ±3 jam · **Prasyarat:** F01 · Teknik pembuktian dan F03 · Deret harmonik.

Banyak struktur data dan algoritma—Randomized Quicksort, Skip List, Universal Hashing, dan Bloom Filter—memakai keacakan internal untuk mengurangi risiko input yang memicu perilaku buruk pada model tertentu. Randomisasi umumnya memberi jaminan ekspektasi atau probabilitas tinggi, bukan menghapus seluruh worst case. Untuk menganalisisnya secara formal tanpa tersesat dalam perhitungan probabilitas gabungan yang rumit, alat penting di CLRS adalah Linearity of Expectation dan Indicator Random Variables.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membedakan analisis average-case (asumsi distribusi input) dengan expected time algoritma acak (keacakan internal).
2. Menggunakan Linearity of Expectation dan Indicator Random Variable untuk menghitung nilai ekspektasi tanpa asumsi independensi.
3. Memahami perbedaan algoritma Las Vegas vs Monte Carlo serta menerapkan batas ekor Markov dan Chernoff.

---

## 1. Average-case vs Randomized Expected Time

- **Average-case analysis:** Mengasumsikan input diambil dari distribusi tertentu (misalnya semua $n!$ permutasi sama mungkin). Jika musuh (adversary) mengirim input terurut terbalik, asumsi ini gugur.
- **Randomized algorithm:** Keacakan berada **di dalam algoritma** (misalnya memilih pivot acak atau fungsi hash acak). Untuk input tetap yang ditentukan sebelum random bits algoritma diketahui, Randomized Quicksort memiliki ekspektasi $\Theta(n \log n)$ atas pilihan pivot, termasuk ketika input tersebut adversarial. Jaminan ini tidak otomatis berlaku terhadap adaptive adversary yang dapat mengamati random bits dan menyesuaikan input saat algoritma berjalan.

```mermaid
flowchart LR
    R["Algoritma Acak"] --> LV["Las Vegas: Selalu benar, waktu acak (Randomized Quicksort)"]
    R --> MC["Monte Carlo: Waktu deterministik, probabilitas salah kecil (Bloom Filter / Miller-Rabin)"]
```

---

## 2. Linearity of Expectation & Indicator Random Variables

Untuk sembarang variabel acak $X_1, X_2, \dots, X_n$ (**bahkan jika saling bergantung/tidak independen!**), selalu berlaku:

$$
E\!\left[\sum_{i=1}^{n} X_i\right] = \sum_{i=1}^{n} E[X_i]
$$

**Indicator Random Variable** $I\{A\}$ bernilai $1$ jika kejadian $A$ terjadi dan $0$ jika tidak. Nilai ekspektasinya sangat sederhana:

$$
E[I\{A\}] = 1 \cdot \Pr\{A\} + 0 \cdot \Pr\{\overline{A}\} = \Pr\{A\}
$$

### Studi kasus CLRS: The Hiring Problem

Misalkan $n$ kandidat diwawancarai dalam urutan acak seragam, dan Anda selalu merekrut kandidat yang lebih baik dari semua kandidat sebelumnya. Berapa ekspektasi jumlah kandidat yang direkrut?

Definisikan $X_i = I\{\text{kandidat ke-}i\text{ direkrut}\}$. Kandidat ke-$i$ direkrut tepat jika ia paling unggul di antara $i$ kandidat pertama. Karena urutan acak seragam, setiap dari $i$ kandidat pertama punya peluang sama menjadi yang terbaik, sehingga $\Pr\{X_i = 1\} = \frac{1}{i}$. Dengan Linearity of Expectation:

$$
E[X] = \sum_{i=1}^{n} E[X_i] = \sum_{i=1}^{n} \frac{1}{i} = H_n = \Theta(\ln n)
$$

Sama halnya dalam **Hat-Check Problem** (mengembalikan $n$ topi secara acak): $E[X_i] = 1/n$ untuk tiap orang, sehingga ekspektasi orang yang mendapat topinya sendiri adalah $\sum_{i=1}^n \frac{1}{n} = 1$, meski kejadian-kejadian tersebut jelas tidak independen!

---

## 3. Tail Bounds: Markov, Chebyshev, dan Chernoff

Nilai ekspektasi saja belum menjamin bahwa waktu eksekusi jarang melenceng jauh. Untuk membuktikan klaim probabilitas tinggi (with high probability / w.h.p., misalnya $\ge 1 - 1/n^c$), kita memakai batas ekor:

1. **Markov Inequality:** Untuk variabel acak non-negatif $X \ge 0$ dan $a > 0$:

$$
\Pr\{X \ge a\} \le \frac{E[X]}{a}
$$

2. **Chebyshev Inequality:** Memanfaatkan varians $\text{Var}(X)$ untuk batas dua sisi: $\Pr\{|X - \mu| \ge k\sigma\} \le \frac{1}{k^2}$.
3. **Chernoff Bound (untuk jumlah variabel acak independen $X = \sum X_i$, $X_i \in \{0, 1\}$, $\mu = E[X]$):** Untuk $\delta > 0$:

$$
\Pr\{X \ge (1 + \delta)\mu\} \le \left(\frac{e^\delta}{(1+\delta)^{1+\delta}}\right)^\mu
$$

Chernoff Bound dapat memberi probabilitas kegagalan eksponensial kecil bila variabel yang dijumlahkan memenuhi asumsi independensi. Analisis tinggi Skip List dan panjang rantai pada Universal Hashing memerlukan model randomisasi serta asumsi spesifiknya; hasil tersebut bukan jaminan universal untuk setiap implementasi.

## Implementasi: menghitung inversi secara ekspektasi

Definisikan indikator $X_{ij}=1$ jika $i<j$ tetapi elemen bernilai lebih besar muncul lebih dulu. Untuk permutasi acak seragam, $\Pr(X_{ij}=1)=1/2$. Maka jumlah inversi $X=\sum_{i<j}X_{ij}$ memiliki $E[X]=\sum_{i<j}E[X_{ij}]=\binom n2/2=n(n-1)/4$. Pseudocode uji sederhana dapat mengacak permutasi, menghitung inversi langsung dalam $O(n^2)$, lalu membandingkan rata-rata banyak percobaan dengan nilai teori; hasil simulasi memeriksa model, bukan menggantikan buktinya.

> [!IMPORTANT]
> **Di dunia nyata:** Untuk layanan yang menerima kunci dari sumber tak tepercaya, periksa mitigasi collision-DoS pada implementasi hash table yang dipakai. Keyed hashing atau seed acak dapat membantu terhadap input yang ditetapkan sebelum seed diketahui, tetapi bukan pengganti batas sumber daya dan bukan jaminan terhadap setiap model adversary.

> [!WARNING]
> **Jebakan:** Menggunakan PRNG non-kriptografis yang mudah ditebak (`new Random(fixedSeed)` atau LCG lemah) untuk keamanan hash table, atau mengasumsikan $E[X \cdot Y] = E[X] E[Y]$ (perkalian **membutuhkan** independensi, tidak seperti penjumlahan!).

---

## Latihan

1. Buktikan dengan Indicator Random Variables bahwa ekspektasi jumlah **inversi** pada permutasi acak seragam berukuran $n$ adalah $\frac{n(n-1)}{4}$.
2. Pada pelemparan koin adil sebanyak $n$ kali, berapa probabilitas maksimal munculnya kepala lebih dari $\frac{3}{4}n$ menurut Markov Inequality? Bandingkan ketajamannya dengan Chernoff Bound untuk $n = 100$.
3. Jelaskan mengapa Randomized Quicksort (pivot acak) termasuk algoritma Las Vegas, bukan Monte Carlo.

Penurunan ekspektasi dan batas peluang lengkap: [solusi F05](solusi/solusi.md).

---

## Ringkasan

- Linearity of Expectation bekerja pada penjumlahan variabel acak yang saling bergantung sekalipun.
- Indicator Random Variables mengubah masalah ekspektasi kombinatorial rumit menjadi penjumlahan probabilitas sederhana.
- Tail bounds (Markov, Chebyshev, Chernoff) membuktikan bahwa penyimpangan ekstrem pada algoritma acak berpeluang sangat kecil.

---

← [F04 · Relasi rekurensi, pohon rekursi, Master Theorem & Akra-Bazzi](../F04-rekurensi-dan-master-theorem/README.md) · [Fondasi](../README.md) · [Silabus](../../SILABUS.md) · [F06 · Amortized analysis (Aggregate, Accounting & Potential Method)](../F06-amortized-analysis/README.md) →
