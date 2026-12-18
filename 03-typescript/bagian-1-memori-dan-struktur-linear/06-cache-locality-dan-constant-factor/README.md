# Modul 06 · Cache locality, memory pooling & constant factor

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian I:** Memori & struktur data linear · **Estimasi:** ±3 jam
> **Prasyarat:** M01 (representasi data) dan dasar aritmetika matriks.

Dua algoritma dengan kompleksitas asimtotik sama-sama $\Theta(n^2)$ dapat berbeda kecepatan puluhan kali lipat pada perangkat keras nyata. Penyebab utamanya adalah hierarki CPU cache (L1, L2, L3 berukuran cache line 64 byte) dan tekanan pada Garbage Collector V8. Modul ini membahas pola akses memori kontigu, cache blocking, tata letak Structure of Arrays (SoA), dan teknik pooling buffer.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Menjelaskan mengapa traversal row-major pada `Int32Array` memanfaatkan spatial locality jauh lebih baik daripada column-major.
2. Mengimplementasikan cache-blocked matrix transpose untuk meminimalkan cache miss pada matriks besar.
3. Mengubah tata letak Array of Structures (AoS) menjadi Structure of Arrays (SoA) dan memakai ulang workspace `TypedArray` untuk menekan alokasi heap.

---

## 1. Matrix traversal row vs column major

Pada matriks $R \times C$ yang dipetakan ke `Int32Array` satu dimensi di indeks `r * C + c`:
- **Row-major:** mengakses elemen berurutan di memori. Satu cache line 64 byte memuat 16 elemen `Int32` sekaligus, sehingga 15 akses berikutnya langsung hit di L1 cache.
- **Column-major:** melompat sejauh $4C$ byte di setiap iterasi. Untuk matriks besar, setiap langkah memicu cache miss baru dan berpotensi membuang sebagian besar isi cache line yang baru diambil.

---

## 2. Cache-blocked transpose & AoS vs SoA

Pada transpose matriks $n \times n$, salah satu sisi (baca atau tulis) pasti berstride $n$. Dengan membagi matriks menjadi blok $B \times B$ sehingga satu sub-blok muat di L1/L2 cache, seluruh baca dan tulis di dalam blok tetap hangat di cache sebelum berlanjut ke blok berikutnya.

Demikian pula untuk kumpulan data partikel:
- **AoS (`Particle[]`):** setiap partikel adalah objek heap terpisah yang menyimpan `x, y, vx, vy`. Menjumlahkan `vx + vy` menarik `x` dan `y` ke cache sekaligus melakukan pointer chasing.
- **SoA (`ParticleSoA`):** memisahkan `vx` dan `vy` ke dalam `Float64Array` terpisah sehingga loop penjumlahan hanya menyentuh byte yang benar-benar dibutuhkan.

```mermaid
flowchart LR
    AOS["AoS: Array of Objects (pointer chasing + field x,y ikut terbawa)"] --> SOA["SoA: Float64Array terpisah per field (kontigu, L1 friendly)"]
```

---

## Implementasi & verifikasi

Implementasi tersedia pada project mandiri [kode/package.json](kode/package.json):
- [kode/src/cacheLocality.ts](kode/src/cacheLocality.ts): `sumRowMajor`, `sumColumnMajor`, `naiveTranspose`, `blockedTranspose`, `ParticleSoA`, `sumVelocityAoS`, dan `prefixSumInto` dengan reusable workspace.
- [kode/tests/cacheLocality.test.ts](kode/tests/cacheLocality.test.ts): verifikasi kesamaan row-major vs column-major, uji `blockedTranspose` pada dimensi prima $n = 97$ dan sifat involusi, uji `ParticleSoA` vs AoS, serta uji `prefixSumInto`.

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

> [!IMPORTANT]
> **Di dunia nyata:** Mesin game berbasis Entity Component System (ECS) serta pustaka komputasi numerik browser/Node.js seperti TensorFlow.js dan Apache Arrow JS menyimpan kolom data secara SoA di atas `TypedArray` agar loop pemrosesan dan transfer ke WebAssembly/GPU berjalan tanpa serialisasi ulang.

> [!WARNING]
> **Jebakan:** Mengalokasikan `new Int32Array(n)` atau array sementara di dalam loop berfrekuensi tinggi (misalnya setiap frame atau setiap request) membebani V8 Scavenger GC. Alokasikan scratchpad buffer sekali di luar loop dan kirim sebagai parameter output seperti pada `prefixSumInto`.

---

## Latihan

> Pembahasan lengkap: [solusi latihan](solusi/README.md).

1. Hitung ukuran blok $B$ maksimal untuk `blockedTranspose` pada `Float64Array` jika dua blok $B \times B$ (sumber dan tujuan) harus muat bersama di L1 data cache berukuran 32 KB.
2. Ubah `prefixSumInto` agar menangani `Float64Array` secara aman meski `input` dan `out` merujuk ke buffer yang sama (in-place prefix sum).

---

## Ringkasan

- Traversal berurutan pada data kontigu memanfaatkan cache line; layout AoS atau SoA dipilih menurut field yang benar-benar diakses.
- Blocking membatasi working set transpose agar sumber dan tujuan tetap berada di cache tingkat dekat.
- Analisis $O(n)$ tidak menangkap biaya cache miss, alokasi, dan bandwidth; benchmark harus mengukur workload yang representatif.

← [05 · Hash table: chaining, open addressing & universal hashing](../05-hash-table-dan-universal-hashing/README.md) · [Bagian I](../README.md) · [Silabus](../../../SILABUS.md) · [07 · Insertion sort, merge sort & hibrida Timsort](../../bagian-2-sorting-dan-order-statistics/07-insertion-merge-dan-timsort/README.md) →
