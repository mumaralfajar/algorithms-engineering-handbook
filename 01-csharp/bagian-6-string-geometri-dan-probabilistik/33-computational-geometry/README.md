# Modul 33 · Computational geometry: orientation, Convex Hull & Closest Pair

> **Track:** C# (C# 14 / .NET 10) · **Bagian VI:** String, geometri & struktur probabilistik · **Estimasi:** ±4 jam · **Status:** Selesai · **Prasyarat:** M07 (sorting), integer aritmetika dan notasi kompleksitas.

Dalam geometri komputasional, aritmetika floating-point sering rusak pada kasus collinear atau sudut sangat kecil akibat galat pembulatan. Dengan mempertahankan seluruh koordinat sebagai bilangan bulat `long` dan menghitung cross product memakai `Int128`, uji orientasi, perpotongan segmen, Convex Hull, dan Closest Pair menjadi 100% eksak.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Menggunakan cross product bertipe `Int128` untuk menentukan orientasi CCW, CW, dan collinear secara eksak tanpa `Math.atan2`.
2. Mengimplementasikan Andrew's Monotone Chain ($O(n \log n)$) untuk membangun Convex Hull berurutan CCW ketat.
3. Mengimplementasikan Divide-and-Conquer Closest Pair of Points ($O(n \log n)$) dengan strip check terurut pada sumbu-$Y$.

---

## Tiga primitif geometri eksak

| Algoritma | Ide Inti | Kompleksitas | Ketepatan Numerik |
|---|---|---|---|
| Orientation & Segment Intersection | Cross product $(b - a) \times (c - a)$ + bounding box | $O(1)$ | Eksak dengan `Int128` |
| Andrew's Monotone Chain | Urutkan $(x, y)$, bangun lower & upper hull | $O(n \log n)$ | Tanpa fungsi trigonometri |
| Closest Pair of Points | Bagi ruang menurut $X$, cek strip selebar $2\delta$ terurut $Y$ | $O(n \log n)$ | Bandingkan kuadrat jarak `Int128` |

```mermaid
flowchart TD
    G{"Apakah masalah hanya membutuhkan orientasi atau Convex Hull?"}
    G -- "Ya" --> CH["Cross Product Int128 + Andrew Monotone Chain O(n log n)"]
    G -- "Tidak" --> CP{"Apakah mencari pasangan titik terdekat di bidang 2D?"}
    CP -- "Ya" --> DC["Divide-and-Conquer Closest Pair O(n log n)"]
    CP -- "Tidak" --> SEG["Gunakan Sweep Line atau Segment Intersection"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Mesin GIS (PostGIS, Shapely), deteksi tabrakan pada game engine dan CAD, serta perencanaan jalur robotika memakai orientasi eksak untuk menghindari degenerasi topologi akibat galat IEEE 754.

> [!WARNING]
> **Jebakan:** Jika koordinat bertipe `int`/`long` hingga $10^9$, hasil perkalian silang $(b_x - a_x)(c_y - a_y)$ mencapai $4 \times 10^{18}$ dan selisih dua suku tersebut bisa melampaui `long.MaxValue` ($9.22 \times 10^{18}$). Selalu lakukan promosi ke `Int128` sebelum mengalikan.

---

## Implementasi & kompleksitas

Implementasi tersedia di [GeometryAlgorithms.cs](kode/src/GeometryLab/GeometryAlgorithms.cs) dan diuji pada [GeometryTests.cs](kode/tests/GeometryLab.Tests/GeometryTests.cs).

```powershell
Set-Location kode
dotnet test -c Release
```

---

## Bukti dan analisis

Tanda cross product `(b−a)×(c−a)` menentukan belok kiri/kanan/kolinear tanpa pembagian atau akar. Monotone chain mengurutkan O(n log n), lalu tiap titik masuk dan keluar stack paling sekali, sehingga scan O(n). Tipe integer lebar mengurangi risiko overflow, tetapi batas koordinat tetap harus dibuktikan.

Rujukan teknis: [Convex hull dengan Andrew’s monotone chain](https://cp-algorithms.com/geometry/convex-hull.html).

## Latihan

1. Tentukan orientasi `(0,0),(2,0),(1,3)` dan `(0,0),(2,0),(3,0)`.
2. Mengapa aturan untuk titik kolinear harus konsisten pada hull?

[Solusi lengkap dan pembahasan langkah demi langkah](solusi/README.md).

---

## Ringkasan

- Andrew's Monotone Chain lebih stabil daripada Graham Scan klasik karena hanya membandingkan koordinat $(x, y)$ dan cross product tanpa menghitung sudut polar.
- Pada strip Closest Pair, setiap titik hanya perlu dibandingkan dengan maksimal 7 titik berikutnya karena sifat kepadatan kotak $\delta \times 2\delta$.

---

← [32 · Aho-Corasick automaton, Suffix Array & LCP](../32-aho-corasick-dan-suffix-array/README.md) · [Bagian VI](../README.md) · [Silabus](../../../SILABUS.md) · [34 · Struktur data probabilistik: Bloom Filter, Count-Min Sketch & HyperLogLog](../34-probabilistic-data-structures/README.md) →
