# Modul 26 · Topological sort, SCC (Kosaraju/Tarjan) & articulation points

> **Track:** Java (Java 25 / Maven) · **Bagian V:** Algoritma graf & network flow · **Estimasi:** ±4 jam · **Status:** Selesai

Urutan eksekusi pada DAG (Directed Acyclic Graph) diperoleh lewat Topological Sort. Ketika graf berarah mengandung siklus, algoritma Strongly Connected Components (SCC) dari Tarjan atau Kosaraju mengelompokkan simpul-simpul yang saling terjangkau sehingga membentuk Condensation DAG.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Mengimplementasikan Kahn Topological Sort dan mendeteksi siklus melalui `Optional.empty()`.
2. Membandingkan Tarjan SCC (satu pass DFS) dan Kosaraju SCC (dua pass DFS) dalam $\Theta(V + E)$.
3. Menemukan Bridges (`low[v] > disc[u]`) dan Articulation Points (`low[v] >= disc[u]`) dengan penanganan parallel edge via `parentEdgeId`.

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
    D -- "Ya" --> CYC{"Apakah graf harus bebas siklus (DAG)?"}
    CYC -- "Ya" --> KAHN["Kahn Topological Sort O(V + E)"]
    CYC -- "Tidak" --> SCC["Tarjan atau Kosaraju SCC O(V + E)"]
    D -- "Tidak" --> CUT["Tarjan Low-Link untuk Bridges dan Articulation Points"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Build tool seperti Maven dan Gradle menyusun graf dependensi modul dengan Kahn Topological Sort agar setiap dependensi dikompilasi sebelum modul yang memakainya.

> [!WARNING]
> **Jebakan:** Pada graf tak-berarah dengan parallel edge, memeriksa `v == parentVertex` akan salah memperlakukan edge kedua sebagai parent edge dan melaporkan bridge palsu. Identifikasi parent dengan `parentEdgeId`.

---

## Implementasi & kompleksitas

Implementasi tersedia di [DirectedGraphAlgorithms.java](kode/src/main/java/com/handbook/dsa/directed/DirectedGraphAlgorithms.java) dan diuji pada [DirectedGraphAlgorithmsTest.java](kode/src/test/java/com/handbook/dsa/directed/DirectedGraphAlgorithmsTest.java).

```powershell
Set-Location kode
.\mvnw.cmd -B test
```

---

## Ringkasan

- Kahn mengembalikan `Optional.empty()` jika dan hanya jika terdapat siklus.
- Tarjan dan Kosaraju selalu menghasilkan partisi komponen yang sama persis.

---

← [25 · Representasi graf, BFS, DFS & klasifikasi edge](../25-representasi-graf-bfs-dan-dfs/README.md) · [Bagian V](../README.md) · [Silabus](../../../SILABUS.md) · [27 · Disjoint Set Union (O(alpha(n))) & Minimum Spanning Tree](../27-dsu-dan-minimum-spanning-tree/README.md) →
