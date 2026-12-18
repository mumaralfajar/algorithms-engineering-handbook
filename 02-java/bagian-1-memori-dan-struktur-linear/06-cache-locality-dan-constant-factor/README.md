# Modul 06 · Cache locality, memory pooling & constant factor

> **Track:** Java (Java 25 / Maven) · **Bagian I:** Memori & struktur data linear · **Estimasi:** ±3 jam · **Prasyarat:** F07 · Model komputasi RAM & M01 · Model memori runtime.

Di Java, dampak cache miss pada object graph bahkan lebih terasa daripada di C# karena `ParticleRecord[]` tidak menyimpan record secara inline—setiap elemen adalah referensi 4-byte menuju objek terpisah di heap. Memindahkan layout dari **Array of Objects (`ParticleRecord[]`)** ke **Struct of Arrays (`ParticleSoA` berisi `double[]`/`int[]` datar)** dan me-reuse buffer kerja dapat mempercepat iterasi berkali-kali lipat sekaligus menekan GC.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Menghitung selisih cache miss $\Theta(n^2/B)$ vs $\Theta(n^2)$ pada traversal row-major vs column-major.
2. Menghilangkan pointer chasing object graph Java memakai tata letak flat `ParticleSoA`.
3. Menerapkan buffer reuse pada hot loop untuk memangkas tekanan Garbage Collector.

---

## 1. Analisis matematis Cache Miss di JVM

Pada array 1D `int[n * n]`, akses berurutan row-major memanfaatkan seluruh 16 integer per cache line 64 byte ($\Theta(n^2 / 16)$ cache miss), sedangkan column-major berisiko 1 cache miss di setiap elemen ($\Theta(n^2)$).

Lebih jauh lagi, saat memproses `ParticleRecord[]`, CPU mengalami **double indirection**: satu cache miss untuk membaca array referensi, diikuti cache miss kedua untuk membaca objek `ParticleRecord` yang tersebar di Eden/Survivor space heap. Dengan `ParticleSoA`, seluruh `double[] x` dan `int[] active` tersimpan kontigu di L1/L2 cache!

---

## 2. Visualisasi Array of Objects vs Struct of Arrays (SoA)

```mermaid
flowchart LR
    subgraph OBJ["ParticleRecord[] (Double Indirection)"]
        O1["Ref[0]"] --> H0["Heap Obj0: 12B hdr + x,y,z,mass,act"]
        O2["Ref[1]"] --> H1["Heap Obj1: 12B hdr + x,y,z,mass,act"]
    end
    subgraph SOA["ParticleSoA (Flat Arrays)"]
        S1["double[] x: x0 | x1 | x2 | ... (64B line = 8 doubles)"]
        S2["int[] active: a0 | a1 | a2 | ... (64B line = 16 ints)"]
    end
```

---

## 3. Implementasi & verifikasi

Project Maven mandiri tersedia di [kode/pom.xml](kode/pom.xml):
- [MatrixLayouts.java](kode/src/main/java/com/handbook/dsa/m06/MatrixLayouts.java): `sumRowMajor`, `sumColumnMajor`, `blockedTranspose`, `ParticleRecord[]` vs `ParticleSoA`, dan `reuseBufferPrefixSum`.
- [CacheLocalityTest.java](kode/src/test/java/com/handbook/dsa/m06/CacheLocalityTest.java): verifikasi kesamaan matematis seluruh layout pada `n = 97`.

> [!IMPORTANT]
> **Di dunia nyata:** Mesin routing, graf, dan simulasi berkinerja tinggi di JVM (seperti GraphHopper atau Lucene) selalu memakai array primitif datar (`int[]`, `long[]`, `byte[]`) dengan buffer yang di-reuse per thread/request daripada membuat ribuan objek DTO di hot path.

> [!WARNING]
> **Jebakan:** Membagikan buffer scratch tunggal lintas thread tanpa sinkronisasi atau `ThreadLocal`—buffer reusable hanya aman jika dimiliki eksklusif oleh satu thread atau satu instance worker.

---

## Latihan

1. **Teori:** Berapa kali lebih sedikit object header yang dialokasikan oleh `ParticleSoA(100_000)` dibanding `ParticleRecord[100_000]`?
2. **Implementasi:** Implementasikan `blockedMatrixMultiply(double[] a, double[] b, double[] c, int n, int blockSize)` dengan urutan loop `i-k-j` agar seluruh akses kontigu.
3. **Verifikasi:** Jalankan `.\mvnw.cmd -B test` di folder `kode/`.

---

## Ringkasan

**Solusi latihan:** [Lihat pembahasan](solusi/README.md).

- Row-major traversal & tiled blocking memaksimalkan pemanfaatan cache line 64 byte.
- Mengganti `Record[]` menjadi `SoA` (`double[]`, `int[]`) menghilangkan pointer chasing dan overhead object header JVM.
- Reuse workspace array menghindarkan lonjakan alokasi Eden space pada hot loop.

---

← [05 · Hash table: chaining, open addressing & universal hashing](../05-hash-table-dan-universal-hashing/README.md) · [Bagian I](../README.md) · [Silabus](../../../SILABUS.md) · [07 · Insertion sort, merge sort & hibrida Timsort](../../bagian-2-sorting-dan-order-statistics/07-insertion-merge-dan-timsort/README.md) →
