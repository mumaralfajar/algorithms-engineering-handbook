# Modul 30 · Maximum flow & min-cut: Ford-Fulkerson, Edmonds-Karp & Dinic

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian V:** Algoritma graf & network flow · **Estimasi:** ±5 jam · **Status:** Selesai
> **Prasyarat:** M25 (graf berarah) dan M09 (queue/heap).

Teorema Max-Flow Min-Cut membuktikan bahwa nilai aliran maksimum dari $s$ ke $t$ selalu sama dengan kapasitas minimum suatu $(S, T)$-cut yang memisahkan $s$ dan $t$. Dengan residual network, Edmonds-Karp menjamin kompleksitas $O(VE^2)$ dan Dinic mempercepatnya lewat Level Graph serta Blocking Flow dengan current-arc pointer `ptr`.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Mengimplementasikan residual network dengan pasangan edge maju-mundur dan membuktikan Teorema Max-Flow Min-Cut.
2. Membangun Edmonds-Karp ($O(VE^2)$) dan Dinic dengan current-arc optimization (`ptr`), yang memberi batas umum standar $O(V^2E)$.
3. Membedakan batas Dinic untuk unit networks (termasuk reduksi bipartite matching, $O(E\sqrt{V})$) dan general unit-capacity networks ($O(E\sqrt{E})$).

---

## Edmonds-Karp vs Dinic

| Algoritma | Strategi Augmentasi | Kompleksitas |
|---|---|---|
| Edmonds-Karp | BFS lintasan terpendek tunggal | Umum: $O(VE^2)$ |
| Dinic + current-arc (`ptr`) | Level Graph + Blocking Flow | Umum: $O(V^2E)$ |
| Dinic pada unit network | Semua sisi berkapasitas satu; tiap simpul internal memiliki satu sisi masuk atau satu sisi keluar | $O(E\sqrt{V})$; reduksi bipartite matching termasuk kelas ini |
| Dinic pada general unit-capacity network | Semua kapasitas sisi satu, tanpa syarat unit-network pada simpul | $O(E\sqrt{E})$ |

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
> **Jebakan:** Batas standar Dinic di atas mengasumsikan current-arc pointer (`ptr`) agar edge yang sudah habis/terbukti buntu tidak discan ulang dalam fase yang sama. Menghilangkan optimisasi ini dapat menambah kerja pemindaian dan membuat batas kompleksitas tersebut tidak berlaku; ini **bukan** klaim bahwa runtime menjadi eksponensial.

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

## Analisis, bukti, dan latihan

### Bukti dan analisis max-flow/min-cut

Residual edge menyimpan kapasitas sisa untuk mengirim flow maju dan kapasitas balik untuk membatalkan pilihan sebelumnya. Setiap augmentasi sepanjang path residual menambah flow sebesar bottleneck; konservasi aliran tetap berlaku karena satu unit masuk/keluar ditambahkan di setiap simpul internal. Saat tak ada path residual dari s ke t, himpunan simpul yang masih dapat dicapai dari s membentuk cut. Semua edge maju cut jenuh dan edge balik cut membawa nol flow, jadi nilai flow sama dengan kapasitas cut. Weak duality menyatakan flow tidak dapat melebihi cut; kesamaan membuktikan optimalitas.

Edmonds–Karp memilih path residual terpendek dengan BFS dan berjalan $O(VE^2)$. Dengan current-arc optimization, Dinic umum berjalan $O(V^2E)$. Kelas khusus memiliki batas berbeda: $O(E\sqrt{V})$ untuk **unit networks** (semua kapasitas satu dan tiap simpul internal memiliki indegree satu atau outdegree satu; reduksi bipartite matching memenuhi struktur ini), dan $O(E\sqrt{E})$ untuk **general unit-capacity networks** (semua kapasitas satu tanpa syarat indegree/outdegree tersebut). Kedua kelas itu tidak boleh disamakan. [Rujukan kompleksitas Dinic](https://cp-algorithms.com/graph/dinic.html).

## Latihan
1. Pada jaringan `s→a=3, a→t=2, s→t=1`, tentukan max-flow dan satu min-cut.
2. Mengapa residual edge balik diperlukan? Buat contoh augmentasi awal yang perlu dibatalkan.
3. Jelaskan sertifikat yang dapat diperiksa untuk mengonfirmasi hasil max-flow.

[Solusi langkah demi langkah](solusi/README.md).

## Referensi runtime dan implementasi

**Runtime version-sensitive:** kapasitas jaringan adalah batas domain, sedangkan waktu aktual bergantung pada mesin/runtime. Catat versi [Node.js `perf_hooks`](https://nodejs.org/docs/latest-v24.x/api/perf_hooks.html) saat mengukur.

---

← [29 · All-pairs shortest paths: Floyd-Warshall & Johnson](../29-all-pairs-shortest-paths/README.md) · [Bagian V](../README.md) · [Silabus](../../../SILABUS.md) · [31 · String matching: Rabin-Karp, KMP & Z-Algorithm](../../bagian-6-string-geometri-dan-probabilistik/31-string-matching-kmp-z-rabin-karp/README.md) →
