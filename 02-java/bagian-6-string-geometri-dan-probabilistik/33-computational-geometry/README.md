# Modul 33 · Computational geometry: orientation, Convex Hull & Closest Pair

> **Track:** Java (Java 25 / Maven) · **Bagian VI:** String, geometri & struktur probabilistik · **Estimasi:** ±4 jam · **Status:** Selesai

Operasi geometri berbasis `double` rentan gagal pada kasus titik segaris (collinear) akibat galat pembulatan IEEE 754. Dengan memakai koordinat integer `long` dan promosi ke `BigInteger` saat menghitung cross product serta kuadrat jarak, seluruh uji orientasi, Convex Hull, dan Closest Pair menjadi eksak.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Menggunakan cross product bertipe `BigInteger` untuk uji orientasi CCW/CW/collinear tanpa risiko overflow 64-bit.
2. Mengimplementasikan Andrew's Monotone Chain ($O(n \log n)$) untuk membangun Convex Hull berurutan CCW ketat.
3. Mengimplementasikan Divide-and-Conquer Closest Pair of Points ($O(n \log n)$) dengan strip check terurut sumbu-$Y$.

---

## Tiga primitif geometri eksak

| Algoritma | Ide Inti | Kompleksitas | Ketepatan Numerik |
|---|---|---|---|
| Orientation & Segment Intersection | Cross product $(b - a) \times (c - a)$ | $O(1)$ | Eksak dengan `BigInteger` |
| Andrew's Monotone Chain | Urutkan $(x, y)$, bangun lower & upper hull | $O(n \log n)$ | Tanpa fungsi trigonometri |
| Closest Pair of Points | Bagi menurut $X$, cek strip $2\delta$ terurut $Y$ | $O(n \log n)$ | Bandingkan kuadrat jarak `BigInteger` |

```mermaid
flowchart TD
    G{"Apakah masalah hanya membutuhkan orientasi atau Convex Hull?"}
    G -- "Ya" --> CH["Cross Product BigInteger + Andrew Monotone Chain O(n log n)"]
    G -- "Tidak" --> CP{"Apakah mencari pasangan titik terdekat di bidang 2D?"}
    CP -- "Ya" --> DC["Divide-and-Conquer Closest Pair O(n log n)"]
    CP -- "Tidak" --> SEG["Gunakan Sweep Line atau Segment Intersection"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Pustaka GIS JVM seperti JTS Topology Suite memakai aritmetika presisi eksak (Extended Precision / `BigInteger`) pada predikat orientasi untuk mencegah korupsi topologi poligon.

> [!WARNING]
> **Jebakan:** Perkalian `(bx - ax) * (cy - ay)` untuk koordinat $2 \times 10^9$ menghasilkan $4 \times 10^{18}$, dan pengurangan dua suku tersebut melampaui `Long.MAX_VALUE` ($9.22 \times 10^{18}$). Selalu gunakan `BigInteger` untuk koordinat besar.

---

## Implementasi & kompleksitas

Implementasi tersedia di [GeometryAlgorithms.java](kode/src/main/java/com/handbook/dsa/geometry/GeometryAlgorithms.java) dan diuji pada [GeometryAlgorithmsTest.java](kode/src/test/java/com/handbook/dsa/geometry/GeometryAlgorithmsTest.java).

```powershell
Set-Location kode
.\mvnw.cmd -B test
```

---

## Ringkasan

- Andrew's Monotone Chain menghindari fungsi trigonometri `Math.atan2` dan bekerja hanya dengan pengurutan leksikografis $(x, y)$.
- Pada strip Closest Pair, setiap titik cukup dibandingkan dengan maksimal 7 kandidat berikutnya yang selisih $y$-nya masih di bawah $\delta$.

---

← [32 · Aho-Corasick automaton, Suffix Array & LCP](../32-aho-corasick-dan-suffix-array/README.md) · [Bagian VI](../README.md) · [Silabus](../../../SILABUS.md) · [34 · Struktur data probabilistik: Bloom Filter, Count-Min Sketch & HyperLogLog](../34-probabilistic-data-structures/README.md) →
