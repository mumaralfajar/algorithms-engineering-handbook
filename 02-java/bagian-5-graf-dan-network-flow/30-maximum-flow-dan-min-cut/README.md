# Modul 30 · Maximum flow & min-cut: Ford-Fulkerson, Edmonds-Karp & Dinic

> **Track:** Java (Java 25 / Maven) · **Bagian V:** Algoritma graf & network flow · **Estimasi:** ±5 jam · **Status:** Selesai
> **Prasyarat:** M25–M28 (graf, BFS, residual edge, queue dan shortest paths), serta induksi.

Teorema Max-Flow Min-Cut membuktikan bahwa aliran maksimum dari $s$ ke $t$ selalu sama dengan kapasitas minimum suatu $(S, T)$-cut. Dengan mempertahankan residual network, Edmonds-Karp menjamin kompleksitas polinomial $O(VE^2)$ dan Dinic mempercepatnya lewat Level Graph serta Blocking Flow.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Membangun residual network dan membuktikan Teorema Max-Flow Min-Cut.
2. Mengimplementasikan Edmonds-Karp ($O(VE^2)$) serta Dinic dengan Level Graph dan current-arc pointer ($O(V^2 E)$).
3. Mereduksi Maximum Bipartite Matching ke jaringan aliran berkapasitas satuan ($O(E \sqrt{V})$).

---

## Edmonds-Karp vs Dinic

| Algoritma | Strategi Augmentasi | Kompleksitas Umum | Bipartite / Unit-Capacity |
|---|---|---|---|
| Edmonds-Karp | BFS lintasan terpendek tunggal | $O(VE^2)$ | $O(VE^2)$ |
| Dinic | Level Graph + Blocking Flow (`ptr[]`) | $O(V^2 E)$ (umum) | Unit network: $O(E\sqrt{V})$; general unit-capacity: $O(E\sqrt{E})$ |

```mermaid
flowchart TD
    G{"Apakah jaringan kecil dan sederhana?"}
    G -- "Ya" --> EK["Edmonds-Karp O(V E^2)"]
    G -- "Tidak" --> BP{"Apakah berupa Bipartite Matching atau jaringan besar?"}
    BP -- "Ya" --> DN["Dinic Level Graph + current-arc Blocking Flow"]
    BP -- "Tidak" --> DN
```

> [!IMPORTANT]
> **Di dunia nyata:** Routing kapasitas koridor jaringan telekomunikasi, alokasi worker-task (Bipartite Matching), dan segmentasi graf berbasis Min-Cut mengandalkan algoritma Dinic.

> [!WARNING]
> **Jebakan:** Bound standar Dinic mengasumsikan optimasi current-arc (`ptr[u]`) di blocking-flow DFS, agar edge yang sudah terbukti buntu tidak dipindai ulang pada fase yang sama. Tanpa optimasi tersebut, klaim bound standar tidak berlaku; jangan menyebutnya eksponensial tanpa analisis untuk implementasi dan keluarga input tertentu.

---

## Implementasi & kompleksitas

Implementasi tersedia di [NetworkFlowAlgorithms.java](kode/src/main/java/com/handbook/dsa/flow/NetworkFlowAlgorithms.java) dan diuji pada [NetworkFlowAlgorithmsTest.java](kode/src/test/java/com/handbook/dsa/flow/NetworkFlowAlgorithmsTest.java).

```powershell
Set-Location kode
.\mvnw.cmd -B test
```

---

## Ringkasan

- Himpunan simpul yang masih terjangkau dari `source` pada residual network setelah aliran maksimal membentuk sisi-$S$ dari Minimum Cut.
- Dinic hanya menelusuri edge dengan `level[to] == level[u] + 1`.

---

## Bukti dan analisis

**Sertifikat min-cut.** Setelah tidak ada lintasan augmentasi `s→t`, definisikan `S` sebagai simpul yang masih dapat dicapai dari `s` lewat edge residual positif. `t` tidak berada di `S`; semua edge asli dari `S` ke komplemennya jenuh. Aliran bersih yang menyeberangi cut sama dengan kapasitas cut. Setiap cut membatasi nilai aliran dari atas, sehingga ditemukan aliran dan cut dengan nilai sama dan keduanya optimal.

**Bound Dinic.** Untuk jaringan umum, bound klasik adalah `O(V²E)` dengan blocking-flow DFS yang memakai current-arc optimization. Untuk kapasitas satu, bedakan dua kelas: unit networks (setiap simpul selain sumber/tenggelam memiliki satu edge masuk atau satu edge keluar berkapasitas unit; termasuk reduksi matching bipartit) memiliki `O(E√V)`, sedangkan general unit-capacity networks memiliki `O(E√E)`. Syarat kelas input menentukan bound; “unit-capacity” saja tidak cukup untuk menyatakan bound `O(E√V)`.

## Latihan

Untuk kapasitas `s→a=3, s→b=2, a→b=1, a→t=2, b→t=3`, lakukan augmentasi sampai maksimum. Hitung nilai aliran dan identifikasi cut dari residual graph akhir; verifikasi kapasitasnya sama.

**Praktik:** cek konservasi aliran di simpul internal dan kapasitas cut sesudah algoritma selesai. Tambahkan edge kapasitas nol, antiparalel, dan graf tanpa lintasan augmentasi.

**Rujukan Java:** [`ArrayDeque`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/ArrayDeque.html) menjelaskan kontrak queue yang dapat digunakan untuk BFS residual.

Penelusuran lengkap: [solusi modul 30](solusi/README.md).

---

← [29 · All-pairs shortest paths: Floyd-Warshall & Johnson](../29-all-pairs-shortest-paths/README.md) · [Bagian V](../README.md) · [Silabus](../../../SILABUS.md) · [31 · String matching: Rabin-Karp, KMP & Z-Algorithm](../../bagian-6-string-geometri-dan-probabilistik/31-string-matching-kmp-z-rabin-karp/README.md) →
