# Modul 11 · Order statistics: Quickselect & Median-of-Medians

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian II:** Sorting & order statistics · **Estimasi:** ±3 jam
> **Prasyarat:** M08 (partisi) dan M10 (batas sorting berbasis perbandingan).

Mencari median atau persentil ke-$99$ (P99) dari jutaan metrik latensi tidak memerlukan pengurutan penuh $\Theta(n \log n)$. Dengan memanfaatkan partisi sebagian, kita cukup menelusuri satu sisi partisi sehingga **Quickselect** mencapai $\Theta(n)$ secara ekspektasi, sedangkan algoritma **BFPRT (Median-of-Medians)** menjamin $O(n)$ bahkan pada skenario terburuk.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Mengimplementasikan Quickselect berbasis partisi 3-Way yang tahan terhadap banyak nilai duplikat.
2. Membuktikan kompleksitas terburuk $O(n)$ algoritma BFPRT (Median-of-Medians) lewat rekurensi $T(n) \le T(\lceil n/5 \rceil) + T(7n/10 + 6) + cn$.
3. Menjelaskan mengapa pembagian grup berukuran 5 berhasil linear sedangkan grup berukuran 3 gagal.

---

## 1. Quickselect vs BFPRT (Median-of-Medians)

Pada Quickselect, setelah partisi menempatkan pivot di rentang `[lt, gt]`, kita hanya masuk ke sisi kiri jika $k < \text{lt}$ atau sisi kanan jika $k > \text{gt}$. Untuk **BFPRT**, pivot dipilih secara deterministik dengan membagi array menjadi $\lceil n/5 \rceil$ grup berisi 5 elemen, mengurutkan tiap grup, lalu mencari median dari median grup-grup tersebut secara rekursif.

---

## 2. Pembuktian rekurensi $T(n) \le T(\lceil n/5 \rceil) + T(7n/10 + 6) + cn$

Setengah dari $\lceil n/5 \rceil$ grup memiliki median $\ge$ pivot $x$, dan masing-masing grup penuh menyumbang minimal 3 elemen $\ge x$. Mengabaikan paling banyak 2 grup (grup sisa dan grup berisi $x$):

$$
\text{Jumlah elemen } \ge x \text{ minimal } 3\left(\left\lceil \frac{1}{2}\left\lceil \frac{n}{5} \right\rceil \right\rceil - 2\right) \ge \frac{3n}{10} - 6
$$

Dengan simetri yang sama untuk elemen $\le x$, pemanggilan rekursif maksimal menyisakan $n - (3n/10 - 6) = 7n/10 + 6$ elemen, sehingga:

$$
T(n) \le T\!\left(\left\lceil \frac{n}{5} \right\rceil\right) + T\!\left(\frac{7n}{10} + 6\right) + cn
$$

Dengan substitusi $T(n) \le d \cdot n$, koefisien subproblem berjumlah $\frac{1}{5} + \frac{7}{10} = \frac{9}{10} < 1$, sehingga $T(n) = O(n)$ untuk $d \ge 20c$. Sebaliknya, jika ukuran grup adalah 3, rekurensinya menjadi $T(n/3) + T(2n/3) + cn$ di mana $\frac{1}{3} + \frac{2}{3} = 1$, yang membengkak menjadi $\Theta(n \log n)$.

```mermaid
flowchart LR
    IN["Input n elemen"] --> GRP["Bagi menjadi grup berukuran 5"]
    GRP --> MED["Ambil median tiap grup (n/5 elemen)"]
    MED --> REC["Cari pivot = Median-of-Medians secara rekursif"]
    REC --> PRT["Partisi 3-way dan lanjutkan hanya ke satu sisi"]
```

---

## Implementasi & verifikasi

Implementasi tersedia pada project mandiri [kode/package.json](kode/package.json):
- [kode/src/orderStats.ts](kode/src/orderStats.ts): `quickSelect`, `medianOfMediansSelect` (BFPRT grup 5 + partisi 3-way), dan `selectPercentile`.
- [kode/tests/orderStats.test.ts](kode/tests/orderStats.test.ts): differential oracle terhadap array terurut pada input acak, terbalik, dan penuh duplikat serta validasi `RangeError`.

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

> [!IMPORTANT]
> **Di dunia nyata:** Sistem observabilitas dan pemantauan APM menghitung metrik persentil P50/P95/P99 secara batch memakai varian Quickselect/Introselect, sementara algoritma pemisahan median pada struktur spasial KD-Tree membutuhkan jaminan seleksi linear agar pohon tetap seimbang.

> [!WARNING]
> **Jebakan:** Mengimplementasikan BFPRT dengan partisi Lomuto 2-way biasa pada array yang seluruh elemennya sama tetap membagi array secara timpang dan dapat melanggar batas $7n/10$. Penggunaan partisi 3-way pada `medianOfMediansSelect` menjaga kompleksitas tetap $O(n)$ bahkan saat penuh duplikat.

---

## Latihan

> Pembahasan lengkap: [solusi latihan](solusi/README.md).

1. Hitung koefisien rekurensi untuk ukuran grup 7 ($T(\lceil n/7 \rceil) + T(\dots)$) dan buktikan bahwa grup 7 juga menghasilkan kompleksitas linear $O(n)$.
2. Jelaskan mengapa pada praktik industri, Quickselect dengan median-of-three + fallback BFPRT (Introselect) lebih disukai dibanding menjalankan BFPRT murni sejak awal.

---

## Ringkasan

- Quickselect memiliki waktu linear yang diharapkan dengan pivot acak, sedangkan BFPRT menjamin worst-case linear.
- Pengelompokan lima elemen memastikan bagian yang dibuang berukuran konstan terhadap $n$, menghasilkan rekurensi dengan jumlah fraksi kurang dari satu.
- Introselect menggabungkan kecepatan praktis Quickselect dengan fallback deterministik saat partisi berulang kali buruk.

← [10 · Decision tree lower bound & linear-time sorting](../10-lower-bound-dan-linear-time-sorting/README.md) · [Bagian II](../README.md) · [Silabus](../../../SILABUS.md) · [12 · External sorting, K-way merge & replacement selection](../12-external-sorting-dan-k-way-merge/README.md) →
