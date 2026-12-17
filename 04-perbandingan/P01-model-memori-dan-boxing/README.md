# P01 · Model memori, value type vs reference type & overhead boxing

> **Bagian:** 04 · Perbandingan · **Estimasi:** ±2 jam

Dua implementasi dengan kompleksitas asimtotik $\Theta(n)$ yang identik dapat memiliki selisih konsumsi memori $5\times$ hingga $8\times$ tergantung bagaimana runtime merepresentasikan angka, struktur data, dan pointer di memori. Modul ini membedah model memori **C# 14 (.NET 10)**, **Java 25 (JVM)**, dan **TypeScript 7 (V8 / Node.js 24)**.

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

---

[Perbandingan](../README.md) · [Silabus](../../SILABUS.md) · [P02 · Rosetta Stone koleksi standar lintas C#, Java & TypeScript](../P02-rosetta-koleksi-standar/README.md) →
