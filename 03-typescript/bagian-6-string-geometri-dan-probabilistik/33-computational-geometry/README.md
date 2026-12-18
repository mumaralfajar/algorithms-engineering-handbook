# Modul 33 · Computational geometry: orientation, Convex Hull & Closest Pair

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian VI:** String, geometri & struktur probabilistik · **Estimasi:** ±4 jam · **Status:** Selesai
> **Prasyarat:** M07 (sorting) dan geometri koordinat dasar.

Di JavaScript/TypeScript, tipe `number` hanya eksak hingga $2^{53} - 1$. Ketika koordinat peta atau kanvas bernilai besar ($10^8$–$10^9$), perkalian cross product $(b_x - a_x)(c_y - a_y)$ melampaui $2^{53}$ dan merusak predikat orientasi. Menggunakan `bigint` membuat uji orientasi, perpotongan segmen, Convex Hull, dan Closest Pair menjadi 100% eksak.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Menggunakan `bigint` cross product untuk menentukan orientasi CCW, CW, dan collinear secara eksak.
2. Mengimplementasikan Andrew's Monotone Chain ($O(n \log n)$) menghasilkan Convex Hull berurutan CCW ketat.
3. Mengimplementasikan Divide-and-Conquer Closest Pair of Points ($O(n \log n)$) tanpa `Math.sqrt`.

---

## Tiga primitif geometri eksak

| Algoritma | Ide Inti | Kompleksitas | Ketepatan Numerik |
|---|---|---|---|
| Orientation & Segment Intersection | Cross product $(b - a) \times (c - a)$ | $O(1)$ | Eksak dengan `bigint` |
| Andrew's Monotone Chain | Urutkan $(x, y)$, bangun lower & upper hull | $O(n \log n)$ | Tanpa fungsi trigonometri |
| Closest Pair of Points | Bagi menurut $X$, cek strip $2\delta$ terurut $Y$ | $O(n \log n)$ | Bandingkan kuadrat jarak `bigint` |

```mermaid
flowchart TD
    G{"Apakah masalah hanya membutuhkan orientasi atau Convex Hull?"}
    G -- "Ya" --> CH["Cross Product BigInt + Andrew Monotone Chain O(n log n)"]
    G -- "Tidak" --> CP{"Apakah mencari pasangan titik terdekat di bidang 2D?"}
    CP -- "Ya" --> DC["Divide-and-Conquer Closest Pair O(n log n)"]
    CP -- "Tidak" --> SEG["Gunakan Sweep Line atau Segment Intersection"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Editor vektor berbasis browser (Figma/Canvas CAD), pustaka peta WebGL (Mapbox/Deck.gl), dan deteksi tabrakan game 2D memakai predikat orientasi eksak untuk mencegah artefak poligon terlipat.

> [!WARNING]
> **Jebakan:** Menggunakan `number` untuk cross product dua koordinat di atas $10^8$ akan membulatkan bit terendah secara diam-diam dan bisa membuat titik collinear tampak berbelok, merusak Convex Hull. Gunakan `bigint` pada predikat geometri integer.

---

## Implementasi & kompleksitas

Implementasi tersedia di [kode/src/geometry.ts](kode/src/geometry.ts) dan diuji pada [kode/tests/geometry.test.ts](kode/tests/geometry.test.ts).

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

---

## Ringkasan

- Andrew's Monotone Chain mengurutkan titik secara leksikografis tanpa perlu menghitung sudut polar.
- Membandingkan kuadrat jarak (`dx*dx + dy*dy`) menghindari akar kuadrat `Math.sqrt` yang mahal dan tidak eksak.

---

## Analisis, bukti, dan latihan

### Bukti dan analisis geometri komputasional

Untuk titik `a,b,c`, tanda orientasi sama dengan tanda determinan $(b_x-a_x)(c_y-a_y)-(b_y-a_y)(c_x-a_x)$. Nilai positif/negatif membedakan belok kiri/kanan; nol berarti kolinear. Andrew monotone chain mengurutkan titik lalu membangun rantai bawah dan atas. Saat tiga titik terakhir tidak membentuk belok kiri ketat, titik tengah tidak dapat menjadi vertex hull pada rantai itu dan dihapus. Tiap titik ditambahkan/dikeluarkan konstan kali setelah sorting: $O(n\log n)$ total.

Presisi menentukan kebenaran tanda. Float64 dapat membulatkan determinan dekat nol; untuk koordinat integer terbatas, aritmetika integer lebar atau `BigInt` menjaga tanda eksak, dengan biaya lebih tinggi. Implementasi modul memakai `BigInt` pada kuadrat jarak.

## Latihan
1. Hitung orientasi untuk `(0,0),(2,0),(1,1)` dan `(0,0),(2,0),(3,0)`.
2. Tentukan hull titik persegi panjang dengan satu titik interior.
3. Mengapa menghapus titik kolinear di tengah sisi dapat tetap menghasilkan hull yang benar? Kapan aplikasi mungkin perlu mempertahankan semua titik boundary?

[Solusi langkah demi langkah](solusi/README.md).

## Referensi runtime dan implementasi

**Runtime version-sensitive:** `Number` adalah binary64; batas representasi integer aman dijelaskan pada [`Number.MAX_SAFE_INTEGER`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER). Gunakan `BigInt` bila domain koordinat menuntut determinan eksak.

---

← [32 · Aho-Corasick automaton, Suffix Array & LCP](../32-aho-corasick-dan-suffix-array/README.md) · [Bagian VI](../README.md) · [Silabus](../../../SILABUS.md) · [34 · Struktur data probabilistik: Bloom Filter, Count-Min Sketch & HyperLogLog](../34-probabilistic-data-structures/README.md) →
