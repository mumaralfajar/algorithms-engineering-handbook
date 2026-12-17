# Track Java (Java 25 / Maven)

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
