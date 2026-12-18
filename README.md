# Algorithms Engineering Handbook

> Panduan belajar mandiri **Struktur Data, Algoritma, dan Teori Kompleksitas** bergaya akademis-matematis (CLRS) dengan implementasi sejajar di tiga bahasa produksi: **C# 14 (.NET 10)**, **Java 25**, dan **TypeScript 7 (Node.js 24)**.

Handbook ini adalah bagian ketiga dari trilogi rekayasa perangkat lunak bersama **frontend-engineering-handbook** dan **backend-engineering-handbook**. Fokusnya bukan sekadar menghafal solusi soal coding interview, melainkan memahami pembuktian formal kebenaran algoritma, analisis asimtotik dan amortized, dampak hierarki memori terhadap constant factor, hingga membangun tiga engine fundamental dari nol.

---

## Mengapa tiga bahasa sejajar?

Struktur data dan algoritma bersifat universal secara matematis, namun perilaku runtime-nya berbeda jauh ketika menyentuh memori:

| Track | Runtime & Tooling | Karakteristik Teknis yang Dipelajari | Proyek Akhir (Capstone M1–M5) |
|---|---|---|---|
| [01 · C#](01-csharp/README.md) | C# 14 / .NET 10 / xUnit | Value type `struct`, `Span<T>`, zero-allocation, SIMD | [Mini Embedded Storage Engine](01-csharp/capstone-storage-engine/README.md) (B+Tree, LSM-Tree, Bloom Filter, LRU, WAL) |
| [02 · Java](02-java/README.md) | Java 25 / Maven / JUnit 5 | Object header, boxing, Collections Framework, JMH | [Mini Network & Routing Engine](02-java/capstone-routing-engine/README.md) (Dijkstra, A*, MST, Max-Flow, TSP Approx) |
| [03 · TypeScript](03-typescript/README.md) | TypeScript 7 / Node.js 24 / Vitest | V8 hidden class, `TypedArray`, implementasi custom DS | [Mini Full-Text Search Engine](03-typescript/capstone-search-engine/README.md) (Trie, Aho-Corasick, Suffix Array, BM25, Fuzzy DP) |

Setiap modul kode memiliki **1 project mandiri penuh** (`.slnx`, `pom.xml`, atau `package.json`). Seluruh 126 lab juga tercakup dalam runner benchmark per track yang mencatat ukuran input, durasi, dan doubling ratio; workflow CI menyimpan hasilnya sebagai artifact dan tidak menggagalkan build hanya karena variasi timing antar-runner.

---

## Struktur repositori

```text
algorithms-engineering-handbook/
├── README.md                     # pengantar, peta trilogi, dan status progres
├── RENCANA-KURIKULUM.md          # desain pedagogis, daftar modul, dan strategi uji
├── SILABUS.md                    # indeks dan progres otomatis seluruh modul
├── PANDUAN-PENULISAN.md          # aturan gaya, istilah, dan notasi LaTeX math
├── SETUP.md                      # panduan instalasi toolchain Windows, Linux & macOS
├── .github/scripts/              # pemeriksa integritas Markdown dan kelengkapan kurikulum
├── _template/                    # template baku penulisan modul & pembuktian
├── scripts/                      # data silabus, generator kerangka, dan aturan status kelengkapan
├── 00-fondasi/                   # 8 modul fondasi matematika & kompleksitas (F01–F08)
├── 01-csharp/                    # Track C# 14: Bagian I–VII (M01–M42) + Capstone
├── 02-java/                      # Track Java 25: Bagian I–VII (M01–M42) + Capstone
├── 03-typescript/                # Track TypeScript 7: Bagian I–VII (M01–M42) + Capstone
├── 04-perbandingan/              # 8 modul perbandingan memori, koleksi & benchmark (P01–P08)
└── 05-lampiran/                  # glosarium formal, tabel kompleksitas, bank soal, referensi
```

---

## Cara memulai

1. Siapkan toolchain minimal untuk bahasa pilihan Anda (atau ketiganya) mengikuti [SETUP.md](SETUP.md).
2. Mulai dari [00 · Fondasi bersama](00-fondasi/README.md) (`F01`–`F08`) untuk menguasai induksi matematis, loop invariant, notasi asimtotik, Master Theorem, amortized analysis, dan model memori RAM.
3. Pilih track utama Anda di [01 · C#](01-csharp/README.md), [02 · Java](02-java/README.md), atau [03 · TypeScript](03-typescript/README.md), lalu bangun Capstone Engine secara bertahap dari Milestone 1 hingga Milestone 5.
4. Setelah menyelesaikan minimal Bagian I–III pada dua track, buka [04 · Perbandingan](04-perbandingan/README.md) untuk membedah perbedaan constant factor dan memory layout lintas runtime.

Lihat daftar lengkap seluruh materi di [SILABUS.md](SILABUS.md).

---

## Riwayat fase pengembangan awal

Fase di bawah menandai tahapan penulisan awal, bukan penilaian mutu atau kelengkapan pedagogis. Status kelengkapan struktural terkini dihitung dari isi modul oleh `scripts/generate-kerangka.mjs` dan ditampilkan di [SILABUS.md](SILABUS.md); modul yang belum memenuhi kriteria panduan tidak akan dilabeli selesai.

| Fase | Ruang Lingkup | Target Unit | Status |
|---|---|---|---|
| 0 | Struktur repo, kurikulum, panduan LaTeX, glosarium awal, CI | Fondasi repo & kerangka | Selesai |
| 1 | `00-fondasi` (`F01`–`F08`) | 8 modul fondasi | Selesai (8/8 modul fondasi) |
| 2 | Bagian I–II × 3 track (`M01`–`M12`) + Capstone M1 | 36 modul + 3 Capstone M1 | Selesai (36/36 modul + 3/3 Capstone M1) |
| 3 | Bagian III × 3 track (`M13`–`M18`) + Capstone M2 | 18 modul + 3 Capstone M2 | Selesai (18/18 modul + 3/3 Capstone M2) |
| 4 | Bagian IV × 3 track (`M19`–`M24`) + Capstone M3 | 18 modul + 3 Capstone M3 | Selesai (18/18 modul + 3/3 Capstone M3) |
| 5 | Bagian V × 3 track (`M25`–`M30`) + Capstone M4 | 18 modul + 3 Capstone M4 | Selesai (18/18 modul + 3/3 Capstone M4) |
| 6 | Bagian VI × 3 track (`M31`–`M36`) | 18 modul | Selesai (18/18 modul) |
| 7 | Bagian VII × 3 track (`M37`–`M42`) + Capstone M5 (final) | 18 modul + 3 Capstone M5 | Selesai (18/18 modul + 3/3 Capstone M5) |
| 8 | `04-perbandingan`, `05-lampiran`, audit konsistensi menyeluruh | 8 modul + lampiran | Selesai (8/8 perbandingan + 7/7 lampiran + audit menyeluruh) |
