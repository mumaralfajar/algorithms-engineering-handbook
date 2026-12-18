# Modul 08 · Quicksort, Hoare/Lomuto partition & randomized analysis

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian II:** Sorting & order statistics · **Estimasi:** ±4 jam
> **Prasyarat:** M07 (partisi dan sorting dasar).

Quicksort menjadi pilihan utama pada banyak sistem karena bekerja in-place ($O(\log n)$ ruang tambahan) dengan konstanta cache locality yang sangat kecil. Namun pemilihan pivot yang buruk atau banyaknya nilai duplikat dapat menjatuhkan performanya ke $\Theta(n^2)$ sekaligus memicu stack overflow. Modul ini membuktikan batas ekspektasi $\Theta(n \log n)$ menggunakan Indicator Random Variables serta membahas partisi Lomuto, Hoare, 3-Way, dan IntroSort.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan kebenaran partisi Lomuto dan Hoare menggunakan Loop Invariant.
2. Menurunkan ekspektasi perbandingan $E[X] = \Theta(n \log n)$ untuk Randomized Quicksort via Indicator Random Variables.
3. Menghindari stack overflow dan degenerasi kuadratik dengan tail-recursion pada partisi besar, 3-Way Partition, dan fallback IntroSort.

---

## 1. Partisi Lomuto, Hoare & 3-way Dutch National Flag

- **Lomuto:** Menjaga batas $A[\text{lo} \dots i-1] \le \text{pivot}$ dan $A[i \dots j-1] > \text{pivot}$. Mudah ditulis, tetapi melakukan $3\times$ lebih banyak swap dibanding Hoare dan berdegenerasi ke $\Theta(n^2)$ jika seluruh elemen bernilai sama.
- **Hoare:** Dua pointer bergerak dari kedua ujung menuju tengah dan hanya bertukar saat menemukan inversi. Jumlah swap jauh lebih sedikit.
- **3-Way Partition:** Memisahkan array menjadi tiga zona (`< pivot`, `= pivot`, `> pivot`) sehingga seluruh elemen duplikat langsung disingkirkan dari rekursi berikutnya.

---

## 2. Bukti ekspektasi $\Theta(n \log n)$ via indicator random variable

Anggap input ditetapkan sebelum random bits algoritma diketahui dan pivot dipilih seragam acak pada tiap partisi. Misalkan urutan terurut elemen input adalah $z_1 < z_2 < \dots < z_n$. Definisikan variabel acak indikator $X_{ij} = \mathbf{1}\{\text{$z_i$ dibandingkan dengan $z_j$}\}$. Dua elemen $z_i$ dan $z_j$ ($i < j$) dibandingkan **hanya jika** salah satu dari keduanya terpilih sebagai pivot pertama di antara himpunan $Z_{ij} = \{z_i, z_{i+1}, \dots, z_j\}$ sebelum elemen tengah mana pun terpilih. Karena pivot dipilih seragam acak dari $Z_{ij}$ yang berukuran $j - i + 1$:

$$
\Pr[X_{ij} = 1] = \frac{2}{j - i + 1}
$$

Dengan linearitas ekspektasi:

$$
E[X] = \sum_{i=1}^{n-1} \sum_{j=i+1}^{n} \frac{2}{j - i + 1} = \sum_{i=1}^{n-1} \sum_{k=1}^{n-i} \frac{2}{k + 1} < 2n \sum_{k=1}^{n} \frac{1}{k} = 2n H_n = \Theta(n \log n)
$$

---

## Ringkasan

- Untuk setiap input tetap yang tidak beradaptasi terhadap random bits, Randomized Quicksort memiliki ekspektasi $O(n \log n)$ atas pilihan pivot.
- Three-way partition menghindari kerja berulang pada elemen yang sama, sedangkan Introsort memberi batas worst-case $O(n \log n)$.

## 3. Mitigasi worst-case & batas stack $O(\log n)$

1. **Tail-recursion pada partisi lebih besar:** Selalu rekursi pada sub-array yang lebih kecil terlebih dahulu lalu gunakan `while` loop untuk sub-array yang lebih besar. Ini menjamin kedalaman call stack maksimal $\lfloor \log_2 n \rfloor$ bahkan pada input adversarial.
2. **IntroSort:** Memantau kedalaman rekursi; jika melewati $2 \lfloor \log_2 n \rfloor$, langsung beralih ke Heapsort agar waktu terburuk dijamin $O(n \log n)$.

```mermaid
flowchart LR
    QS["Sub-array size > 16?"] -- "Tidak" --> INS["Insertion Sort"]
    QS -- "Ya" --> DEP{"depthLimit = 0?"}
    DEP -- "Ya" --> HS["Fallback Heapsort O(n log n)"]
    DEP -- "Tidak" --> PRT["Partisi & rekursi sisi kecil"]
```

---

## Implementasi & verifikasi

Implementasi tersedia pada project mandiri [kode/package.json](kode/package.json):
- [kode/src/quickSort.ts](kode/src/quickSort.ts): `quickSortLomuto`, `quickSortHoare`, `quickSort3Way`, dan `introSort` (median-of-three + fallback Heapsort).
- [kode/tests/quickSort.test.ts](kode/tests/quickSort.test.ts): differential oracle pada input acak, terurut, organ-pipe, serta uji ketahanan 5.000 elemen identik.

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

> [!IMPORTANT]
> **Di dunia nyata:** Implementasi standar library sistem (seperti `std::sort` di C++ libstdc++ dan `Array.Sort` di .NET) memakai varian IntroSort karena menggabungkan kecepatan rata-rata Quicksort di cache L1 dengan jaminan $O(n \log n)$ terburuk dari Heapsort.

> [!WARNING]
> **Jebakan:** Menggunakan pivot elemen terakhir atau pertama secara deterministik tanpa pengacakan ataupun median-of-three pada input yang sudah terurut menghasilkan kedalaman rekursi $n$, yang langsung memicu `RangeError: Maximum call stack size exceeded` di Node.js pada $n \approx 15.000$.

---

## Latihan

> Pembahasan lengkap: [solusi latihan](solusi/README.md).

1. Buktikan bahwa pada `quickSort3Way`, jika terdapat hanya $k$ nilai unik di antara $n$ elemen, maka total waktu eksekusinya dibatasi $O(n \log k)$.
2. Ubah `introSort` agar memakai `quickSort3Way` sebagai skema partisi utamanya dan ukur pengurangan jumlah perbandingan pada array dengan $90\%$ nilai duplikat.

---

← [07 · Insertion sort, merge sort & hibrida Timsort](../07-insertion-merge-dan-timsort/README.md) · [Bagian II](../README.md) · [Silabus](../../../SILABUS.md) · [09 · Binary heap, d-ary heap, Fibonacci heap & heapsort](../09-heap-heapsort-dan-priority-queue/README.md) →
