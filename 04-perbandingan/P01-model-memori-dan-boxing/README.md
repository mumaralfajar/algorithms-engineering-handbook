# P01 · Model memori, value type vs reference type & overhead boxing

> **Bagian:** 04 · Perbandingan · **Estimasi:** ±2 jam · **Prasyarat:** F03 tentang kompleksitas serta dasar array dan tipe data pada C#, Java, dan TypeScript.

Dua implementasi dengan kompleksitas asimtotik $\Theta(n)$ yang identik dapat memiliki selisih konsumsi memori $5\times$ hingga $8\times$ tergantung bagaimana runtime merepresentasikan angka, struktur data, dan pointer di memori. Modul ini membedah model memori **C# 14 (.NET 10)**, **Java 25 (JVM)**, dan **TypeScript 7 (V8 / Node.js 24)**.

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Memperkirakan payload penyimpanan koleksi angka primitif dan koleksi reference/boxed dengan menyebutkan asumsi runtime.
2. Memilih `struct`, array primitif, koleksi generik, atau typed array sesuai pola akses.
3. Membandingkan konsekuensi layout memori lintas C#, Java, dan TypeScript tanpa menyamakan estimasi dengan ukuran heap terukur.

---

## Perbandingan arsitektur memori lintas runtime

| Aspek Memori | C# 14 (.NET 10) | Java 25 (JVM) | TypeScript 7 (V8 / Node.js 24) |
|---|---|---|---|
| **Value type kustom** | `struct` / `readonly record struct` (inline di stack/array) | Belum ada value class standar (Project Valhalla belum GA) | Tidak ada struct; objek selalu di heap V8 |
| **Generics primitif** | Reified generics: `List<int>` tanpa boxing | Type erasure: `ArrayList<Integer>` melakukan boxing `Integer` | `Array<number>` memakai Smi (31-bit) atau `HeapNumber` |
| **Overhead objek heap** | Object header + MethodTable pointer (16 byte di x64) | Mark word + Klass pointer (12–16 byte dengan Compressed OOP) | Hidden Class (Map) pointer + properti di heap |
| **Buffer kontigu primitif** | `int[]`, `Span<T>`, `Memory<T>` | `int[]`, `double[]`, `ByteBuffer` | `Int32Array`, `Float64Array`, `Uint8Array` |

---

## Estimasi biaya memori untuk $N = 10^6$ bilangan bulat 32-bit

1. **C# 14 (`int[]` atau `List<int>`):**
   - Data tersimpan inline: $4\text{ byte} \times 10^6 \approx 4\text{ MB}$ (+ overhead header array tunggal).
2. **Java 25 (`ArrayList<Integer>` vs `int[]`):**
   - `int[]`: $4\text{ MB}$ kontigu.
   - `ArrayList<Integer>`: array referensi ($4\text{ MB}$ dengan Compressed OOP) + $10^6$ objek `Integer` masing-masing $16\text{ byte}$ = **$\approx 20\text{ MB}$** serta pointer chasing saat iterasi.
3. **TypeScript / V8 (`number[]` vs `Int32Array`):**
   - `Int32Array`: $4\text{ MB}$ kontigu.
   - `number[]` dengan nilai 31-bit bertanda (Smi): $4\text{ MB}$ (pointer compression V8); namun jika nilai melebihi 31-bit atau berubah menjadi float, V8 mengalokasikan `HeapNumber` ($16\text{ byte}$ per elemen) dan menurunkan representasi array dari `PACKED_SMI_ELEMENTS` ke `PACKED_DOUBLE_ELEMENTS` atau `HOLEY_ELEMENTS`.

## Analisis dan pembuktian

Untuk $N$ integer 32-bit, payload array primitif adalah $4N$ byte. Array referensi berukuran $rN$ byte ditambah objek boxing berukuran $hN$ byte membutuhkan $(r+h)N$ byte, tidak termasuk alignment dan metadata koleksi. Dengan asumsi tabel $r=4$ dan $h=16$, rasio terhadap array primitif adalah $(4+16)/4=5$. Ini estimasi, bukan kontrak ukuran objek: header, alignment, pointer compression, serta representasi V8 bergantung versi dan konfigurasi.

## Implementasi: alokasi yang dibandingkan

Operasi berikut menyimpan satu juta nilai pada masing-masing runtime; ukuran sebenarnya sebaiknya diukur dengan profiler runtime, bukan disimpulkan dari alokasi sumber.

```csharp
int[] packed = new int[1_000_000];
List<int> values = new(1_000_000);
for (int i = 0; i < 1_000_000; i++) { packed[i] = i; values.Add(i); }
```

```java
int[] packed = new int[1_000_000];
List<Integer> boxed = new ArrayList<>(1_000_000);
for (int i = 0; i < 1_000_000; i++) { packed[i] = i; boxed.add(i); }
```

```typescript
const packed = new Int32Array(1_000_000);
const ordinary: number[] = new Array(1_000_000).fill(0);
```

`int[]`/`Int32Array` memberi payload empat byte per elemen; `List<Integer>` menambahkan wrapper, sedangkan layout `number[]` ditentukan V8 dan dapat berubah saat jenis nilai bercampur. TypeScript tidak memiliki `number[]` yang secara semantik di-box sebagai wrapper; variabel `ordinary` menunjukkan array JavaScript biasa. Isi dan iterasikan seluruh elemen saat mengukur agar hasil merepresentasikan penggunaan nyata.

```mermaid
flowchart TD
    Q1{"Apakah koleksi menyimpan jutaan nilai numerik?"} -->|Tidak| R1["Koleksi standar (List / ArrayList / Array) memadai"]
    Q1 -->|Ya| Q2{"Apakah runtime melakukan boxing pada tipe generik?"}
    Q2 -->|Ya| R2["Gunakan array primitif / TypedArray (int[] / Int32Array)"]
    Q2 -->|Tidak| R3["Reified struct / List<int> sudah bebas boxing"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Pada Capstone `Mini Embedded Storage Engine` (C#), `Mini Network & Routing Engine` (Java), dan `Mini Full-Text Search Engine` (TypeScript), struktur panas (seperti B+Tree page, CSR graph, dan postings list) sengaja menghindari objek terbungkus (`Integer`, `object[]`) dan memilih `Span<byte>`, `int[]`/`long[]`, serta `Uint32Array`/`Float64Array`.

> [!WARNING]
> **Jebakan:** Di C#, meletakkan `struct` yang terlalu besar ($> 16$–$24$ byte) ke parameter tanpa modifier `in` / `ref readonly` memicu penyalinan nilai berulang di stack, sementara memanggil method interface pada `struct` tanpa generic constraint `where T : ISomething` memicu **silent boxing**.

## Latihan

1. Dengan asumsi referensi 4 byte dan wrapper `Integer` 16 byte, hitung payload array referensi dan wrapper untuk 250.000 nilai, lalu bandingkan dengan `int[]`.
2. Jelaskan mengapa `List<int>` pada C# dan `List<Integer>` pada Java tidak boleh dianggap memiliki layout elemen yang sama.

Solusi beralasan dan asumsi perhitungan: [solusi P01](solusi/solusi.md).

## Ringkasan

- Array primitif menyimpan payload angka secara kontigu; boxing menambah objek dan pointer.
- Angka ukuran heap adalah perkiraan yang harus diverifikasi pada runtime dan versi yang dipakai.
- Pilih representasi berdasarkan kebutuhan akses, bukan klaim umum bahwa satu bahasa selalu lebih hemat.

---

[Perbandingan](../README.md) · [Silabus](../../SILABUS.md) · [P02 · Rosetta Stone koleksi standar lintas C#, Java & TypeScript](../P02-rosetta-koleksi-standar/README.md) →
