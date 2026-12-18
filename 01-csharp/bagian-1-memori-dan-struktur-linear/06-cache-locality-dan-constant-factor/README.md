# Modul 06 · Cache locality, memory pooling & constant factor

> **Track:** C# (C# 14 / .NET 10) · **Bagian I:** Memori & struktur data linear · **Estimasi:** ±3 jam · **Prasyarat:** F07 · Model komputasi RAM & M01 · Model memori runtime.

Dua algoritma yang sama-sama memiliki kompleksitas waktu $\Theta(n^2)$ bisa berbeda kecepatan 10 hingga 30 kali lipat hanya karena cara mengakses memori. Modul ini menganalisis jumlah cache miss secara matematis, membandingkan pola **Array of Structs (AoS)** vs **Struct of Arrays (SoA)**, dan mempraktikkan `ArrayPool<T>` untuk menghilangkan tekanan Garbage Collector.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Menghitung selisih cache miss $\Theta(n^2 / B)$ vs $\Theta(n^2)$ antara traversal matriks row-major dan column-major.
2. Menerapkan Tiled/Blocked Matrix Transpose serta tata letak Struct of Arrays (SoA).
3. Menggunakan `ArrayPool<T>.Shared` secara aman (`try/finally Return`) untuk workspace berumur pendek.

---

## 1. Analisis matematis Cache Miss: Row-Major vs Column-Major

Misalkan matriks persegi $n \times n$ bertipe `int` (4 byte) disimpan secara row-major pada array 1D dan satu cache line berukuran $B = 64$ byte ($16$ integer):

- **Row-Major (`r` di luar, `c` di dalam):** Akses berurutan `matrix[r * n + c]` memanfaatkan seluruh 16 elemen per cache line, menghasilkan:

$$
\text{Cache Misses}_{\text{row}} = \Theta\!\left(\frac{n^2}{16}\right)
$$

- **Column-Major (`c` di luar, `r` di dalam):** Untuk $n$ cukup besar ($4n > \text{ukuran cache}$), setiap lompatan sebesar $n$ elemen melewati batas cache line yang berbeda, menghasilkan hingga **1 cache miss per elemen**:

$$
\text{Cache Misses}_{\text{col}} = \Theta(n^2)
$$

Selisih faktor $16\times$ (atau $8\times$ pada `double`) itulah sumber utama perbedaan constant factor. Demikian pula pada **Blocked Matrix Transpose** dengan tile berukuran $b \times b$ ($b^2 \cdot 4 \le \text{L1 Cache}$), kedua blok sumber dan tujuan tetap hangat di L1 sehingga mengeliminasi conflict/capacity miss.

---

## 2. Visualisasi AoS vs SoA pada Cache Line 64 Byte

```mermaid
flowchart LR
    subgraph AoS["Array of Structs (AoS) — Data Panas & Dingin Tercampur"]
        A1["Line 0: X0, Y0, Z0, Mass0, Act0 | X1, Y1..."]
    end
    subgraph SoA["Struct of Arrays (SoA) — Kolom Panas Padat"]
        S1["Line 0 (X[]): X0, X1, X2, X3, X4, X5, X6, X7"]
        S2["Line 0 (Active[]): Act0..Act15"]
    end
```

Jika loop hanya membaca `Active` dan `X`, SoA memadatkan 8 `double` penuh per cache line tanpa menarik `Y`, `Z`, dan `Mass`.

---

## 3. Implementasi & verifikasi

Project mandiri tersedia di [kode/CacheLocalityLab.slnx](kode/CacheLocalityLab.slnx):
- [MatrixLayouts.cs](kode/src/CacheLocalityLab/MatrixLayouts.cs): `SumRowMajor`, `SumColumnMajor`, `BlockedTranspose`, `ParticleAoS` vs `ParticleSoA`, serta `SumPrefixWithPooledBuffer` memakai `ArrayPool<int>.Shared`.
- [CacheLocalityTests.cs](kode/tests/CacheLocalityLab.Tests/CacheLocalityTests.cs): memverifikasi kesamaan hasil matematis pada ukuran non-kelipatan blok (`n = 97`) dan keamanan `ArrayPool`.

> [!IMPORTANT]
> **Di dunia nyata:** Ketika meminjam array dari `ArrayPool<T>.Shared.Rent(minLength)`, panjang array yang dikembalikan bisa **lebih besar** dari `minLength` (dibulatkan ke bucket pangkat dua). Selalu iterasi hingga `minLength` (bukan `rented.Length`) dan kembalikan di blok `finally`.

> [!WARNING]
> **Jebakan:** Tidak memanggil `ArrayPool<T>.Shared.Return(rented, clearArray: true)` ketika buffer berisi tipe reference (`string`, objek kelas) atau data sensitif—sisa data tetap hidup di pool sehingga membocorkan memori atau data antar request.

---

## Latihan

[Pembahasan dan solusi bekerja](solusi/README.md).

1. **Teori:** Berapa rasio pemanfaatan cache line (persentase byte yang benar-benar dibaca) pada `SumActiveX_AoS` jika hanya `Active` (4 byte) dan `X` (8 byte) yang dipakai dari struct `ParticleAoS` berukuran 40 byte?
2. **Implementasi:** Modifikasi `BlockedTranspose` menjadi versi rekursif **cache-oblivious** (membelah matriks menjadi 4 kuadran hingga ukuran $\le 16$) dan uji kebenarannya untuk `n = 97`.
3. **Verifikasi:** Jalankan `dotnet test -c Release` di folder `kode/`.

---

## Ringkasan

- Row-major traversal menekan cache miss sebesar faktor ukuran cache line ($\Theta(n^2 / B)$ vs $\Theta(n^2)$).
- Struct of Arrays (SoA) memisahkan field panas dari field dingin untuk memaksimalkan bandwidth memori dan mempermudah vektorisasi SIMD (Modul M42).
- `ArrayPool<T>.Shared` menghilangkan alokasi heap sementara pada buffer kerja berukuran sedang/besar.

---

← [05 · Hash table: chaining, open addressing & universal hashing](../05-hash-table-dan-universal-hashing/README.md) · [Bagian I](../README.md) · [Silabus](../../../SILABUS.md) · [07 · Insertion sort, merge sort & hibrida Timsort](../../bagian-2-sorting-dan-order-statistics/07-insertion-merge-dan-timsort/README.md) →
