# Modul 12 · External sorting, K-way merge & replacement selection

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian II:** Sorting & order statistics · **Estimasi:** ±3 jam
> **Prasyarat:** M09 (heap) dan M10 (sorting/stabilitas).

Ketika ukuran dataset jauh melampaui kapasitas RAM (misalnya file log puluhan gigabyte atau indeks database), seluruh data tidak dapat dimuat ke array Node.js sekaligus. **External Merge Sort** memecah file menjadi run terurut yang muat di memori, lalu menggabungkannya secara streaming menggunakan **K-Way Merge** berbasis Min-Heap agar biaya I/O disk minimal.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Menghitung jumlah pass I/O pada External Merge Sort dalam model External Memory ($N, M, B$).
2. Mengimplementasikan K-Way Merge berbasis Min-Heap dengan kompleksitas $O(N \log K)$.
3. Memahami Replacement Selection (ekspektasi panjang run $2M$) dan mengimplementasikan stream chunk merging di Node.js.

---

## 1. Model I/O disk & multi-way merge

Misalkan total elemen adalah $N$, kapasitas RAM adalah $M$ elemen, dan ukuran satu blok transfer disk adalah $B$ elemen. Pada fase pertama, kita membaca dan mengurutkan $\lceil N/M \rceil$ run awal. Dengan menggabungkan $K \approx M/B$ run sekaligus pada setiap pass merge:

$$
\text{Total I/O blok} = \Theta\!\left(\frac{N}{B} \left(1 + \log_{M/B} \frac{N}{M}\right)\right)
$$

Menggabungkan $K$ aliran terurut sekaligus menggunakan Min-Heap berukuran $K$ membutuhkan $O(\log K)$ per elemen, jauh lebih hemat pass I/O dibanding 2-way merge berulang.

```mermaid
flowchart LR
    BIG["File Input N >> M"] --> SPL["Bagi & urutkan K run di disk"]
    SPL --> STR["Buka K ReadStream paralel"]
    STR --> HEAP["Min-Heap ukuran K O(log K) per elemen"]
    HEAP --> OUT["Tulis ke WriteStream output terurut"]
```

---

## 2. Replacement selection & analogi snowplow

Alih-alih memotong run persis sepanjang $M$, **Replacement Selection** mempertahankan elemen di dalam Min-Heap berukuran $M$: setiap kali elemen minimum `minVal` ditulis ke run aktif, elemen baru dari input yang $\ge \text{minVal}$ langsung masuk ke heap aktif, sedangkan elemen $< \text{minVal}$ dibekukan untuk run berikutnya. Dengan analogi snowplow di lintasan melingkar, rata-rata panjang run yang dihasilkan untuk input acak mencapai **$2M$**, mengurangi jumlah run awal menjadi setengahnya.

---

## Implementasi & verifikasi

Implementasi tersedia pada project mandiri [kode/package.json](kode/package.json):
- [kode/src/externalSort.ts](kode/src/externalSort.ts): `kWayMergeArrays`, `replacementSelection`, dan `externalSortFile` berbasis `node:fs` stream + `node:readline`.
- [kode/tests/externalSort.test.ts](kode/tests/externalSort.test.ts): uji `kWayMergeArrays`, verifikasi rata-rata panjang run $> 1.5M$ pada `replacementSelection`, serta uji end-to-end `externalSortFile` pada 1.500 integer termasuk nilai negatif dengan `chunkSize = 120`.

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

> [!IMPORTANT]
> **Di dunia nyata:** Sistem basis data relasional (PostgreSQL `tuplesort`), pipeline ETL streaming di Node.js, dan tahap Shuffle/Sort pada engine Big Data mengandalkan External K-Way Merge agar operasi `ORDER BY` dan pembuatan indeks B+Tree skala besar tetap berjalan dengan batas RAM tetap.

> [!WARNING]
> **Jebakan:** Membuka ribuan file run secara serentak (`K > 1000`) dapat menabrak batas file descriptor OS (`EMFILE`). Pada produksi, batasi fan-in merge (misalnya $K = 64$ atau $128$) secara bertahap dan selalu tutup stream di blok `finally`.

---

## Latihan

> Pembahasan lengkap: [solusi latihan](solusi/README.md).

1. Hitung berapa banyak pass merge yang diperlukan untuk mengurutkan $100\text{ GB}$ data dengan RAM $1\text{ GB}$ jika fan-in $K = 32$.
2. Modifikasi `externalSortFile` agar melakukan merge bertahap jika jumlah chunk awal melebihi `maxOpenFiles` (misalnya 32).

---

## Ringkasan

- External sorting membatasi memori pada buffer RAM dan meminimalkan jumlah transfer blok disk.
- Setelah run awal terbentuk, merge dengan fan-in $K$ memerlukan sekitar $\lceil\log_K R\rceil$ pass untuk $R$ run.
- Batas file terbuka, buffer per run, dan stabilitas comparator harus diperhitungkan dalam implementasi bertahap.

← [11 · Order statistics: Quickselect & Median-of-Medians](../11-order-statistics-dan-median-of-medians/README.md) · [Bagian II](../README.md) · [Silabus](../../../SILABUS.md) · [13 · Binary Search Tree & Order-Statistic Tree](../../bagian-3-pohon-dan-indexing/13-bst-dan-order-statistic-tree/README.md) →
