# Modul 34 · Struktur data probabilistik: Bloom Filter, Count-Min Sketch & HyperLogLog

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian VI:** String, geometri & struktur probabilistik · **Estimasi:** ±4 jam · **Status:** Selesai
> **Prasyarat:** M05 (hashing) dan probabilitas dasar.

Struktur data probabilistik di atas `TypedArray` (`Uint32Array`, `Float64Array`, `Uint8Array`) memungkinkan aplikasi Node.js maupun browser menjawab keanggotaan himpunan, frekuensi heavy hitters, dan jumlah elemen unik pada jutaan data hanya dalam hitungan kilobyte RAM.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Mengimplementasikan Bloom Filter di atas `Uint32Array` dengan ukuran bit optimal $m$ dan double hashing 64-bit `bigint`.
2. Membuktikan sifat satu-sisi Count-Min Sketch (tidak pernah underestimate).
3. Mengimplementasikan HyperLogLog di atas `Uint8Array` dengan rata-rata harmonik dan LinearCounting.

---

## Perbandingan tiga struktur probabilistik

| Struktur | Pertanyaan | Jenis Galat | Backing Buffer |
|---|---|---|---|
| Bloom Filter | Apakah $x \in S$? | False positive $\le p$; 0 false negative | `Uint32Array` |
| Count-Min Sketch | Berapa frekuensi $x$? | Hanya overestimate | `Float64Array` datar |
| HyperLogLog | Berapa $|S|$ (kardinalitas)? | Galat standar $\approx 1.04/\sqrt{m}$ | `Uint8Array` |

```mermaid
flowchart TD
    Q{"Pertanyaan apa yang perlu dijawab pada stream data besar?"}
    Q -- "Ya, uji keanggotaan set" --> BF["Bloom Filter (0 false negative)"]
    Q -- "Tidak" --> F{"Apakah butuh estimasi frekuensi atau heavy hitters?"}
    F -- "Ya" --> CMS["Count-Min Sketch (minimum antar-baris)"]
    F -- "Tidak" --> HLL["HyperLogLog (rata-rata harmonik leading zeros)"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Layanan edge/worker (Cloudflare Workers), telemetry aggregator di Node.js, dan Bloom Filter per SSTable pada Capstone Search Engine/Storage Engine menggunakan struktur ini agar memori tetap konstan dan kecil.

> [!WARNING]
> **Jebakan:** Di JavaScript, bitwise shift `1 << bit` bersifat 32-bit bertanda (wrap pada bit 31). Gunakan `(1 << (bitIdx & 31))` di atas `Uint32Array` dan lakukan aritmetika hash 64-bit menggunakan `BigInt.asUintN(64, ...)` agar tidak kehilangan bit atas.

---

## Implementasi & kompleksitas

Implementasi tersedia di [kode/src/probabilistic.ts](kode/src/probabilistic.ts) dan diuji pada [kode/tests/probabilistic.test.ts](kode/tests/probabilistic.test.ts).

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

---

## Ringkasan

- Double hashing (`h1 + i * h2`) menghasilkan $k$ indeks bit independen hanya dari satu pasangan hash 64-bit.
- HyperLogLog mempertahankan estimasi akurat pada data berulang karena hanya menyimpan pangkat leading zero maksimum per register.

---

## Analisis, bukti, dan latihan

### Bukti dan analisis struktur probabilistik

Bloom filter dengan m bit, n elemen, dan k hash independen memiliki probabilitas bit tertentu tetap nol sekitar $(1-1/m)^{kn}\approx e^{-kn/m}$. False-positive terjadi bila seluruh k bit query bernilai satu, sehingga $p\approx(1-e^{-kn/m})^k$. Minimum kontinu terhadap k tercapai dekat $k=(m/n)\ln2$, memberi $p\approx(0.6185)^{m/n}$. False negative tidak terjadi selama bit hanya disetel, bukan dihapus.

Count-Min Sketch memakai d baris hash dan lebar w. Setiap penghitung hanya bertambah, maka estimasi minimum antarbaris tidak meremehkan frekuensi. Dengan `w=ceil(e/ε)` dan `d=ceil(ln(1/δ))`, probabilitas overestimate lebih dari `εN` dibatasi δ. HyperLogLog menggabungkan register maksimum leading-zero; galat relatif tipikal berorde `1.04/√m` untuk m register.

## Latihan
1. Hitung k optimal perkiraan untuk m=1000 bit dan n=100 item.
2. Jelaskan mengapa Bloom filter biasa tidak dapat mendukung delete tanpa tambahan counter.
3. Apa trade-off menggandakan register HyperLogLog?

[Solusi langkah demi langkah](solusi/README.md).

## Referensi runtime dan implementasi

**Runtime version-sensitive:** hash `BigInt` dan operasi `TypedArray` memiliki biaya implementasi yang bergantung versi; gunakan [Node.js v24 `perf_hooks`](https://nodejs.org/docs/latest-v24.x/api/perf_hooks.html) untuk pengukuran lokal yang tercatat, bukan klaim timing universal.

---

← [33 · Computational geometry: orientation, Convex Hull & Closest Pair](../33-computational-geometry/README.md) · [Bagian VI](../README.md) · [Silabus](../../../SILABUS.md) · [35 · Consistent hashing & arsitektur LSM-Tree](../35-consistent-hashing-dan-lsm-tree/README.md) →
