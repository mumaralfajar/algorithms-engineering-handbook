# Modul 32 · Aho-Corasick automaton, Suffix Array & LCP

> **Track:** C# (C# 14 / .NET 10) · **Bagian VI:** String, geometri & struktur probabilistik · **Estimasi:** ±4 jam · **Status:** Selesai · **Prasyarat:** M31 (KMP/prefix function dan pencocokan string).

Ketika kita harus memindai ribuan kata kunci sekaligus pada satu aliran teks, menjalankan KMP berulang kali tidak lagi efisien. Aho-Corasick menyatukan seluruh pola ke dalam sebuah Trie ber-failure-link sehingga pemindaian hanya memakan satu pass $O(N)$. Sebaliknya, ketika teks bersifat statis dan query datang berulang kali, Suffix Array + LCP (Algoritma Kasai) mengindeks seluruh sufiks dalam $O(N \log N)$.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Membangun Aho-Corasick Automaton dengan BFS failure link dan dictionary output link untuk mendeteksi pola yang saling tumpang tindih.
2. Mengimplementasikan konstruksi Suffix Array $O(N \log N)$ dengan teknik Prefix Doubling + Counting Sort.
3. Menghitung Longest Common Prefix (LCP) Array dalam $\Theta(N)$ menggunakan Algoritma Kasai.

---

## Aho-Corasick vs Suffix Array

| Struktur | Arah Indeks | Kompleksitas Bangun | Kompleksitas Query |
|---|---|---|---|
| Aho-Corasick | Mengindeks himpunan pola (kamus) | $O(\sum |P_i|)$ | $O(N + K)$ ($K$ = jumlah kecocokan) |
| Suffix Array + LCP | Mengindeks seluruh sufiks teks | $O(N \log N)$ | $O(|P| \log N)$ dengan binary search |

```mermaid
flowchart TD
    Q{"Apakah himpunan pola tetap dan teks datang terus-menerus?"}
    Q -- "Ya" --> AC["Aho-Corasick Automaton satu pass O(N + K)"]
    Q -- "Tidak" --> SA{"Apakah teks tetap dan query substring datang berulang?"}
    SA -- "Ya" --> SFX["Suffix Array O(N log N) + Kasai LCP O(N)"]
    SA -- "Tidak" --> KMP["KMP atau Z-Algorithm per pasangan"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Mesin antivirus (pemindaian signature), sistem DLP/IDS jaringan (Snort/Suricata), dan indeks substring full-text pada mesin pencari bioinformatika (BWA/FM-Index) bertumpu pada Aho-Corasick dan Suffix Array.

> [!WARNING]
> **Jebakan:** Pada Aho-Corasick, menelusuri seluruh rantai `Fail` pada setiap karakter teks bisa menurunkan performa menjadi $O(N \cdot \text{panjang pola})$. Gunakan `OutputLink` (shortcut langsung ke node failure terdekat yang merupakan akhir pola) agar hanya node yang benar-benar menghasilkan kecocokan yang dikunjungi.

---

## Implementasi & kompleksitas

Implementasi tersedia di [AdvancedStringAlgorithms.cs](kode/src/AdvancedStringLab/AdvancedStringAlgorithms.cs) dan diuji pada [AdvancedStringTests.cs](kode/tests/AdvancedStringLab.Tests/AdvancedStringTests.cs).

```powershell
Set-Location kode
dotnet test -c Release
```

---

## Bukti dan analisis

Aho–Corasick membangun trie berukuran total L, lalu failure link mengikuti suffix terpanjang yang masih prefix pola. Dengan transisi efisien, konstruksi dan pemindaian berbiaya O(L+n+z), z match. Kasai linear karena LCP turun paling banyak satu saat indeks teks maju.

Rujukan teknis: [Aho–Corasick](https://cp-algorithms.com/string/aho_corasick.html) dan [suffix array/LCP](https://cp-algorithms.com/string/suffix-array.html).

## Latihan

1. Untuk pola `he,she,his,hers` dan teks `ushers`, sebutkan match.
2. Bandingkan Aho–Corasick sekali jalan dengan P pencarian KMP pada teks panjang n.

[Solusi lengkap dan pembahasan langkah demi langkah](solusi/README.md).

---

## Ringkasan

- Aho-Corasick memperluas KMP dari satu pola menjadi kamus pola dengan BFS failure link.
- Algoritma Kasai memanfaatkan fakta bahwa nilai `lcp` menurun paling banyak 1 saat berpindah dari sufiks `i` ke sufiks `i + 1`, sehingga total langkahnya $\Theta(N)$.

---

← [31 · String matching: Rabin-Karp, KMP & Z-Algorithm](../31-string-matching-kmp-z-rabin-karp/README.md) · [Bagian VI](../README.md) · [Silabus](../../../SILABUS.md) · [33 · Computational geometry: orientation, Convex Hull & Closest Pair](../33-computational-geometry/README.md) →
