# Modul 31 · String matching: Rabin-Karp, KMP & Z-Algorithm

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian VI:** String, geometri & struktur probabilistik · **Estimasi:** ±4 jam · **Status:** Selesai

Pencarian pola secara naif memakan waktu $\Theta(nm)$ pada kasus terburuk. KMP dan Z-Algorithm menurunkannya menjadi $\Theta(n + m)$ deterministik dengan menghindari pemunduran indeks teks, sedangkan Rabin-Karp memakai rolling hash yang sangat berguna untuk pencocokan multi-pola dan content-defined chunking.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Mengimplementasikan fungsi prefiks $\pi[i]$ KMP di atas `Int32Array` dengan kompleksitas $\Theta(n + m)$.
2. Mengimplementasikan Z-Algorithm pada `Int32Array` dengan sentinel `-1` agar aman dari bentrokan karakter apa pun.
3. Memilih `base` dan `mod` pada Rabin-Karp JavaScript agar perkalian tidak melampaui presisi mantissa 53-bit IEEE 754 (`Number.MAX_SAFE_INTEGER`).

---

## Perbandingan tiga algoritma pencocokan string

| Algoritma | Pra-komputasi | Pencarian | Kasus Terburuk | Catatan V8/TypeScript |
|---|---|---|---|---|
| KMP | $\Theta(m)$ | $\Theta(n)$ | $\Theta(n + m)$ | Streaming teks dengan `charCodeAt` |
| Z-Algorithm | — | $\Theta(n + m)$ | $\Theta(n + m)$ | `Int32Array` + sentinel `-1` |
| Rabin-Karp | $\Theta(m)$ | $O(n + m)$ rata-rata | $\Theta(nm)$ | `base = 257`, `mod = 1e9+7` aman di 53-bit |

```mermaid
flowchart TD
    S{"Apakah pencocokan dilakukan pada stream satu arah tanpa buffer penuh?"}
    S -- "Ya" --> KMP["Gunakan KMP Prefix Function pi[i]"]
    S -- "Tidak" --> RH{"Apakah butuh deteksi kesamaan blok atau banyak pola sekaligus?"}
    RH -- "Ya" --> RK["Gunakan Rabin-Karp Rolling Hash + Verifikasi Eksak"]
    RH -- "Tidak" --> ZA["Gunakan Z-Algorithm atau KMP"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Bundler, tool diff, dan deteksi duplikasi konten di sisi klien/server Node.js menggunakan rolling hash Rabin-Karp dan KMP untuk memindai potongan teks besar secara efisien.

> [!WARNING]
> **Jebakan:** Di JavaScript/TypeScript, tipe `number` hanya eksak sampai $2^{53} - 1 \approx 9 \times 10^{15}$. Jika Anda memilih `base = 911_382_323` dan `mod = 1_000_000_007` lalu menghitung `(hash * base) % mod` dengan `number`, produknya mencapai $9 \times 10^{17} > 2^{53}$ dan langsung kehilangan presisi! Pilih `base` lebih kecil (seperti `257`) atau gunakan `bigint`.

---

## Implementasi & kompleksitas

Implementasi tersedia di [kode/src/stringMatcher.ts](kode/src/stringMatcher.ts) dan diuji pada [kode/tests/stringMatcher.test.ts](kode/tests/stringMatcher.test.ts).

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

---

## Ringkasan

- KMP dan Z-Algorithm menjamin waktu $\Theta(n + m)$ pada semua input.
- Rabin-Karp wajib memverifikasi kecocokan aktual (`text.startsWith(pattern, i)`) saat hash cocok agar bebas false positive.

---

← [30 · Maximum flow & min-cut: Ford-Fulkerson, Edmonds-Karp & Dinic](../../bagian-5-graf-dan-network-flow/30-maximum-flow-dan-min-cut/README.md) · [Bagian VI](../README.md) · [Silabus](../../../SILABUS.md) · [32 · Aho-Corasick automaton, Suffix Array & LCP](../32-aho-corasick-dan-suffix-array/README.md) →
