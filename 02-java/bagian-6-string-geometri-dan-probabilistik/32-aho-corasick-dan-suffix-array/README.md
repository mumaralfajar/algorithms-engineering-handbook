# Modul 32 · Aho-Corasick automaton, Suffix Array & LCP

> **Track:** Java (Java 25 / Maven) · **Bagian VI:** String, geometri & struktur probabilistik · **Estimasi:** ±4 jam · **Status:** Selesai
> **Prasyarat:** M31 (string matching dan prefix function), trie M18, serta sorting.

Aho-Corasick menyatukan ribuan pola kata kunci ke dalam satu state machine berbasis Trie dengan failure links dan output links sehingga seluruh kecocokan ditemukan dalam satu pass $O(N + K)$. Sementara itu, Suffix Array + LCP (Kasai) mengindeks seluruh sufiks teks statis dalam $O(N \log N)$ tanpa memakan memori pointer node sebesar Suffix Tree.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Membangun `AhoCorasickAutomaton` dengan BFS failure link dan shortcut `outputLink`.
2. Mengimplementasikan konstruksi Suffix Array $O(N \log N)$ dengan Prefix Doubling + Counting Sort.
3. Menghitung LCP Array dalam $\Theta(N)$ dengan Algoritma Kasai.

---

## Aho-Corasick vs Suffix Array

| Struktur | Arah Indeks | Kompleksitas Bangun | Kompleksitas Query |
|---|---|---|---|
| Aho-Corasick | Mengindeks himpunan pola | $O(\sum |P_i|)$ | $O(N + K)$ |
| Suffix Array + LCP | Mengindeks seluruh sufiks teks | $O(N \log N)$ | $O(|P| \log N)$ |

```mermaid
flowchart TD
    Q{"Apakah himpunan pola tetap dan teks datang terus-menerus?"}
    Q -- "Ya" --> AC["Aho-Corasick Automaton satu pass O(N + K)"]
    Q -- "Tidak" --> SA{"Apakah teks tetap dan query substring datang berulang?"}
    SA -- "Ya" --> SFX["Suffix Array O(N log N) + Kasai LCP O(N)"]
    SA -- "Tidak" --> KMP["KMP atau Z-Algorithm per pasangan"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Filter konten dan DLP real-time berbasis JVM memakai Aho-Corasick untuk memindai ribuan istilah terlarang dalam satu pass, sedangkan indeks teks genomik dan search engine memakai Suffix Array + LCP untuk menghemat RAM dibanding Suffix Tree.

> [!WARNING]
> **Jebakan:** Tanpa `outputLink`, menelusuri seluruh rantai `fail` di setiap posisi teks berpotensi menaikkan waktu eksekusi menjadi kuadratik terhadap kedalaman pola. Selalu simpan pointer `outputLink` menuju simpul failure terdekat yang memiliki pola akhir.

---

## Implementasi & kompleksitas

Implementasi tersedia di [AhoCorasickAutomaton.java](kode/src/main/java/com/handbook/dsa/advstring/AhoCorasickAutomaton.java) dan [SuffixArrayAlgorithms.java](kode/src/main/java/com/handbook/dsa/advstring/SuffixArrayAlgorithms.java), serta diuji pada [AdvancedStringTest.java](kode/src/test/java/com/handbook/dsa/advstring/AdvancedStringTest.java).

```powershell
Set-Location kode
.\mvnw.cmd -B test
```

---

## Ringkasan

- Aho-Corasick memperluas logika KMP ke banyak pola serentak via BFS failure link.
- Algoritma Kasai menghitung LCP seluruh pasangan sufiks bersebelahan dalam $\Theta(N)$.

---

## Bukti dan analisis

**Aho–Corasick.** Setiap state mewakili prefix suatu pattern. Failure link menunjuk suffix proper terpanjang state itu yang juga merupakan prefix pattern. Saat membaca karakter, transisi failure mempertahankan invariant bahwa state adalah suffix-prefix terpanjang dari teks yang sudah dipindai. Output pada state dan failure chain mencakup tepat semua pattern yang berakhir di posisi itu. Dengan alfabet/transisi yang sesuai, teks dipindai linear ditambah jumlah output; biaya konstruksi tergantung representasi alfabet.

## Latihan

Bangun trie untuk pattern `he`, `she`, `his`, `hers`. Tuliskan failure link untuk state `she` dan `hers`, lalu semua match pada `ushers`. Bandingkan dengan menjalankan KMP empat kali dan nyatakan kapan automaton bersama lebih hemat.

**Praktik:** hitung suffix array dan LCP untuk `banana`; gunakan LCP dua suffix berdampingan untuk menjelaskan common prefix terpanjang. Uji pattern duplikat dan pattern kosong dengan kebijakan yang eksplisit.

**Rujukan Java:** [String Java 25](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/String.html) menggunakan indeks UTF-16; dokumentasikan apakah alfabet algoritma berupa `char` atau code point.

Solusi: [solusi modul 32](solusi/README.md).

---

← [31 · String matching: Rabin-Karp, KMP & Z-Algorithm](../31-string-matching-kmp-z-rabin-karp/README.md) · [Bagian VI](../README.md) · [Silabus](../../../SILABUS.md) · [33 · Computational geometry: orientation, Convex Hull & Closest Pair](../33-computational-geometry/README.md) →
