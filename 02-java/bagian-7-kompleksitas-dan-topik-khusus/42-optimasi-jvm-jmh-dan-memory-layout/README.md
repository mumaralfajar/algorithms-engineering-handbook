# Modul 42 · Optimasi JVM: JMH microbenchmark, Escape Analysis & Vector API

> **Track:** Java (Java 25 / Maven) · **Bagian VII:** Teori kompleksitas & optimasi runtime · **Estimasi:** ±4 jam
> **Prasyarat:** M01/M06 (memory layout/cache locality), M07 (sorting), Java profiling dan statistik dasar.

Dua algoritma dengan kompleksitas asimtotik $\Theta(n)$ yang sama dapat berbeda kecepatan $5\times$ hingga $20\times$ di JVM akibat **object header**, **boxing**, **GC pressure**, **cache miss**, dan optimasi JIT compiler (C2). Modul ini membedah arsitektur benchmark mikro yang valid di JVM (**JMH**), **Escape Analysis / Scalar Replacement**, serta tata letak memori ramah CPU cache (**Structure-of-Arrays** dan **Vector API**).

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Menjelaskan mengapa benchmark mikro manual tanpa warm-up dan `Blackhole` menghasilkan angka palsu akibat **Dead-Code Elimination (DCE)**.
2. Memahami cara kerja **Escape Analysis** dan **Scalar Replacement** di JIT C2 serta kapan objek tetap dialokasikan di heap.
3. Memangkas **GC pressure** dengan mengganti `ArrayList<Integer>` / `String.split` menggunakan buffer primitif dan pemrosesan `CharSequence` zero-allocation.
4. Mendesain kernel **Structure-of-Arrays (SoA)** yang siap untuk auto-vectorization JIT dan **Java Vector API** (`jdk.incubator.vector`).

---

## Fondasi teori & praktik JVM

### 1. JMH: Warm-up, Fork, dan Blackhole

Pada eksekusi awal, bytecode dijalankan secara interpretatif sebelum dikompilasi JIT C1 dan akhirnya C2. Jika hasil komputasi tidak dipakai, JIT C2 menghapus seluruh loop melalui **Dead-Code Elimination**. Oleh karena itu, JMH mewajibkan:

- **Warm-up iterations** agar JIT mencapai kondisi steady-state.
- **`Blackhole.consume(...)`** untuk mengonsumsi hasil komputasi tanpa branch prediction bias.
- **`@Fork`** terpisah agar profile type-pollution antar benchmark tidak saling memengaruhi.

```java
@Benchmark
public void sumSoa(Blackhole bh) {
    bh.consume(JvmPerfKernels.sumSquaredDistancesSoA(soa, 10.0, -5.0));
}
```

### 2. Escape Analysis, Scalar Replacement & Memory Layout

- **Scalar Replacement:** Jika JIT C2 membuktikan suatu objek baru tidak pernah keluar (escape) dari cakupan method/thread, alokasi heap dihilangkan total dan field-nya diletakkan langsung di register CPU.
- **AoO vs SoA:** Pada `PointObj[]` (Array-of-Objects), setiap elemen adalah referensi ke objek terpisah di heap dengan overhead object header 12–16 byte dan pointer chasing. Sebaliknya, `PointsSoA` menyimpan `double[] xs` dan `double[] ys` secara kontigu sehingga memaksimalkan **spatial locality** dan **SIMD vectorization** (baik otomatis oleh C2 maupun eksplisit via `DoubleVector` di `jdk.incubator.vector`).

```mermaid
flowchart TD
    Q1{"Apakah objek escape dari method/thread?"} -->|Tidak| R1["C2 Scalar Replacement: bebas alokasi heap"]
    Q1 -->|Ya| Q2{"Apakah berada di hot loop?"}
    Q2 -->|Ya| R2["Gunakan Structure-of-Arrays atau buffer primitif"]
    Q2 -->|Tidak| R3["Alokasi TLAB standar sudah memadai"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Framework berkinerja tinggi di JVM seperti Netty, Agrona, Lucene, dan Aeron menghindari `Integer` boxing dan `ArrayList<T>` pada hot path dengan memanfaatkan array primitif kontigu dan off-heap buffer.

> [!WARNING]
> **Jebakan:** Menggunakan `System.nanoTime()` di dalam `main()` tanpa warm-up JIT dan tanpa `volatile` sink / JMH `Blackhole` sering melaporkan waktu $0\text{ ns}$ karena JIT C2 membuang seluruh loop komputasi.

---

## Implementasi & pengujian (Java 25)

Project mandiri modul ini berada di [kode/pom.xml](kode/pom.xml):

- [JvmPerfKernels.java](kode/src/main/java/com/handbook/dsa/jvmperf/JvmPerfKernels.java): `sumSquaredDistancesAoO` vs `sumSquaredDistancesSoA`, `parseAndSumCsvZeroAlloc`, `IntArrayBuffer`, dan `blackholeSink`.
- [JvmPerfKernelsTest.java](kode/src/test/java/com/handbook/dsa/jvmperf/JvmPerfKernelsTest.java): uji ekuivalensi hasil SoA vs AoO, parser CSV zero-alloc vs `String.split`, dan `IntArrayBuffer` vs `ArrayList<Integer>`.

```powershell
Set-Location kode
.\mvnw.cmd -B test
```

---

## Bukti dan analisis

**Mengapa doubling benchmark memberi bukti empiris, bukan kompleksitas formal.** Jika kernel linear dan input digandakan, waktu ideal mendekati 2×; kernel kuadratik mendekati 4×. Namun ukuran cache, JIT compilation, GC, frekuensi CPU dan noise mengubah rasio. Karena itu lakukan warmup, beberapa iterasi, fork terisolasi, konsumsi hasil (hindari dead-code elimination), laporkan sampel, dan jangan jadikan ambang waktu sebagai tes correctness. Perubahan slope adalah petunjuk untuk diselidiki, bukan pembuktian Big-O.

## Latihan

Dataset `n=2^k` menunjukkan median waktu (ns) `100, 205, 420, 840`. Hitung rasio doubling berurutan dan simpulkan kandidat kompleksitasnya tanpa menyatakan kepastian. Sebutkan dua ancaman validitas serta rancangan eksperimen untuk menguranginya.

**Praktik:** benchmark AoS dan SoA dengan data sama, checksum hasil, minimal tiga skala yang digandakan dan beberapa sampel per skala. Simpan JDK, OS, ukuran, warmup, fork, sampel mentah dan checksum bersama hasil; jangan membandingkan hasil dari mesin yang berbeda sebagai hard gate.

**Rujukan runtime:** [JMH project](https://openjdk.org/projects/code-tools/jmh/) menjelaskan harness microbenchmark; [JEP 508](https://openjdk.org/jeps/508) menjelaskan status Vector API pada Java 25 (incubator, bukan API final). Lihat juga [Java 25 Vector API](https://docs.oracle.com/en/java/javase/25/docs/api/jdk.incubator.vector/module-summary.html). Klaim optimisasi JIT harus diverifikasi pada versi JVM aktual.

Solusi dan interpretasi data: [solusi modul 42](solusi/README.md).

## Ringkasan

- Benchmark yang berguna mengisolasi operasi, memanaskan JIT, mengonsumsi output, dan menyimpan sampel.
- Doubling ratios membantu membaca skala empiris, tetapi bukan pembuktian kompleksitas atau ambang correctness.
- Layout dan optimisasi runtime harus diukur pada JVM aktual; Vector API Java 25 masih incubator.

---

← [41 · Algoritma paralel (Work-Span) & struktur data lock-free](../41-parallel-dan-lock-free-algorithms/README.md) · [Bagian VII](../README.md) · [Silabus](../../../SILABUS.md)
