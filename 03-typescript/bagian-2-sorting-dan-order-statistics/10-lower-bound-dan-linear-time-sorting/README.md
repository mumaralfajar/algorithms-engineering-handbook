# Modul 10 · Decision tree lower bound & linear-time sorting

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian II:** Sorting & order statistics · **Estimasi:** ±3 jam
> **Prasyarat:** M07 (sorting dan stabilitas).

Setiap algoritma sorting berbasis perbandingan hanya dapat mengetahui urutan dengan membandingkan pasangan elemen. Modul ini membuktikan batas bawah teoretis $\Omega(n \log n)$ untuk seluruh algoritma berbasis perbandingan melalui model Decision Tree, lalu menembus batas tersebut hingga $\Theta(n)$ menggunakan struktur bit integer pada **Counting Sort** dan **Radix Sort** di atas `TypedArray`.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan batas bawah $\Omega(n \log n)$ untuk comparison-based sorting via Decision Tree dan aproksimasi Stirling.
2. Mengimplementasikan Counting Sort stabil $\Theta(n + k)$ dengan iterasi mundur.
3. Mengimplementasikan LSD Radix Sort berbasis `Uint32Array` dan `Int32Array` (membalik sign bit untuk bilangan negatif).

---

## 1. Bukti batas bawah $\Omega(n \log n)$ decision tree

Setiap algoritma sorting berbasis perbandingan untuk $n$ elemen berbeda dapat dimodelkan sebagai pohon biner keputusan (Decision Tree). Karena terdapat $n!$ kemungkinan permutasi input yang valid, pohon harus memiliki minimal $n!$ leaf node.

Sebuah pohon biner setinggi $h$ memiliki paling banyak $2^h$ leaf node, sehingga:

$$
2^h \ge n! \implies h \ge \log_2(n!)
$$

Dengan aproksimasi Stirling ($n! \ge (n/e)^n$):

$$
h \ge \log_2\!\left(\left(\frac{n}{e}\right)^n\right) = n \log_2 n - n \log_2 e = \Omega(n \log n)
$$

Artinya, tidak ada algoritma berbasis perbandingan mana pun—secerdas apa pun—yang dapat berjalan lebih cepat dari $\Omega(n \log n)$ di kasus terburuk.

---

## 2. Counting sort & LSD radix sort berbasis `TypedArray`

Untuk menembus batas $\Omega(n \log n)$, kita harus berhenti membandingkan pasangan elemen dan memanfaatkan representasi numerik kunci:
- **Counting Sort:** Menghitung frekuensi kemunculan kunci pada $[0, k]$ lalu melakukan prefix sum dan mengisi output **dari belakang ke depan** agar stabil dalam $\Theta(n + k)$.
- **LSD Radix Sort (basis 256):** Memproses 32-bit integer dalam 4 pass per 8 bit menggunakan Counting Sort stabil di setiap byte, menghasilkan kompleksitas $\Theta(4(n + 256)) = \Theta(n)$. Untuk `Int32Array` bertanda, membalik bit tanda (`x ^ 0x80000000`) memetakan `INT32_MIN` ke `0` dan `INT32_MAX` ke `0xFFFFFFFF` sehingga urutan unsigned persis mengikuti urutan signed.

```mermaid
flowchart TD
    IN["Input n elemen"] --> CMP{"Kunci integer berlebar tetap / rentang kecil?"}
    CMP -- "Ya" --> LIN["Counting / Radix Sort O(n)"]
    CMP -- "Tidak" --> STB{"Butuh urutan stabil untuk kunci sama?"}
    STB -- "Ya" --> MRG["Merge Sort / TimSort O(n log n)"]
    STB -- "Tidak" --> INT["IntroSort O(n log n) in-place"]
```

---

## Implementasi & verifikasi

Implementasi tersedia pada project mandiri [kode/package.json](kode/package.json):
- [kode/src/linearSort.ts](kode/src/linearSort.ts): `countingSortStable`, `radixSortUint32`, dan `radixSortInt32`.
- [kode/tests/linearSort.test.ts](kode/tests/linearSort.test.ts): verifikasi stabilitas Counting Sort, 10.000 `Uint32` acak, serta `Int32` termasuk kasus ekstrem `INT32_MIN`, `-1`, `0`, `INT32_MAX`.

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

> [!IMPORTANT]
> **Di dunia nyata:** Engine analitik kolom, sistem rendering grafis (pengurutan depth key `uint32` partikel sebelum rasterisasi), dan pengindeksan ID dokumen memakai LSD Radix Sort di atas `Uint32Array` karena mampu melampaui `Array.prototype.sort` pada jutaan integer.

> [!WARNING]
> **Jebakan:** Menggunakan Counting Sort untuk kunci berentang $k \gg n$ (misalnya `maxKey = 10^9` pada hanya `n = 1.000` elemen) langsung memicu alokasi array frekuensi miliaran elemen dan menghabiskan memori. Gunakan Radix Sort basis 256 agar ukuran array bantu selalu konstan $256$.

---

## Latihan

> Pembahasan lengkap: [solusi latihan](solusi/README.md).

1. Buktikan bahwa jika pass LSD Radix Sort tidak stabil, hasil pengurutan akhir bisa rusak pada digit yang lebih rendah.
2. Perluas `radixSortUint32` menjadi `radixSortBigUint64` (8 pass per byte pada `BigUint64Array`).

---

## Ringkasan

- Decision tree membuktikan batas bawah $\Omega(n\log n)$ untuk sorting perbandingan, bukan untuk semua model komputasi.
- Counting sort dan LSD radix sort mencapai waktu linear ketika domain kunci terbatas dan setiap pass radix stabil.
- Pilih ukuran digit/radix dengan memperhitungkan memori bucket, jumlah pass, dan batas numerik `TypedArray`.

← [09 · Binary heap, d-ary heap, Fibonacci heap & heapsort](../09-heap-heapsort-dan-priority-queue/README.md) · [Bagian II](../README.md) · [Silabus](../../../SILABUS.md) · [11 · Order statistics: Quickselect & Median-of-Medians](../11-order-statistics-dan-median-of-medians/README.md) →
