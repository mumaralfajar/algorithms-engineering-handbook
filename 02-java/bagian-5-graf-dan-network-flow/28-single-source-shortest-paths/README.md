# Modul 28 · Single-source shortest paths: Bellman-Ford, Dijkstra & A*

> **Track:** Java (Java 25 / Maven) · **Bagian V:** Algoritma graf & network flow · **Estimasi:** ±4 jam · **Status:** Selesai

Pencarian lintasan terpendek dari satu sumber bergantung pada sifat bobot graf. Dijkstra bekerja dalam $O((V + E) \log V)$ untuk bobot non-negatif, Bellman-Ford menangani bobot negatif sekaligus mendeteksi siklus negatif dalam $O(VE)$, sedangkan A* memfokuskan pencarian ke target menggunakan heuristik admissible dan consistent.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Membuktikan kebenaran Dijkstra pada bobot non-negatif dan menerapkan lazy deletion pada `PriorityQueue`.
2. Menggunakan Bellman-Ford untuk mendeteksi siklus negatif yang terjangkau dari simpul sumber.
3. Merancang heuristik admissible ($h(u) \le \delta(u, t)$) dan consistent ($h(u) \le w(u, v) + h(v)$) pada A*.

---

## Pemilihan algoritma lintasan terpendek

| Algoritma | Syarat Bobot | Kompleksitas | Catatan |
|---|---|---|---|
| BFS | Tak-berbobot | $\Theta(V + E)$ | Tanpa priority queue |
| Dijkstra | $w(u, v) \ge 0$ | $O((V + E) \log V)$ | Tolak bobot negatif |
| Bellman-Ford | Sembarang bobot riil | $O(VE)$ | Deteksi negative cycle |
| A* | $w \ge 0$ + heuristik konsisten | Bergantung kualitas $h(u)$ | Mengurangi simpul diekspansi |

```mermaid
flowchart TD
    W{"Apakah graf memiliki edge berbobot negatif?"}
    W -- "Ya" --> BF["Gunakan Bellman-Ford O(VE) dan cek siklus negatif"]
    W -- "Tidak" --> H{"Apakah tersedia heuristik admissible menuju target tunggal?"}
    H -- "Ya" --> AS["Gunakan A* Search dengan f(u) = g(u) + h(u)"]
    H -- "Tidak" --> DJ["Gunakan Dijkstra O((V+E) log V)"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Layanan navigasi rute kendaraan, sistem routing OSPF, dan pathfinding AI pada peta grid menggunakan Dijkstra dan A* dengan heuristik jarak Euclidean atau Manhattan.

> [!WARNING]
> **Jebakan:** Menggunakan `Long.MAX_VALUE` sebagai `Infinity` akan mengalami overflow menjadi negatif saat dijumlahkan dengan bobot positif. Gunakan `Long.MAX_VALUE / 4` dan cek `dist[u] < UNREACHABLE` sebelum relaksasi.

---

## Implementasi & kompleksitas

Implementasi tersedia di [ShortestPathAlgorithms.java](kode/src/main/java/com/handbook/dsa/sssp/ShortestPathAlgorithms.java) dan diuji pada [ShortestPathAlgorithmsTest.java](kode/src/test/java/com/handbook/dsa/sssp/ShortestPathAlgorithmsTest.java).

```powershell
Set-Location kode
.\mvnw.cmd -B test
```

---

## Ringkasan

- Relaksasi edge menjaga upper bound jarak sementara selalu memenuhi $\delta(s, v) \le d[u] + w(u, v)$.
- Heuristik Manhattan pada grid 4-arah bersifat admissible dan consistent sehingga A* menjamin panjang jalur optimal.

---

← [27 · Disjoint Set Union (O(alpha(n))) & Minimum Spanning Tree](../27-dsu-dan-minimum-spanning-tree/README.md) · [Bagian V](../README.md) · [Silabus](../../../SILABUS.md) · [29 · All-pairs shortest paths: Floyd-Warshall & Johnson](../29-all-pairs-shortest-paths/README.md) →
