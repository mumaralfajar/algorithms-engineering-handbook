# Modul 07 · Insertion sort, merge sort & hibrida Timsort

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian II:** Sorting & order statistics · **Estimasi:** ±3 jam
> **Prasyarat:** M01 (array) dan notasi rekursi dasar.

Insertion Sort lambat secara asimtotik pada data acak ($\Theta(n^2)$), namun sangat cepat untuk array kecil atau data yang hampir terurut karena loop dalamnya rapat dan ramah CPU cache. Sebaliknya, Merge Sort menjamin $\Theta(n \log n)$ di kasus terburuk dan mempertahankan stabilitas. **TimSort**—yang juga menginspirasi implementasi `Array.prototype.sort` modern di V8—menggabungkan keduanya melalui deteksi natural run.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan kebenaran Insertion Sort menggunakan Loop Invariant (Initialization, Maintenance, Termination).
2. Menurunkan kompleksitas $\Theta(n \log n)$ Merge Sort memakai Master Theorem serta menghindari alokasi berulang dengan scratch buffer tunggal.
3. Menjelaskan mekanisme natural run, pembalikan strictly decreasing run, dan stabilitas pada TimSort / V8 `Array.prototype.sort`.

---

## 1. Loop invariant insertion sort

Pada awal setiap iterasi $i$ ($1 \le i < n$), **Loop Invariant** menyatakan bahwa sub-array $A[0 \dots i - 1]$ berisi elemen-elemen awal yang sama tetapi sudah tersusun dalam urutan menaik.
- **Initialization:** Untuk $i = 1$, sub-array $A[0 \dots 0]$ hanya memiliki 1 elemen sehingga pasti terurut.
- **Maintenance:** Loop dalam menggeser elemen yang lebih besar dari `key = A[i]` ke kanan lalu menempatkan `key` pada celah yang tepat, sehingga $A[0 \dots i]$ kembali terurut.
- **Termination:** Saat $i = n$, sub-array $A[0 \dots n - 1]$ adalah seluruh array dalam keadaan terurut.

---

## 2. Merge sort via Master Theorem & stabilitas

Rekurensi Merge Sort adalah $T(n) = 2T(n/2) + \Theta(n)$. Dengan $a = 2, b = 2, f(n) = \Theta(n) = \Theta(n^{\log_2 2})$, Kasus 2 Master Theorem langsung memberikan $T(n) = \Theta(n \log n)$.

Sebuah algoritma sorting disebut **stabil** jika untuk setiap dua elemen $x, y$ dengan kunci sama di mana $x$ muncul sebelum $y$ pada input, $x$ tetap berada sebelum $y$ pada output. Pada tahap merge, kondisi `compare(left, right) <= 0` menjamin elemen dari sub-array kiri selalu didahulukan ketika kunci setara.

---

## 3. TimSort di V8 `Array.prototype.sort`

Sejak ECMAScript 2019 (ES2019), `Array.prototype.sort` diwajibkan oleh spesifikasi untuk bersifat **stabil**. V8 mengimplementasikan varian TimSort (via Torque) yang:
1. Memindai data untuk menemukan **natural run** yang sudah menaik atau menurun ketat (jika menurun ketat, langsung dibalik agar stabilitas elemen sama tidak terganggu).
2. Memperpanjang run yang lebih pendek dari `minRun` memakai Insertion Sort.
3. Menggabungkan run secara seimbang menggunakan tumpukan invarian panjang run ($A > B + C$ dan $B > C$).

```mermaid
flowchart LR
    IN["Array input"] --> RUN["Deteksi natural run"]
    RUN --> CHK{"Panjang run < minRun?"}
    CHK -- "Ya" --> INS["Perpanjang dengan Insertion Sort"]
    CHK -- "Tidak" --> STK["Dorong ke stack run"]
    INS --> STK
    STK --> MRG["Merge stabil saat invarian stack dilanggar"]
```

---

## Implementasi & verifikasi

Implementasi tersedia pada project mandiri [kode/package.json](kode/package.json):
- [kode/src/sortingBasics.ts](kode/src/sortingBasics.ts): `insertionSort`, `mergeSort` (single reusable scratch buffer + cutoff insertion sort), dan `timSortLite`.
- [kode/tests/sortingBasics.test.ts](kode/tests/sortingBasics.test.ts): verifikasi stabilitas pada pasangan `{ key, id }` dengan banyak duplikat serta uji kasus batas (kosong, terurut, terbalik, konstan).

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

> [!IMPORTANT]
> **Di dunia nyata:** Pengurutan tabel di browser atau hasil query di Node.js sering kali mengurutkan multi-kolom (misalnya urutkan berdasarkan nama, lalu pertahankan urutan tanggal sebelumnya). Sifat stabil `Array.prototype.sort` di V8 memungkinkan pengurutan beruntun tanpa menulis komparator gabungan yang rumit.

> [!WARNING]
> **Jebakan:** Memanggil `[10, 2, 1].sort()` di JavaScript tanpa komparator `(a, b) => a - b` akan mengonversi setiap angka menjadi string dan mengurutkannya secara leksikografis menjadi `[1, 10, 2]`. Selalu berikan fungsi komparator numerik eksplisit.

---

## Latihan

> Pembahasan lengkap: [solusi latihan](solusi/README.md).

1. Mengapa pada TimSort hanya **strictly decreasing** run (`a[i] < a[i-1]`) yang boleh dibalik, bukan non-increasing run (`a[i] <= a[i-1]`)?
2. Buktikan bahwa pada `mergeSort`, memotong ukuran rekursi pada sub-array $\le 16$ tidak mengubah kompleksitas asimtotik $\Theta(n \log n)$, namun menurunkan jumlah total pemanggilan fungsi rekursif.

---

## Ringkasan

- Insertion sort efisien untuk run kecil dan adaptif terhadap data yang hampir terurut; invariant-nya menjaga prefix tetap terurut.
- Merge sort stabil dengan waktu $\Theta(n\log n)$; cutoff kecil mempertahankan batas asimtotik sambil mengurangi overhead rekursi.
- TimSort memanfaatkan run alami, dan hanya membalik run menurun ketat agar stabilitas elemen berkunci sama tidak rusak.

← [06 · Cache locality, memory pooling & constant factor](../../bagian-1-memori-dan-struktur-linear/06-cache-locality-dan-constant-factor/README.md) · [Bagian II](../README.md) · [Silabus](../../../SILABUS.md) · [08 · Quicksort, Hoare/Lomuto partition & randomized analysis](../08-quicksort-dan-randomized-analysis/README.md) →
