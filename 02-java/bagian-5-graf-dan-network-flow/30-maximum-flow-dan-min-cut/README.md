# Modul 30 · Maximum flow & min-cut: Ford-Fulkerson, Edmonds-Karp & Dinic

> **Track:** Java (Java 25 / Maven) · **Bagian V:** Algoritma graf & network flow · **Estimasi:** ±5 jam · **Status:** Selesai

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
| Dinic | Level Graph + Blocking Flow (`ptr[]`) | $O(V^2 E)$ | $O(E \sqrt{V})$ |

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
> **Jebakan:** Melupakan pointer `ptr[u]++` pada DFS Dinic menyebabkan edge buntu dieksplorasi berulang kali dalam fase yang sama dan meruntuhkan kompleksitas menjadi eksponensial.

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

← [29 · All-pairs shortest paths: Floyd-Warshall & Johnson](../29-all-pairs-shortest-paths/README.md) · [Bagian V](../README.md) · [Silabus](../../../SILABUS.md) · [31 · String matching: Rabin-Karp, KMP & Z-Algorithm](../../bagian-6-string-geometri-dan-probabilistik/31-string-matching-kmp-z-rabin-karp/README.md) →
