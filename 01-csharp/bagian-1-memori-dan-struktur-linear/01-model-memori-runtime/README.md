# Modul 01 · Model memori runtime & representasi data

> **Track:** C# (C# 14 / .NET 10) · **Bagian I:** Memori & struktur data linear · **Estimasi:** ±3 jam · **Prasyarat:** F07 · Model komputasi RAM & hierarki memori.

Model Word-RAM menganggap setiap akses memori bernilai seragam $O(1)$. Di atas .NET 10 CLR, cara Anda memodelkan tipe data (`struct` vs `class`) dan bagaimana Anda mengakses potongan memori (`Span<T>` vs `string.Split`) menentukan apakah CPU mendapat data secara berurutan dari cache line L1 atau terjebak pointer chasing dan alokasi GC.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Menghitung kebutuhan memori aktual array `struct` vs array `class` pada arsitektur 64-bit .NET 10.
2. Membuktikan pengurangan constant factor alokasi dan cache miss dari tata letak kontigu.
3. Mengimplementasikan parsing dan transformasi memori nol-alokasi menggunakan `Span<T>`, `ReadOnlySpan<char>`, dan `MemoryMarshal`.

---

## 1. Analisis matematis tata letak memori `.NET 10` (64-bit)

Misalkan kita menyimpan $n$ titik 3D bertipe `double` (masing-masing 8 byte, total payload $24$ byte):

1. **Array of Value Types (`Point3D[]` dengan `readonly struct`):**
   Seluruh $n$ struct disimpan berdempetan langsung di dalam satu blok memori array. Total jejak memori:

$$
M_{\text{struct}}(n) = 24\text{ byte (array header)} + 24n\text{ byte}
$$

   Dalam satu cache line 64 byte, CPU menarik hingga $\lfloor 64 / 24 \rfloor = 2$ elemen sekaligus secara deterministik.

2. **Array of Reference Types (`Point3DClass[]` dengan `class`):**
   Array hanya menyimpan $n$ pointer referensi (masing-masing 8 byte pada 64-bit non-compressed atau 8 byte ref), lalu setiap objek `Point3DClass` di heap membawa **16 byte overhead** (8 byte Object Header + 8 byte MethodTable Pointer) + 24 byte payload = 40 byte (dibulatkan kelipatan 8 menjadi 40–48 byte):

$$
M_{\text{class}}(n) = (24 + 8n) + 40n = 24 + 48n\text{ byte}
$$

   Artinya, `class[]` memakan **$\ge 2\times$ lebih banyak RAM**, menghasilkan $n$ objek terpisah untuk di-scan oleh Garbage Collector, dan memaksa 1 pointer dereference tambahan di setiap akses.

   Angka header/object di atas adalah model estimasi untuk konfigurasi runtime/arsitektur yang disebut, bukan jaminan layout ABI .NET. Ukuran aktual value type dapat diukur dengan [`Unsafe.SizeOf<T>()`](https://learn.microsoft.com/dotnet/api/system.runtime.compilerservices.unsafe.sizeof?view=net-10.0); jangan menganggap API itu mengungkap seluruh overhead objek `class`. Begitu pula, `Span<T>` adalah abstraksi view memori, bukan jaminan otomatis bahwa seluruh kode pemakainya bebas alokasi ([dokumentasi `Span<T>` .NET 10](https://learn.microsoft.com/dotnet/api/system.span-1?view=net-10.0)).

---

## 2. Visualisasi tata letak memori

```mermaid
flowchart LR
    subgraph S["Point3D[] (Contiguous Structs)"]
        S1["Header 24B"] --> S2["P0: X,Y,Z (24B) | P1: X,Y,Z (24B) | P2: X,Y,Z (24B)"]
    end

    subgraph C["Point3DClass[] (Pointer Chasing)"]
        C1["Array Refs: ref0 | ref1 | ref2"] --> C2["Heap Obj0: 16B hdr + 24B"]
        C1 --> C3["Heap Obj1: 16B hdr + 24B"]
    end
```

---

## 3. Implementasi & verifikasi nol-alokasi

Project mandiri tersedia di [kode/MemoryModel.slnx](kode/MemoryModel.slnx):
- [DataLayouts.cs](kode/src/MemoryModel/DataLayouts.cs): mendemonstrasikan `Unsafe.SizeOf<Point3D>()`, `MemoryMarshal.Cast<Point3D, double>`, dan `ParseAndSumCsvZeroAlloc` berbasis `ReadOnlySpan<char>.Split(',')`.
- [MemoryModelTests.cs](kode/tests/MemoryModel.Tests/MemoryModelTests.cs): memverifikasi ukuran byte tepat `24` serta menegaskan `GC.GetAllocatedBytesForCurrentThread()` bertambah **0 byte** saat mem-parsing string CSV.

Jalankan dari folder `kode/`:

```powershell
dotnet test -c Release
```

> [!IMPORTANT]
> **Di dunia nyata:** Tipe `struct` yang terlalu besar (> 64 byte) bila sering dikirim by-value tanpa `in` / `ref readonly` justru memakan biaya penyalinan stack. Gunakan `readonly record struct` berukuran $\le 32$ byte atau teruskan via `in` parameter.

> [!WARNING]
> **Jebakan:** Melakukan boxing secara tidak sadar—misalnya memasukkan `struct` ke `object`, `ArrayList`, atau memanggil method non-overridden dari interface tanpa constraint generik `where T : struct, IComparable<T>`—sehingga mengembalikan overhead alokasi heap 24+ byte per item.

---

## Latihan

[Pembahasan dan solusi bekerja](solusi/README.md).

1. **Teori:** Hitung batas atas total cache miss pada 64-byte cache line saat menjumlahkan $10^6$ elemen `Point3D[]` secara sekuensial (asumsi $\approx 3$ elemen per 2 cache line) vs `Point3DClass[]` (1 miss per pointer dereference).
2. **Implementasi ([Exercises.cs](kode/src/MemoryModel/Exercises.cs)):** Lengkapi dan uji `ReverseInPlace<T>(Span<T> span)` beserta bukti Loop Invariant-nya.
3. **Zero-alloc ([Exercises.cs](kode/src/MemoryModel/Exercises.cs)):** Verifikasi `CountTokensZeroAlloc` menghasilkan 0 byte alokasi heap.

---

## Ringkasan

- `struct` dalam array disimpan kontigu tanpa object header per elemen, memangkas jejak memori ~50% dan menghilangkan pointer chasing.
- `Span<T>` dan `ReadOnlySpan<char>` memungkinkan operasi slicing dan parsing dalam $O(n)$ waktu dengan **0 byte alokasi heap**.
- `MemoryMarshal.Cast` mengizinkan interpretasi ulang memori kontigu secara aman tanpa menyalin array.

---

[Bagian I](../README.md) · [Silabus](../../../SILABUS.md) · [02 · Dynamic array & bukti amortized resizing](../02-dynamic-array-dan-amortized-resizing/README.md) →
