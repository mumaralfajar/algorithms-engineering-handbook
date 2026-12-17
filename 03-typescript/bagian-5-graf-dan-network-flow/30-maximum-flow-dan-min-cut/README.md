# Modul 30 · Maximum flow & min-cut: Ford-Fulkerson, Edmonds-Karp & Dinic

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian V:** Algoritma graf & network flow · **Estimasi:** ±5 jam · **Status:** Selesai

Teorema Max-Flow Min-Cut membuktikan bahwa nilai aliran maksimum dari $s$ ke $t$ selalu sama dengan kapasitas minimum suatu $(S, T)$-cut yang memisahkan $s$ dan $t$. Dengan residual network, Edmonds-Karp menjamin kompleksitas $O(VE^2)$ dan Dinic mempercepatnya lewat Level Graph serta Blocking Flow dengan current-arc pointer `ptr`.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Mengimplementasikan residual network dengan pasangan edge maju-mundur dan membuktikan Teorema Max-Flow Min-Cut.
2. Membangun Edmonds-Karp ($O(VE^2)$) dan Dinic ($O(V^2 E)$) dengan `Int32Array` untuk `level`, `ptr`, dan `queue`.
3. Mereduksi Maximum Bipartite Matching ke jaringan aliran berkapasitas satuan ($O(E \sqrt{V})$).

---

## Edmonds-Karp vs Dinic

| Algoritma | Strategi Augmentasi | Kompleksitas Umum | Bipartite / Unit-Capacity |
|---|---|---|---|
| Edmonds-Karp | BFS lintasan terpendek tunggal | $O(VE^2)$ | $O(VE^2)$ |
| Dinic | Level Graph + Blocking Flow (`ptr`) | $O(V^2 E)$ | $O(E \sqrt{V})$ |

```mermaid
flowchart TD
    G{"Apakah jaringan berukuran kecil dengan kapasitas kecil?"}
    G -- "Ya" --> EK["Edmonds-Karp O(V E^2)"]
    G -- "Tidak" --> BP{"Apakah berupa Bipartite Matching atau jaringan besar?"}
    BP -- "Ya" --> DN["Dinic Level Graph + current-arc Blocking Flow"]
    BP -- "Tidak" --> DN
```

> [!IMPORTANT]
> **Di dunia nyata:** Penjadwalan matching driver-penumpang (Bipartite Matching), optimasi kapasitas bandwidth jaringan, dan pemisahan klaster graf (Min-Cut) mengandalkan Dinic.

> [!WARNING]
> **Jebakan:** Tanpa current-arc pointer (`this.ptr[u]++`) pada DFS Dinic, DFS akan terus mencoba ulang edge jenuh di fase yang sama dan membuat waktu eksekusi melambat drastis.

---

## Implementasi & kompleksitas

Implementasi tersedia di [kode/src/networkFlow.ts](kode/src/networkFlow.ts) dan diuji pada [kode/tests/networkFlow.test.ts](kode/tests/networkFlow.test.ts).

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

---

## Ringkasan

- Himpunan simpul yang masih terjangkau dari `source` pada residual network setelah aliran maksimal membentuk sisi-$S$ dari Minimum Cut.
- Dinic menjaga jarak level meningkat ketat antar-fase melalui BFS `buildLevelGraph`.

---

← [29 · All-pairs shortest paths: Floyd-Warshall & Johnson](../29-all-pairs-shortest-paths/README.md) · [Bagian V](../README.md) · [Silabus](../../../SILABUS.md) · [31 · String matching: Rabin-Karp, KMP & Z-Algorithm](../../bagian-6-string-geometri-dan-probabilistik/31-string-matching-kmp-z-rabin-karp/README.md) →
