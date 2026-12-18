# Modul 28 · Single-source shortest paths: Bellman-Ford, Dijkstra & A*

> **Track:** C# (C# 14 / .NET 10) · **Bagian V:** Algoritma graf & network flow · **Estimasi:** ±4 jam · **Status:** Selesai · **Prasyarat:** M25 dan M09 (priority queue untuk Dijkstra).

Pencarian lintasan terpendek dari satu simpul sumber bergantung pada sifat bobot edge dan ketersediaan heuristik tujuan. Dijkstra bekerja cepat dalam $O((V + E) \log V)$ untuk bobot non-negatif, Bellman-Ford menangani bobot negatif sekaligus mendeteksi siklus negatif dalam $O(VE)$, dan A* memfokuskan eksplorasi menuju target menggunakan fungsi heuristik.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Membuktikan kebenaran Dijkstra pada bobot non-negatif dan mengimplementasikan lazy deletion (`if (d > dist[u]) continue;`) dengan `PriorityQueue`.
2. Menggunakan Bellman-Ford untuk melakukan $V - 1$ fase relaksasi dan mendeteksi siklus negatif yang terjangkau dari sumber.
3. Merancang heuristik admissible ($h(u) \le \delta(u, t)$) dan consistent ($h(u) \le w(u, v) + h(v)$) pada A* agar tetap menjamin optimalitas.

---

## Pemilihan algoritma lintasan terpendek

| Algoritma | Syarat Bobot | Kompleksitas | Catatan |
|---|---|---|---|
| BFS | Tak-berbobot (atau seragam) | $\Theta(V + E)$ | Tanpa priority queue |
| Dijkstra | $w(u, v) \ge 0$ | $O((V + E) \log V)$ | Gagal jika ada bobot negatif |
| Bellman-Ford | Sembarang bobot riil | $O(VE)$ | Mendeteksi siklus negatif terjangkau |
| A* | $w \ge 0$ + heuristik konsisten | Bergantung kualitas $h(u)$ | Mengurangi jumlah simpul diekspansi |

```mermaid
flowchart TD
    W{"Apakah graf memiliki edge berbobot negatif?"}
    W -- "Ya" --> BF["Gunakan Bellman-Ford O(VE) dan cek siklus negatif"]
    W -- "Tidak" --> H{"Apakah tersedia heuristik admissible menuju target tunggal?"}
    H -- "Ya" --> AS["Gunakan A* Search dengan f(u) = g(u) + h(u)"]
    H -- "Tidak" --> DJ["Gunakan Dijkstra dengan PriorityQueue O((V+E) log V)"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Mesin navigasi peta (OSRM, Valhalla), routing protokol jaringan OSPF, dan pathfinding karakter game semuanya mengandalkan variasi Dijkstra dan A* dengan heuristik jarak geometris.

> [!WARNING]
> **Jebakan:** Menggunakan `long.MaxValue` sebagai nilai tak hingga (`Infinity`) pada Bellman-Ford atau Dijkstra akan memicu integer overflow menjadi bilangan negatif saat ditambah bobot `w`. Selalu gunakan batas aman seperti `long.MaxValue / 4` dan periksa `dist[u] < Unreachable` sebelum merelaksasi edge.

---

## Implementasi & kompleksitas

Implementasi tersedia di [kode/src/ShortestPathLab/ShortestPathAlgorithms.cs](kode/src/ShortestPathLab/ShortestPathAlgorithms.cs) dan diuji pada [kode/tests/ShortestPathLab.Tests/ShortestPathTests.cs](kode/tests/ShortestPathLab.Tests/ShortestPathTests.cs).

```powershell
Set-Location kode
dotnet test -c Release
```

---

## Bukti dan analisis

Setiap label jarak finite adalah bobot lintasan yang benar-benar ditemukan. Dengan bobot nonnegatif, Dijkstra boleh memfinalkan label minimum yang belum diproses karena lintasan alternatif melalui simpul berlabel lebih besar tak dapat memperbaikinya. Bellman–Ford cukup V−1 putaran karena lintasan sederhana punya paling banyak V−1 edge; perbaikan pada putaran berikutnya membuktikan siklus negatif terjangkau.

Rujukan teknis: [Dijkstra](https://cp-algorithms.com/graph/dijkstra.html) dan [Bellman–Ford](https://cp-algorithms.com/graph/bellman_ford.html).

## Latihan

1. Hitung jarak Bellman–Ford pada `s→a:4, s→b:5, a→b:-2, b→c:3`.
2. Beri contoh bobot negatif yang membuat finalisasi greedy Dijkstra salah.

[Solusi lengkap dan pembahasan langkah demi langkah](solusi/README.md).

---

## Ringkasan

- Relaksasi edge bertumpu pada Triangle Inequality: $\delta(s, v) \le \delta(s, u) + w(u, v)$.
- Heuristik Manhattan pada grid 4-arah bersifat admissible dan consistent sehingga A* tidak perlu membuka ulang simpul yang sudah masuk himpunan `closed`.

---

← [27 · Disjoint Set Union (O(alpha(n))) & Minimum Spanning Tree](../27-dsu-dan-minimum-spanning-tree/README.md) · [Bagian V](../README.md) · [Silabus](../../../SILABUS.md) · [29 · All-pairs shortest paths: Floyd-Warshall & Johnson](../29-all-pairs-shortest-paths/README.md) →
