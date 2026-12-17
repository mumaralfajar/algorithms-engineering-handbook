# Modul 32 · Aho-Corasick automaton, Suffix Array & LCP

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian VI:** String, geometri & struktur probabilistik · **Estimasi:** ±4 jam · **Status:** Selesai

Aho-Corasick mengompilasi kamus pola menjadi satu state machine Trie ber-failure-link agar pemindaian ribuan kata kunci berjalan dalam satu pass $O(N + K)$. Sementara itu, Suffix Array + LCP di atas `Int32Array` mengindeks seluruh sufiks teks statis dalam $O(N \log N)$ dengan jejak memori jauh lebih kecil dibanding Suffix Tree.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Membangun `AhoCorasickAutomaton` dengan kunci `charCode` (`Map<number, number>`) dan shortcut `outputLink`.
2. Mengimplementasikan Suffix Array $O(N \log N)$ berbasis Prefix Doubling + Counting Sort pada `Int32Array`.
3. Menghitung LCP Array dalam $\Theta(N)$ dengan Algoritma Kasai.

---

## Aho-Corasick vs Suffix Array

| Struktur | Arah Indeks | Kompleksitas Bangun | Kompleksitas Query |
|---|---|---|---|
| Aho-Corasick | Mengindeks kamus pola | $O(\sum |P_i|)$ | $O(N + K)$ |
| Suffix Array + LCP | Mengindeks sufiks teks | $O(N \log N)$ | $O(|P| \log N)$ |

```mermaid
flowchart TD
    Q{"Apakah himpunan pola tetap dan teks datang terus-menerus?"}
    Q -- "Ya" --> AC["Aho-Corasick Automaton satu pass O(N + K)"]
    Q -- "Tidak" --> SA{"Apakah teks tetap dan query substring datang berulang?"}
    SA -- "Ya" --> SFX["Suffix Array O(N log N) + Kasai LCP O(N)"]
    SA -- "Tidak" --> KMP["KMP atau Z-Algorithm per pasangan"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Syntax highlighter di editor berbasis web/TypeScript, moderasi konten kata kunci, serta pengindeksan substring pada Capstone Search Engine M5 mengandalkan Aho-Corasick dan Suffix Array + LCP.

> [!WARNING]
> **Jebakan:** Menggunakan `localeCompare` saat membangun atau menguji Suffix Array akan mengurutkan huruf berdasarkan aturan budaya bahasa (case-insensitive atau mengabaikan tanda baca) alih-alih urutan leksikografis code unit UTF-16 (`a < b`). Selalu gunakan perbandingan code unit mentah untuk Suffix Array.

---

## Implementasi & kompleksitas

Implementasi tersedia di [kode/src/advancedString.ts](kode/src/advancedString.ts) dan diuji pada [kode/tests/advancedString.test.ts](kode/tests/advancedString.test.ts).

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

---

## Ringkasan

- `outputLink` pada Aho-Corasick memastikan setiap kecocokan pola tumpang tindih dilaporkan dalam $O(1)$ per kecocokan.
- Prefix Doubling + Counting Sort membangun Suffix Array dalam $O(N \log N)$ dan Kasai menghasilkan LCP dalam $\Theta(N)$.

---

← [31 · String matching: Rabin-Karp, KMP & Z-Algorithm](../31-string-matching-kmp-z-rabin-karp/README.md) · [Bagian VI](../README.md) · [Silabus](../../../SILABUS.md) · [33 · Computational geometry: orientation, Convex Hull & Closest Pair](../33-computational-geometry/README.md) →
