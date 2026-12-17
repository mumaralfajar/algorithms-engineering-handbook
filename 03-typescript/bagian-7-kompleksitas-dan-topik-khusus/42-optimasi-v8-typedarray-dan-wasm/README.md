# Modul 42 · Optimasi V8: Monomorphic IC, TypedArray & pengantar WebAssembly

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian VII:** Teori kompleksitas & optimasi runtime · **Estimasi:** ±4 jam

Meskipun kompleksitas asimtotik sama-sama $O(n)$, kode TypeScript/JavaScript di V8 dapat mengalami perlambatan drastis apabila memicu **megamorphic inline cache**, alokasi heap objek sementara, atau pointer chasing pada array objek. Modul ini membahas cara menjaga **Monomorphic IC**, memakai `Float64Array` untuk komputasi numerik, serta kapan memindahkan kernel CPU ke **WebAssembly**.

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

V8 menyematkan **Hidden Class** pada setiap objek berdasarkan urutan dan tipe inisialisasi propertinya. Jika fungsi akses selalu menerima objek dengan satu Hidden Class yang sama, IC bersifat **monomorphic** dan JIT TurboFan dapat meng-inline akses field menjadi satu instruksi offset memori. Sebaliknya, mencampur objek dengan urutan properti berbeda atau properti opsional dinamis mengubah IC menjadi **polymorphic** atau **megamorphic** (lookup hash lambat).

### 2. Batch Numeric via Float64Array & Kapan ke WebAssembly

- **`Float64Array`:** Menyimpan nilai IEEE-754 64-bit secara kontigu tanpa boxing heap, sehingga sangat ramah CPU cache dan mudah dioptimalkan TurboFan.
- **WebAssembly:** Pindahkan kernel ke `.wasm` apabila komputasi bersifat CPU-bound intensif dengan data biner kontigu (seperti SIMD vector math, kompresi, kriptografi, atau parsing biner besar) sehingga biaya marshalling JS-ke-Wasm terbayar oleh kecepatan eksekusi deterministik tanpa deoptimisasi JIT.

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
> **Jebakan:** Memanggil `arr.split(',')` atau `delete obj.prop` di dalam hot loop merusak Hidden Class menjadi dictionary mode dan memicu alokasi garbage collection masif.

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

← [41 · Algoritma paralel (Work-Span) & struktur data lock-free](../41-parallel-dan-lock-free-algorithms/README.md) · [Bagian VII](../README.md) · [Silabus](../../../SILABUS.md)
