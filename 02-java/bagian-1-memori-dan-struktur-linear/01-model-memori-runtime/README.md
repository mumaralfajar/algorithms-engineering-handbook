# Modul 01 · Model memori runtime & representasi data

> **Track:** Java (Java 25 / Maven) · **Bagian I:** Memori & struktur data linear · **Estimasi:** ±3 jam · **Prasyarat:** F07 · Model komputasi RAM & hierarki memori.

Berbeda dari C# yang memiliki value type `struct`, pada JVM Java standar setiap instance kelas atau `record` (termasuk wrapper `Integer` dan `Double`) adalah objek heap yang membawa object header dan hanya diakses lewat pointer referensi. Memahami **Compressed OOPs**, padding 8-byte, dan biaya **autoboxing** adalah kunci menekan constant factor serta GC pressure di Java.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Menghitung kebutuhan memori aktual `int[]` vs `Integer[]` / `List<Integer>` pada JVM 64-bit dengan Compressed OOPs.
2. Menjelaskan biaya pointer chasing dan alignment 8-byte pada array objek (`Point3D[]`) vs flat primitive array (`double[]`).
3. Menghindari autoboxing tak sadar pada hot loop serta memahami `Integer.valueOf` cache `[-128, 127]`.

---

## 1. Analisis matematis tata letak memori JVM 64-bit (Compressed OOPs)

Pada JVM 64-bit dengan heap $< 32$ GB, Compressed OOPs aktif secara default sehingga pointer referensi berukuran **4 byte** (bukan 8 byte) dan object header berukuran **12 byte** (8 byte Mark Word + 4 byte Klass Pointer), dengan seluruh objek di-align ke kelipatan 8 byte:

1. **Primitive array (`int[n]`):** Header array $16$ byte + $4n$ byte data kontigu:

$$
M_{\text{int[]}}(n) \approx 16 + 4n\text{ byte}
$$

2. **Boxed array (`Integer[n]`):** Array menyimpan $n$ referensi ($16 + 4n$ byte), **ditambah** $n$ objek `Integer` terpisah di heap (12B header + 4B `int` = 16 byte per objek):

$$
M_{\text{Integer[]}}(n) \approx (16 + 4n) + 16n = 16 + 20n\text{ byte}
$$

Untuk $n = 10^6$, `Integer[]` memakan **$\approx 5\times$ lebih banyak memori** (20 MB vs 4 MB), dan untuk `Point3D(double x, double y, double z)` (`12B + 24B = 36B` → aligned `40B` + `4B` ref = `44B`), jejaknya hampir $2\times$ flat `double[3n]`.

---

## 2. Visualisasi layout `int[]` vs `Integer[]`

```mermaid
flowchart LR
    subgraph P["int[] (Kontigu)"]
        P1["Header 16B | 10 | 20 | 30 | 40"]
    end
    subgraph B["Integer[] (Pointer Chasing)"]
        B1["Array Refs: r0 | r1 | r2"] --> B2["Heap Obj0: 12B hdr + 4B (10)"]
        B1 --> B3["Heap Obj1: 12B hdr + 4B (20)"]
    end
```

---

## 3. Implementasi & verifikasi

Project Maven mandiri tersedia di [kode/pom.xml](kode/pom.xml):
- [MemoryLayouts.java](kode/src/main/java/com/handbook/dsa/m01/MemoryLayouts.java): model perhitungan ukuran memori Compressed OOPs serta perbandingan `sumZFlat` vs `sumZRecords`.
- [MemoryLayoutsTest.java](kode/src/test/java/com/handbook/dsa/m01/MemoryLayoutsTest.java): memverifikasi selisih 5× memori dan perilaku `Integer.valueOf` cache `[-128, 127]`.

Jalankan dari folder `kode/`:

```powershell
.\mvnw.cmd -B test
```

> [!IMPORTANT]
> **Di dunia nyata:** Pada graf, matriks, atau time-series berjuta elemen di Java (seperti pada Capstone Routing Engine kita), selalu representasikan data dengan primitive arrays (`int[]`, `long[]`, `double[]`) seperti format Compressed Sparse Row (CSR), bukan `List<Integer>` atau `List<Edge>` per simpul.

> [!WARNING]
> **Jebakan:** Menggunakan `List<Integer>` atau `Map<Integer, Long>` di dalam inner loop algoritma $O(n \log n)$—setiap `map.put(i, dist)` di luar rentang `[-128, 127]` diam-diam mengalokasikan objek `Integer` dan `Long` baru di heap sehingga memicu GC pause!

---

## Latihan

1. **Teori:** Berapa total byte (termasuk 8-byte alignment) untuk satu array `long[1000]` vs `Long[1000]` di JVM 64-bit dengan Compressed OOPs?
2. **Implementasi:** Tambahkan fungsi `flattenPoints(Point3D[] points)` ke `MemoryLayouts` dan uji konversi bolak-balik tanpa kehilangan presisi.
3. **Verifikasi:** Jalankan `.\mvnw.cmd -B test` di folder `kode/`.

---

## Ringkasan

**Solusi latihan:** [Lihat pembahasan](solusi/README.md).

- JVM Compressed OOPs memberi 12-byte object header + 4-byte reference + 8-byte alignment.
- Boxing (`Integer`, `Double`) melipatgandakan konsumsi RAM ~5× dan menambah pointer chasing.
- Flat primitive array (`int[]`, `double[]`) adalah fondasi utama struktur data Java berkinerja tinggi.

---

[Bagian I](../README.md) · [Silabus](../../../SILABUS.md) · [02 · Dynamic array & bukti amortized resizing](../02-dynamic-array-dan-amortized-resizing/README.md) →
