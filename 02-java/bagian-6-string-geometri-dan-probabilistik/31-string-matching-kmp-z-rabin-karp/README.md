# Modul 31 · String matching: Rabin-Karp, KMP & Z-Algorithm

> **Track:** Java (Java 25 / Maven) · **Bagian VI:** String, geometri & struktur probabilistik · **Estimasi:** ±4 jam · **Status:** Selesai
> **Prasyarat:** M07 (prefix/failure reasoning dan kompleksitas), array/string, serta aritmetika modular.

Pencarian substring naif memakan waktu $\Theta(nm)$ pada kasus terburuk. Knuth-Morris-Pratt (KMP) dan Z-Algorithm menurunkannya menjadi $\Theta(n + m)$, sedangkan Rabin-Karp menggunakan rolling hash untuk pencocokan rata-rata $O(n + m)$ yang ideal bagi deduplikasi blok maupun pencocokan banyak pola.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Membuktikan kompleksitas $\Theta(n + m)$ fungsi prefiks $\pi[i]$ KMP.
2. Mengimplementasikan Z-Algorithm dengan array `int[]` dan sentinel `-1` agar aman untuk seluruh `char` UTF-16.
3. Menerapkan Rabin-Karp rolling hash 64-bit dengan `regionMatches` sebagai verifikasi eksak anti-collision.

---

## Perbandingan tiga algoritma pencocokan string

| Algoritma | Pra-komputasi | Pencarian | Kasus Terburuk | Kelebihan Utama |
|---|---|---|---|---|
| KMP | $\Theta(m)$ | $\Theta(n)$ | $\Theta(n + m)$ | Streaming teks satu arah |
| Z-Algorithm | — | $\Theta(n + m)$ | $\Theta(n + m)$ | Ringkas untuk prefix matching |
| Rabin-Karp | $\Theta(m)$ | $O(n + m)$ rata-rata | $\Theta(nm)$ | Mendukung multi-pola & rolling hash |

```mermaid
flowchart TD
    S{"Apakah pencocokan dilakukan pada stream satu arah tanpa buffer penuh?"}
    S -- "Ya" --> KMP["Gunakan KMP Prefix Function pi[i]"]
    S -- "Tidak" --> RH{"Apakah butuh deteksi kesamaan blok atau banyak pola sekaligus?"}
    RH -- "Ya" --> RK["Gunakan Rabin-Karp Rolling Hash + Verifikasi Eksak"]
    RH -- "Tidak" --> ZA["Gunakan Z-Algorithm atau KMP"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Sistem deduplikasi backup, deteksi plagiarisme dokumen, dan `String.indexOf` pada kasus pola berulang memakai ide pra-komputasi pergeseran karakter agar tidak mengulang perbandingan yang sudah diketahui.

> [!WARNING]
> **Jebakan:** Menggunakan karakter `'#'` sebagai sentinel di antara `pattern` dan `text` pada Z-Algorithm akan gagal jika input mengandung `'#'`. Menggunakan `int[]` dengan sentinel `-1` menjamin tidak ada tabrakan dengan `char` UTF-16 mana pun.

---

## Implementasi & kompleksitas

Implementasi tersedia di [StringMatcher.java](kode/src/main/java/com/handbook/dsa/stringmatch/StringMatcher.java) dan diuji pada [StringMatcherTest.java](kode/src/test/java/com/handbook/dsa/stringmatch/StringMatcherTest.java).

```powershell
Set-Location kode
.\mvnw.cmd -B test
```

---

## Ringkasan

- KMP memundurkan pointer pola lewat `pi[j - 1]` tanpa pernah memundurkan indeks teks.
- Rabin-Karp selalu melakukan verifikasi `regionMatches` saat hash jendela cocok dengan hash pola.

---

## Bukti dan analisis

**Invariant KMP.** Setelah membaca `text[0..i]`, state `q` adalah panjang prefix terpanjang pattern yang juga suffix teks yang sudah dipindai. Saat mismatch, prefix-function memindahkan `q` ke border terpanjang berikutnya; tidak ada karakter teks yang dipindai ulang. Setiap kenaikan `q` dibayar oleh kenaikan sebelumnya dan setiap fallback menurunkan `q`, sehingga total fallback linear. Pemindaian teks dan preprocessing pattern memberi `O(n+m)`.

## Latihan

Untuk pattern `ababaca` dan text `zzabababaca`, hitung prefix function lalu catat seluruh fallback `q` sampai match ditemukan. Mengapa solusi naive dapat membandingkan ulang karakter yang sama berkali-kali, sementara KMP tetap linear?

**Praktik:** bandingkan KMP dan Rabin–Karp pada string berulang (`a…a`) dan pola hampir match; verifikasi indeks hasil sama. Rabin–Karp harus tetap membandingkan substring ketika hash sama, sebab collision mungkin terjadi.

**Rujukan Java:** kontrak indeks string UTF-16 dijelaskan di [`String`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/String.html); algoritma atas karakter Unicode code point perlu menangani surrogate pair terpisah.

Solusi langkah demi langkah: [solusi modul 31](solusi/README.md).

---

← [30 · Maximum flow & min-cut: Ford-Fulkerson, Edmonds-Karp & Dinic](../../bagian-5-graf-dan-network-flow/30-maximum-flow-dan-min-cut/README.md) · [Bagian VI](../README.md) · [Silabus](../../../SILABUS.md) · [32 · Aho-Corasick automaton, Suffix Array & LCP](../32-aho-corasick-dan-suffix-array/README.md) →
