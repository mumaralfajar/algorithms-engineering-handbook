# Modul 31 · String matching: Rabin-Karp, KMP & Z-Algorithm

> **Track:** C# (C# 14 / .NET 10) · **Bagian VI:** String, geometri & struktur probabilistik · **Estimasi:** ±4 jam · **Status:** Selesai · **Prasyarat:** Dasar string dan array (M01–M02), serta analisis kompleksitas.

Pencarian substring naif membutuhkan $\Theta(nm)$ pada kasus terburuk (misalnya mencari `"aa...ab"` di dalam `"aa...aa"`). Knuth-Morris-Pratt (KMP) dan Z-Algorithm menurunkannya menjadi $\Theta(n + m)$ tanpa pernah memundurkan pointer teks, sementara Rabin-Karp memakai rolling hash untuk pencocokan rata-rata $O(n + m)$ yang mudah diperluas ke pencocokan multi-pola atau 2D.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Membuktikan kompleksitas amortisasi $\Theta(n + m)$ pada fungsi prefiks $\pi[i]$ KMP (nilai `j` naik maksimal $n$ kali dan turun tidak pernah di bawah $0$).
2. Mengimplementasikan Z-Algorithm dengan jendela $[L, R]$ menggunakan array `int[]` dan sentinel `-1` agar aman untuk seluruh karakter UTF-16.
3. Menerapkan Rabin-Karp rolling hash 64-bit dengan verifikasi kesamaan eksak untuk menjamin nol false positive.

---

## Perbandingan tiga algoritma pencocokan string

| Algoritma | Pra-komputasi | Pencarian | Kasus Terburuk | Kelebihan Utama |
|---|---|---|---|---|
| KMP | $\Theta(m)$ | $\Theta(n)$ | $\Theta(n + m)$ | Streaming teks tanpa menyimpan seluruh teks di memori |
| Z-Algorithm | — | $\Theta(n + m)$ | $\Theta(n + m)$ | Implementasi ringkas untuk pattern & prefix matching |
| Rabin-Karp | $\Theta(m)$ | $O(n + m)$ rata-rata | $\Theta(nm)$ | Mudah diperluas ke multi-pola & deduplikasi rolling hash (CDC) |

```mermaid
flowchart TD
    S{"Apakah pencocokan dilakukan pada stream satu arah tanpa buffer penuh?"}
    S -- "Ya" --> KMP["Gunakan KMP Prefix Function pi[i]"]
    S -- "Tidak" --> RH{"Apakah butuh deteksi kesamaan blok atau banyak pola sekaligus?"}
    RH -- "Ya" --> RK["Gunakan Rabin-Karp Rolling Hash + Verifikasi Eksak"]
    RH -- "Tidak" --> ZA["Gunakan Z-Algorithm atau KMP"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Sistem backup dan sinkronisasi file (rsync, Restic) memakai variasi Rabin-Karp rolling hash (Content-Defined Chunking) untuk mendeteksi blok data identik meski ada penyisipan byte di tengah file.

> [!WARNING]
> **Jebakan:** Menggunakan karakter `'#'` atau `'$'` sebagai pemisah antara `pattern` dan `text` pada Z-Algorithm akan gagal bila teks masukan memang mengandung karakter tersebut. Gunakan array `int[]` dengan sentinel `-1` agar 100% bebas bentrokan dengan kode `char` UTF-16 mana pun.

---

## Implementasi & kompleksitas

Implementasi tersedia di [StringMatcher.cs](kode/src/StringMatchingLab/StringMatcher.cs) dan diuji pada [StringMatcherTests.cs](kode/tests/StringMatchingLab.Tests/StringMatcherTests.cs).

```powershell
Set-Location kode
dotnet test -c Release
```

---

## Bukti dan analisis

Prefix-function KMP menyimpan prefix proper terpanjang yang juga suffix. Saat mismatch, fallback ke `π[j−1]` mempertahankan kandidat yang konsisten tanpa memundurkan indeks teks, sehingga waktu Θ(n+m). Hash Rabin–Karp hanya filter; collision harus diverifikasi dengan perbandingan substring exact.

Rujukan teknis: [Prefix function dan KMP](https://cp-algorithms.com/string/prefix-function.html) serta [Rabin–Karp](https://cp-algorithms.com/string/rabin-karp.html).

## Latihan

1. Temukan semua `aba` pada `ababa`; jelaskan fallback setelah match pertama.
2. Mengapa hash cocok belum membuktikan substring sama?

[Solusi lengkap dan pembahasan langkah demi langkah](solusi/README.md).

---

## Ringkasan

- KMP memundurkan indeks pola ke `pi[j - 1]` saat terjadi mismatch, menjaga kompleksitas linier $\Theta(n + m)$.
- Rabin-Karp wajib memverifikasi substring secara eksak saat hash cocok untuk menyingkirkan collision modulo.

---

← [30 · Maximum flow & min-cut: Ford-Fulkerson, Edmonds-Karp & Dinic](../../bagian-5-graf-dan-network-flow/30-maximum-flow-dan-min-cut/README.md) · [Bagian VI](../README.md) · [Silabus](../../../SILABUS.md) · [32 · Aho-Corasick automaton, Suffix Array & LCP](../32-aho-corasick-dan-suffix-array/README.md) →
