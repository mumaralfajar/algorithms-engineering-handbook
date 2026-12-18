# Modul 42 · Optimasi V8: Monomorphic IC, TypedArray & pengantar WebAssembly

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian VII:** Teori kompleksitas & optimasi runtime · **Estimasi:** ±4 jam
> **Prasyarat:** M01 (model runtime), M06 (locality), dan dasar pengukuran eksperimen.

Meskipun kompleksitas asimtotik sama-sama $O(n)$, biaya nyata TypeScript/JavaScript dapat dipengaruhi pola inline cache, alokasi objek sementara, dan pointer chasing. Efek serta besar dampaknya bergantung pada versi V8 dan workload, sehingga ukur sebelum memilih optimisasi. Modul ini membahas cara menjaga **Monomorphic IC**, memakai `Float64Array` untuk komputasi numerik, serta kapan memindahkan kernel CPU ke **WebAssembly**.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Memahami **Hidden Class (Map)** di V8 dan menjaga **Inline Cache (IC)** tetap monomorphic.
2. Menghilangkan pointer chasing dan GC pressure dengan **Structure-of-Arrays** di atas `Float64Array`.
3. Menulis parser `charCodeAt` zero-allocation untuk menghindari alokasi substring/array sementara.
4. Menentukan kapan sebuah kernel komputasi layak dipindahkan ke **WebAssembly (Wasm)**.

---

## Fondasi teori & praktik V8

### 1. Menjaga Inline Cache (IC) Monomorphic

V8 menggunakan metadata bentuk objek (sering disebut **Hidden Class/Map**) untuk mengoptimalkan akses properti; [uraian V8 tentang fast properties](https://v8.dev/blog/fast-properties) menjelaskan model implementasinya. Fungsi yang menerima satu bentuk objek dapat memiliki IC monomorphic dan menjadi kandidat optimisasi JIT. Bentuk properti yang beragam dapat membuat IC polymorphic/megamorphic dan mengubah peluang optimisasi; ini detail implementasi yang dapat berubah antarversi, bukan jaminan instruksi atau latency tertentu.

### 2. Batch Numeric via Float64Array & Kapan ke WebAssembly

- **`Float64Array`:** Menyimpan elemen IEEE-754 64-bit dalam storage typed-array yang berurutan; akses JS tetap menggunakan nilai Number. Layout dapat membantu locality, tetapi tidak menjamin peningkatan performa untuk semua ukuran/workload.
- **WebAssembly:** Pertimbangkan `.wasm` untuk kernel CPU-bound dengan data biner kontigu hanya setelah profiling menunjukkan manfaat yang menutup biaya boundary/marshalling. Wasm tidak otomatis lebih cepat; ukur implementasi terhadap baseline V8 pada versi runtime dan workload sasaran.

```mermaid
flowchart TD
    Q1{"Apakah hot loop memproses numerik padat / biner?"} -->|Tidak| R1["Jaga objek ber-Hidden-Class monomorphic"]
    Q1 -->|Ya| Q2{"Apakah masih cukup cepat dengan TypedArray di V8?"}
    Q2 -->|Ya| R2["Gunakan Float64Array / Int32Array kontigu"]
    Q2 -->|Tidak| R3["Pindahkan kernel CPU-bound ke WebAssembly"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Library grafik, audio, dan machine learning di JS/TS (seperti TensorFlow.js dan Three.js) menempatkan seluruh buffer koordinat dan matriks ke dalam `Float32Array` / `Float64Array` atau backend WebAssembly SIMD.

> [!WARNING]
> **Jebakan:** `split()` membuat hasil berupa array/string baru; `delete obj.prop` dapat mengubah representasi/optimisasi objek. Dampak pastinya bergantung pola dan versi V8—jangan mengasumsikan tiap pemanggilan pasti memicu dictionary mode atau GC masif; ukur hot path dan hindari alokasi yang tidak diperlukan.

---

## Implementasi & pengujian (TypeScript 7)

Project mandiri modul ini berada di [kode/package.json](kode/package.json):

- [v8PerfKernels.ts](kode/src/v8PerfKernels.ts): `createMonomorphicPoint`, `sumSquaredDistancesAoO` vs `sumSquaredDistancesSoA` (`Float64Array`), dan `parseAndSumCsvZeroAlloc`.
- [v8PerfKernels.test.ts](kode/tests/v8PerfKernels.test.ts): verifikasi kesetaraan SoA vs AoO dan parser `charCodeAt` zero-allocation terhadap `split`.

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

---

## Analisis, bukti, dan latihan

### Bukti dan analisis eksperimen runtime

Untuk membandingkan AoS dan SoA, pastikan kedua versi menghitung hasil identik; lalu pisahkan biaya konversi data dari kernel dan ukur keduanya. SoA membaca satu field dalam stride rapat, sedangkan AoS memuat objek/field lain yang tidak dibutuhkan. Namun V8 dapat mengoptimalkan layout dan akses berdasarkan pola aktual; TypedArray bukan otomatis lebih cepat untuk semua ukuran, karena biaya setup dan bandwidth memori dapat mendominasi.

Benchmark doubling gunakan input deterministik berukuran `n,2n,4n`, warm-up dan beberapa sampel. Untuk waktu median `t(n)`, rasio `t(2n)/t(n)` mendekati 1 untuk biaya setup tetap, 2 untuk linear, 4 untuk kuadratik, dan sekitar `2·(log(2n)/log n)` untuk `n log n`. Rasio empiris adalah observasi, bukan bukti kompleksitas atau hard gate CI; catat versi Node/V8 dan jangan menggagalkan build hanya karena noise.

## Latihan
1. Buat perhitungan ekspektasi rasio waktu untuk kernel linear dan kuadratik saat n berlipat dua.
2. Sebutkan dua alasan SoA bisa lebih lambat daripada AoS untuk input kecil.
3. Rancang benchmark parser CSV yang memastikan hasil sama dengan parser referensi dan tidak memasukkan pembuatan string ke waktu kernel.

[Solusi langkah demi langkah](solusi/README.md).

## Referensi runtime dan implementasi

**Klaim V8 dan API pengukuran:** perilaku fast properties/hidden classes dijelaskan oleh [V8: Fast properties](https://v8.dev/blog/fast-properties), bukan kontrak kecepatan yang dijamin. API timing yang dipakai benchmark track didokumentasikan pada [Node.js v24 `perf_hooks`](https://nodejs.org/docs/latest-v24.x/api/perf_hooks.html); dukungan native TypeScript stripping Node v24 dijelaskan di [Node.js TypeScript](https://nodejs.org/docs/latest-v24.x/api/typescript.html).

## Ringkasan

- TypedArray, SoA, dan WebAssembly adalah pilihan implementasi yang harus diukur pada workload sasaran; tidak satu pun otomatis lebih cepat.
- Benchmark doubling mencatat input dan sampel; rasio memberi observasi skala, bukan bukti kompleksitas atau hard gate CI.

---

← [41 · Algoritma paralel (Work-Span) & struktur data lock-free](../41-parallel-dan-lock-free-algorithms/README.md) · [Bagian VII](../README.md) · [Silabus](../../../SILABUS.md)
