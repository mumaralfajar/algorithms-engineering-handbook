# Modul 26 · Topological sort, SCC (Kosaraju/Tarjan) & articulation points

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian V:** Algoritma graf & network flow · **Estimasi:** ±4 jam · **Status:** Selesai
> **Prasyarat:** M25 (representasi graf dan DFS/BFS).

Graf dependensi di aplikasi web—seperti resolusi modul bundler (Vite/Rollup) atau evaluasi sel spreadsheet—membutuhkan Topological Sort agar tidak ada dependensi yang dievaluasi sebelum prasyaratnya selesai. Bila siklus hadir, Tarjan atau Kosaraju SCC mengidentifikasi klaster siklus tersebut dalam $\Theta(V + E)$.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Mengimplementasikan Kahn Topological Sort dan mendeteksi siklus ketika output berpanjang $< V$.
2. Membandingkan Tarjan SCC (1 pass DFS) dan Kosaraju SCC (2 pass DFS) dalam $\Theta(V + E)$.
3. Menemukan Bridges dan Articulation Points pada graf tak-berarah dengan penanganan parallel edge via `edgeId`.

---

## Perbandingan algoritma graf berarah & tak-berarah

| Algoritma | Tujuan | Jumlah Pass DFS | Kompleksitas |
|---|---|---|---|
| Kahn Topological Sort | Urutan DAG + deteksi siklus | 0 (BFS in-degree) | $\Theta(V + E)$ |
| Tarjan SCC | Partisi SCC | 1 pass | $\Theta(V + E)$ |
| Kosaraju SCC | Partisi SCC | 2 pass | $\Theta(V + E)$ |
| Tarjan Low-Link Undirected | Bridges & Articulation Points | 1 pass | $\Theta(V + E)$ |

```mermaid
flowchart TD
    D{"Apakah graf berarah?"}
    D -- "Ya" --> CYC{"Apakah perlu urutan linear bebas siklus?"}
    CYC -- "Ya" --> KAHN["Kahn Topological Sort O(V + E)"]
    CYC -- "Tidak" --> SCC["Tarjan atau Kosaraju SCC O(V + E)"]
    D -- "Tidak" --> CUT["Tarjan Low-Link untuk Bridges dan Articulation Points"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Bundler TypeScript/JavaScript seperti Rollup dan Vite menggunakan Tarjan SCC untuk mendeteksi circular dependency antar-chunk agar tree-shaking dan urutan eksekusi modul tetap deterministik.

> [!WARNING]
> **Jebakan:** Jika Anda menggunakan `v === parentVertex` pada DFS graf tak-berarah yang memiliki parallel edges, edge kedua antara `u` dan `v` akan diabaikan dan jalur tersebut dilaporkan secara keliru sebagai bridge. Identifikasi parent dengan `parentEdgeId`.

---

## Implementasi & kompleksitas

Implementasi tersedia di [kode/src/directedGraph.ts](kode/src/directedGraph.ts) dan diuji pada [kode/tests/directedGraph.test.ts](kode/tests/directedGraph.test.ts).

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

---

## Ringkasan

- Kahn mengembalikan `null` jika dan hanya jika graf mengandung siklus.
- Tarjan dan Kosaraju selalu menghasilkan partisi himpunan SCC yang identik.

---

## Analisis, bukti, dan latihan

### Bukti dan analisis topological sort serta SCC

**Kahn.** Pada DAG, selalu ada simpul berderajat masuk nol: bila tidak, menelusuri predecessor terus-menerus dalam graf berhingga akan mengulang simpul dan membentuk siklus. Menghapus simpul nol-indegree dan semua sisi keluarnya mempertahankan DAG; secara induksi urutan yang dihasilkan topologis. Jika proses berhenti sebelum mengeluarkan semua simpul, sisa graf memuat siklus. Dengan queue, kerja $O(V+E)$.

**Tarjan.** `index[u]` adalah waktu discovery, sedangkan `low[u]` adalah index terkecil yang dapat dicapai dari subtree DFS `u` melalui nol atau lebih tree-edge lalu paling banyak satu back-edge menuju node pada stack. Saat anak `v` selesai, `low[u]=min(low[u],low[v])`; untuk edge ke node yang masih di stack, gunakan `index[v]`. Tepat ketika `low[u]=index[u]`, `u` adalah akar SCC; pop sampai `u` menghasilkan satu komponen. Tiap simpul/sisi diproses konstan kali: $O(V+E)$.

## Latihan
1. Jalankan Kahn pada `0→1, 0→2, 1→3, 2→3`; berikan satu urutan valid dan nilai awal indegree.
2. Pada `0→1, 1→2, 2→0, 2→3`, tentukan SCC dan tunjukkan alasan `low[0]` menutup komponen.
3. Tambahkan `3→1`; jelaskan mengapa Kahn tidak dapat menghasilkan urutan lengkap.

[Solusi langkah demi langkah](solusi/README.md).

## Referensi runtime dan implementasi

**Runtime version-sensitive:** modul ini bergantung pada semantik iterable/array standar ECMAScript; untuk pengukuran reproducible pada Node 24, gunakan [`node:perf_hooks`](https://nodejs.org/docs/latest-v24.x/api/perf_hooks.html), bukan asumsi waktu eksekusi tetap.

---

← [25 · Representasi graf, BFS, DFS & klasifikasi edge](../25-representasi-graf-bfs-dan-dfs/README.md) · [Bagian V](../README.md) · [Silabus](../../../SILABUS.md) · [27 · Disjoint Set Union (O(alpha(n))) & Minimum Spanning Tree](../27-dsu-dan-minimum-spanning-tree/README.md) →
