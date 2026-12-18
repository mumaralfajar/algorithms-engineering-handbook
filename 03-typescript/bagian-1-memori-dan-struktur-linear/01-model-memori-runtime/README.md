# Modul 01 · Model memori runtime & representasi data

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian I:** Memori & struktur data linear · **Estimasi:** ±3 jam
> **Prasyarat:** Dasar TypeScript/JavaScript dan notasi kompleksitas; belum memerlukan modul sebelumnya.

Pada model teoretis Random Access Machine (RAM), setiap operasi memori diasumsikan berbiaya $O(1)$ yang seragam. Namun di runtime V8 (Node.js dan Chrome), satu angka atau objek dapat disimpan sebagai nilai 31-bit langsung di dalam pointer, dialokasikan sebagai objek IEEE-754 di heap, atau dikemas rapat di dalam `ArrayBuffer` kontigu. Memahami representasi internal ini menjelaskan mengapa kode dengan kompleksitas asimtotik identik dapat memiliki selisih performa beberapa kali lipat.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membedakan representasi angka di V8: Small Integer (Smi) dengan pointer tagging dan HeapNumber IEEE-754 double.
2. Menjelaskan cara kerja Hidden Classes (Shapes) dan Inline Cache (IC) pada akses properti objek monomorphic vs polymorphic.
3. Mengukur penghematan memori dan pengurangan pointer indirection ketika memindahkan data numerik dari array objek ke `Float64Array` / `ArrayBuffer`.

---

## 1. V8 pointer tagging & Smis

Di arsitektur 64-bit, V8 menggunakan skema pointer tagging (dan pointer compression 32-bit pada build default Node.js) dengan bit paling tidak signifikan (LSB) sebagai penanda tipe:

- **Smi (Small Integer):** Bilangan bulat bertanda 31-bit ($-2^{30} \le x \le 2^{30} - 1$) disimpan langsung di dalam slot nilai dengan LSB `0`. Tidak ada alokasi heap yang terjadi.
- **HeapObject / HeapNumber:** Jika nilai berupa pecahan, melebihi rentang 31-bit, atau merupakan objek/string, slot menyimpan pointer ter-tag (LSB `1`) menuju objek di heap V8.

```mermaid
flowchart LR
    VAL["Nilai 32-bit / 64-bit di V8"] --> TAG{"Bit LSB = 0?"}
    TAG -- "Ya" --> SMI["Smi: integer 31-bit langsung tanpa alokasi heap"]
    TAG -- "Tidak" --> PTR["Pointer ke HeapObject (HeapNumber, Object, Array)"]
```

---

## 2. Hidden classes (Shapes) & inline cache

JavaScript tidak memiliki layout class statis seperti C# atau Java pada waktu kompilasi, namun V8 membangun graf transisi **Hidden Class** (atau **Shape / Map**) secara dinamis saat properti ditambahkan ke objek.

- Jika dua objek dibuat dengan **urutan properti identik** (misalnya selalu `{ x, y, z }`), keduanya berbagi Hidden Class yang sama. Inline Cache pada fungsi pembaca `p.z` tetap **monomorphic** dan membaca offset memori tetap dalam 1–2 instruksi.
- Jika urutan properti berubah (`{ z, y, x }`) atau properti opsional ditambahkan/dihapus dengan operator `delete`, objek berpindah ke Shape berbeda atau mode dictionary lambat. Inline Cache berubah menjadi **polymorphic** (memeriksa daftar Shape) atau **megamorphic** (lookup tabel hash global).

---

## 3. TypedArray & ArrayBuffer kontigu

Array standar JavaScript (`Array<Point3D>`) menyimpan referensi menuju objek-objek `Point3D` yang tersebar di heap. Mengakses `points[i].z` memerlukan dua lompatan pointer (pointer chasing): membaca alamat objek ke-$i$, lalu membaca field `z` di dalam objek tersebut.

Sebaliknya, `Float64Array` di atas `ArrayBuffer` menyimpan seluruh koordinat secara kontigu:

$$
\text{Byte bersih } n \text{ titik 3D} = 3n \times 8 \text{ byte} = 24n \text{ byte}
$$

Tidak ada object header per elemen, tidak ada boxing `HeapNumber`, dan CPU prefetcher dapat membaca baris cache berurutan secara optimal.

---

## Implementasi & verifikasi

Implementasi tersedia pada project mandiri [kode/package.json](kode/package.json):
- [kode/src/memoryModel.ts](kode/src/memoryModel.ts): perbandingan `sumZObjects` pada `Point3D[]` vs `sumZFlatTypedArray` pada `Float64Array` interleaved, `packPointsToTypedArray`, `estimateFlatBytes`, serta pembentuk titik monomorphic dan polymorphic.
- [kode/tests/memoryModel.test.ts](kode/tests/memoryModel.test.ts): verifikasi kesetaraan hasil numerik, batas `byteLength`, penanganan kasus kosong/tunggal, dan validasi `RangeError`.

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

> [!IMPORTANT]
> **Di dunia nyata:** Engine grafis WebGL/WebGPU, decoder biner jaringan, dan indeks vektor selalu memadatkan data numerik ke dalam `Float32Array` atau `Uint32Array` alih-alih jutaan objek kecil agar throughput stabil dan jeda Garbage Collector minimal.

> [!WARNING]
> **Jebakan:** Menggunakan operator `delete obj.prop` pada objek panas di dalam loop menghancurkan Hidden Class bersama dan memaksa objek masuk ke dictionary mode, sehingga setiap akses properti berikutnya melambat drastis. Gunakan assignment `obj.prop = undefined` bila nilai perlu dikosongkan sambil mempertahankan Shape.

---

## Latihan

> Pembahasan lengkap: [solusi latihan](solusi/README.md).

1. Hitung selisih total byte antara menyimpan $10^6$ titik 3D dalam `Float64Array` kontigu dibanding array berisi $10^6$ objek `{ x, y, z }` dengan asumsi pointer 4 byte (pointer compression) dan header objek minimal 12 byte per objek.
2. Modifikasi `createPolymorphicPoints` agar seluruh titik memiliki urutan properti `{ x, y, z }` dan optional field diinisialisasi sejak awal dengan `tag: undefined`, lalu periksa apakah `Object.keys` seluruh elemen menjadi seragam.

---

## Ringkasan

- `Float64Array` menyimpan angka dalam blok kontigu; objek JavaScript juga membawa header dan pointer sehingga jejak memorinya lebih besar.
- Menjaga urutan properti dan shape objek seragam membantu V8 memakai inline cache yang stabil.
- Pilih representasi berdasarkan pola akses dan ukur hasilnya; layout yang padat tidak otomatis unggul untuk setiap beban kerja.

[Bagian I](../README.md) · [Silabus](../../../SILABUS.md) · [02 · Dynamic array & bukti amortized resizing](../02-dynamic-array-dan-amortized-resizing/README.md) →
