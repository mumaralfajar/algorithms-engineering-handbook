# Modul 26 · Topological sort, SCC (Kosaraju/Tarjan) & articulation points

> **Track:** C# (C# 14 / .NET 10) · **Bagian V:** Algoritma graf & network flow · **Estimasi:** ±4 jam · **Status:** Selesai · **Prasyarat:** M25 (representasi graf dan DFS/BFS).

Graf berarah yang merepresentasikan dependensi (paket NuGet, task build, atau compaction SSTable) dapat diratakan ke urutan eksekusi linier melalui Topological Sort jika bebas siklus. Bila siklus hadir, Strongly Connected Components (SCC) memampatkan setiap klaster siklus menjadi satu simpul super sehingga menghasilkan Condensation DAG.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Mengimplementasikan Kahn Topological Sort dan mendeteksi siklus saat jumlah simpul terproses $< V$.
2. Membandingkan Tarjan SCC (satu kali DFS) dan Kosaraju SCC (dua kali DFS pada graf dan transpose-nya) dalam $\Theta(V + E)$.
3. Menemukan Bridges (`low[v] > disc[u]`) dan Articulation Points (`low[v] >= disc[u]`) pada graf tak-berarah termasuk penanganan parallel edges.

---

## Perbandingan algoritma graf berarah & tak-berarah

| Algoritma | Tujuan | Jumlah Pass DFS | Kompleksitas |
|---|---|---|---|
| Kahn Topological Sort | Urutan DAG + deteksi siklus | 0 (BFS in-degree) | $\Theta(V + E)$ |
| Tarjan SCC | Partisi Strongly Connected Components | 1 pass | $\Theta(V + E)$ |
| Kosaraju SCC | Partisi SCC lewat finish-time terbalik | 2 pass | $\Theta(V + E)$ |
| Tarjan Low-Link Undirected | Deteksi Bridges & Articulation Points | 1 pass | $\Theta(V + E)$ |

```mermaid
flowchart TD
    D{"Apakah graf berarah?"}
    D -- "Ya" --> CYC{"Apakah perlu mengurutkan dependensi DAG?"}
    CYC -- "Ya" --> KAHN["Kahn Topological Sort O(V + E)"]
    CYC -- "Tidak" --> SCC["Tarjan atau Kosaraju SCC untuk klaster siklus"]
    D -- "Tidak" --> CUT["Tarjan Low-Link untuk Bridges dan Articulation Points"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Compiler (MSBuild/Roslyn) menggunakan Kahn Topological Sort untuk urutan kompilasi project reference, sedangkan jaringan telekomunikasi memakai deteksi Bridge dan Articulation Point untuk menemukan single point of failure.

> [!WARNING]
> **Jebakan:** Pada graf tak-berarah yang memiliki parallel edges (dua jalur berbeda antara `u` dan `v`), mengecek `v == parent` saat DFS akan salah menganggap edge kedua sebagai jalur kembali ke parent sehingga menghasilkan false positive bridge. Selalu identifikasi edge parent menggunakan `parentEdgeId`, bukan `parentVertex`.

---

## Implementasi & kompleksitas

Implementasi tersedia di [kode/src/DirectedGraphLab/DirectedGraphAlgorithms.cs](kode/src/DirectedGraphLab/DirectedGraphAlgorithms.cs) dan diuji pada [kode/tests/DirectedGraphLab.Tests/DirectedGraphTests.cs](kode/tests/DirectedGraphLab.Tests/DirectedGraphTests.cs).

```powershell
Set-Location kode
dotnet test -c Release
```

---

## Bukti dan analisis

Kahn menghapus simpul dengan derajat masuk nol. Jika proses berhenti sebelum V simpul keluar, graf sisa finite memiliki predecessor untuk setiap simpul; mengikuti predecessor akhirnya mengulang simpul, jadi ada siklus. Sebaliknya, DAG selalu mempunyai sumber. Pada DFS, `low[u]` merangkum indeks ancestor terendah yang dapat dicapai subtree u.

Rujukan teknis: [Strongly connected components dan algoritma Kosaraju](https://cp-algorithms.com/graph/strongly-connected-components.html).

## Latihan

1. Jalankan Kahn pada `0→1,0→2,1→3,2→3`, lalu tambahkan `3→1`. Apa yang dibuktikan oleh simpul yang tersisa?
2. Nyatakan kondisi articulation point untuk root DFS dan non-root, dengan alasan singkat.

[Solusi lengkap dan pembahasan langkah demi langkah](solusi/README.md).

---

## Ringkasan

- Kahn mengembalikan `null` jika dan hanya jika graf berarah memiliki minimal satu siklus.
- Tarjan dan Kosaraju selalu menghasilkan partisi himpunan SCC yang identik pada graf berarah mana pun.
- Untuk simpul akar DFS tak-berarah, simpul tersebut adalah Articulation Point jika dan hanya jika memiliki lebih dari 1 anak pada pohon DFS.

---

← [25 · Representasi graf, BFS, DFS & klasifikasi edge](../25-representasi-graf-bfs-dan-dfs/README.md) · [Bagian V](../README.md) · [Silabus](../../../SILABUS.md) · [27 · Disjoint Set Union (O(alpha(n))) & Minimum Spanning Tree](../27-dsu-dan-minimum-spanning-tree/README.md) →
