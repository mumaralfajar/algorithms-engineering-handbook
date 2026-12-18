# Modul 41 · Algoritma paralel (Work-Span) & struktur data lock-free

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian VII:** Teori kompleksitas & optimasi runtime · **Estimasi:** ±4 jam
> **Prasyarat:** M04 (stack/queue) dan model konkurensi/Atomics dasar.

Modul ini memformalkan paralelisme melalui **Work-Span DAG model** dan **Hukum Brent**, menguraikan pola divide-and-conquer untuk **Worker Threads** di Node.js, serta membangun **Treiber Lock-Free Stack** di atas `SharedArrayBuffer` dan `Atomics.compareExchange` lengkap dengan version tag anti-ABA.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Menghitung **Work ($T_1$)**, **Span ($T_\infty$)**, dan batas waktu eksekusi pada $p$ worker melalui Hukum Brent.
2. Mendesain algoritma divide-and-conquer paralel untuk `worker_threads` dengan sequential threshold.
3. Mengimplementasikan struktur data **lock-free** di JavaScript/TypeScript menggunakan `SharedArrayBuffer`, `Int32Array`, dan `Atomics.compareExchange`.
4. Memitigasi **ABA problem** pada CAS menggunakan version tag di dalam integer atomik 32-bit.

---

## Fondasi teori & pembuktian

### 1. Model DAG Work-Span & Hukum Brent

Setiap komputasi paralel dapat direpresentasikan sebagai DAG:

- **$T_1$ (Work):** Total operasi di seluruh simpul DAG.
- **$T_\infty$ (Span):** Panjang jalur kritis terpanjang dari awal ke akhir DAG.

Menurut **Hukum Brent**:
$$\max\left(\frac{T_1}{p}, T_\infty\right) \le T_p \le \frac{T_1}{p} + T_\infty$$

Pada Worker Threads Node.js, komunikasi lewat `postMessage` memiliki biaya serialisasi. Karena itu, tugas besar dibagi menjadi sub-tugas di atas `SharedArrayBuffer` agar nol-salinan (zero-copy) dengan threshold sekuensial yang memadai.

### 2. SharedArrayBuffer & Atomics.compareExchange

Pada `SharedAtomicTreiberStack`, slot `head` menyimpan `(abaTag << 16) | nodeIndex` dalam satu `Int32`:

1. Baca `oldHead` secara atomik dengan `Atomics.load`.
2. Tulis pointer `next` simpul baru ke `oldIdx`.
3. Naikkan `abaTag` dan eksekusi `Atomics.compareExchange(view, 0, oldHead, newHead)` hingga berhasil tanpa mengunci thread.

```mermaid
flowchart TD
    S["Atomics.load(head)"] --> C{"Atomics.compareExchange sukses?"}
    C -->|Ya| OK["Push/Pop linearizable selesai"]
    C -->|Tidak| S
```

> [!IMPORTANT]
> **Di dunia nyata:** Aplikasi web berkinerja tinggi (audio DSP, WebGL physics, video transcoding) serta worker pool Node.js memakai `SharedArrayBuffer` + `Atomics` untuk ring buffer dan lock-free queue lintas thread.

> [!WARNING]
> **Jebakan:** Tanpa version tag (`abaTag`) pada pointer indeks yang didaur ulang, thread lain dapat mengganti `A -> B -> A` saat thread pertama tertidur sehingga `compareExchange` mengira kondisi tidak berubah (**ABA problem**).

---

## Implementasi & pengujian (TypeScript 7)

Project mandiri modul ini berada di [kode/package.json](kode/package.json):

- [parallelLockFree.ts](kode/src/parallelLockFree.ts): `divideAndConquerMergeSort` (dengan kalkulasi `workOps` dan `spanOps`) serta `SharedAtomicTreiberStack`.
- [parallelLockFree.test.ts](kode/tests/parallelLockFree.test.ts): verifikasi pengurutan 20.000 elemen (`spanOps < workOps`) dan invariant LIFO + `headVersionTag` pada `SharedArrayBuffer`.

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

---

## Analisis, bukti, dan latihan

### Bukti dan analisis paralel serta lock-free

Work-span model mengukur total operasi T₁ dan critical-path span T∞. Pada P prosesor, waktu eksekusi memenuhi batas bawah `T_P≥max(T₁/P,T∞)`; scheduler greedy memberi batas atas `T_P≤T₁/P+T∞` (Brent). Jadi speedup dibatasi parallelism `T₁/T∞`; memecah kerja terlalu kecil dapat menambah overhead tanpa menurunkan span efektif.

Treiber stack linearizes `push`/`pop` pada operasi CAS yang berhasil di head. CAS memastikan hanya satu thread mengubah head berdasarkan nilai lama yang diamati. Namun pointer head yang kembali ke nilai sama dapat memicu ABA; version tag membedakan generasi selama tidak wrap. Tag terbatas 16-bit bukan bukti bebas ABA tanpa batas waktu/operasi; kapasitas dan kebijakan wrap harus dinyatakan.

## Latihan
1. Jika `T₁=1200`, `T∞=100`, dan P=8, berikan rentang batas Brent untuk waktu paralel.
2. Tentukan linearization point operasi `push` Treiber.
3. Mengapa version tag 16-bit mengurangi tetapi tidak menghapus semua risiko ABA?

[Solusi langkah demi langkah](solusi/README.md).

## Referensi runtime dan implementasi

**Runtime version-sensitive:** semantik memori atomik ditentukan spesifikasi ECMAScript [`Atomics`](https://tc39.es/ecma262/#sec-atomics-object), sementara ketersediaan SharedArrayBuffer bergantung lingkungan; dukungan Node dijelaskan pada [`worker_threads`](https://nodejs.org/docs/latest-v24.x/api/worker_threads.html).

## Ringkasan

- Work-span membatasi speedup dengan parallelism `T₁/T∞`; lebih banyak worker tidak menghapus critical path.
- CAS memberi linearization point untuk operasi Treiber, tetapi tag ABA terbatas tetap memerlukan asumsi/pengelolaan wrap yang jelas.

---

← [40 · Randomized (Las Vegas vs Monte Carlo) & online algorithms](../40-randomized-dan-online-algorithms/README.md) · [Bagian VII](../README.md) · [Silabus](../../../SILABUS.md) · [42 · Optimasi V8: Monomorphic IC, TypedArray & pengantar WebAssembly](../42-optimasi-v8-typedarray-dan-wasm/README.md) →
