# Track Java (Java 25 / Maven)

## Benchmark terukur untuk seluruh 42 lab

Dari root repository, jalankan perintah non-interaktif berikut; pilih direktori output yang tersedia untuk artefak CI:

```bash
node 02-java/scripts/run-benchmarks.mjs --output-dir artifacts/java
```

Runner menjalankan `./mvnw -q -B test` pada tiap project sebagai pemeriksaan correctness/setup, lalu mengukur workload algoritma spesifik modul pada tiga ukuran input meningkat yang digandakan (beberapa modul memakai ukuran awal lebih kecil untuk algoritma eksponensial/kubik). Input dibuat deterministik; tiap sampel mengulang pemanggilan operasi yang sama dengan input/struktur baru bila operasi memutasi. Harness mengkalibrasi ulang batch per ukuran dan menargetkan sekitar 50 ms per sampel, dengan lima warmup batch, batch warmup final, dan tujuh sampel secara default. `artifacts/java/benchmark-results.json` mengikuti kontrak `{track: "Java", generatedAt, results}` dengan tepat 42 entri; setiap entri berisi `moduleId`, `operation`, dan `measurements` dengan `n`, `samplesMs` (waktu per panggilan), `meanMs`, dan `doublingRatio` (null untuk ukuran pertama; setelahnya mean dibandingkan ukuran sebelumnya, null jika mean sebelumnya nol). Path output relatif dihitung dari root repository; seluruh hasil ditulis di bawah direktori yang diberikan. Ukuran termasuk pembuatan input dan struktur data. Warmup dan sampel dapat diatur dengan `--warmups N` dan `--samples N` (minimal lima sampel). Rasio waktu bersifat diagnostik saja—tidak ada ambang timing yang menggagalkan job. (Java 25 / Maven)

> **Runtime:** Object header, compressed OOPs, Collections Framework, JMH & ForkJoinPool · **Capstone:** [Mini Network & Routing Engine](capstone-routing-engine/README.md)

Track ini menggabungkan pembuktian formal gaya CLRS dengan realitas eksekusi di atas JVM Java 25: memahami biaya pointer chasing pada object graph, perbandingan implementasi dari nol melawan `ArrayList`, `ArrayDeque`, `HashMap`, dan `TreeMap`, hingga analisis benchmark yang bersih dari bias JIT menggunakan JMH.

---

## Struktur materi (42 modul · 7 bagian)

- [Bagian I · Memori & struktur data linear](bagian-1-memori-dan-struktur-linear/README.md) (`M01`–`M06`)
- [Bagian II · Sorting & order statistics](bagian-2-sorting-dan-order-statistics/README.md) (`M07`–`M12`)
- [Bagian III · Pohon seimbang & indexing](bagian-3-pohon-dan-indexing/README.md) (`M13`–`M18`)
- [Bagian IV · Paradigma perancangan algoritma](bagian-4-paradigma-algoritma/README.md) (`M19`–`M24`)
- [Bagian V · Algoritma graf & network flow](bagian-5-graf-dan-network-flow/README.md) (`M25`–`M30`)
- [Bagian VI · String, geometri & struktur probabilistik](bagian-6-string-geometri-dan-probabilistik/README.md) (`M31`–`M36`)
- [Bagian VII · Teori kompleksitas & optimasi runtime](bagian-7-kompleksitas-dan-topik-khusus/README.md) (`M37`–`M42`)
- [Capstone · Mini Network & Routing Engine](capstone-routing-engine/README.md) (`M1`–`M5`)

---

## Menjalankan satu modul

Setiap modul berisi project Maven (`pom.xml` + `./mvnw`) mandiri dengan JUnit 5 dan suite uji invariant:

```powershell
Set-Location bagian-1-memori-dan-struktur-linear/02-dynamic-array-dan-amortized-resizing/kode
./mvnw -B test
```

← [Silabus](../SILABUS.md) · [README](../README.md)
