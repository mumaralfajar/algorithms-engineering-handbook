# Modul 28 · Single-source shortest paths: Bellman-Ford, Dijkstra & A*

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian V:** Algoritma graf & network flow · **Estimasi:** ±4 jam · **Status:** Selesai
> **Prasyarat:** M25 (graf) dan M09 (priority queue).

Pencarian lintasan terpendek dari satu sumber bergantung pada tanda bobot edge dan ada tidaknya heuristik menuju target. Dijkstra berjalan dalam $O((V + E) \log V)$ untuk bobot non-negatif, Bellman-Ford menangani bobot negatif sekaligus mendeteksi siklus negatif dalam $O(VE)$, sedangkan A* memangkas simpul yang diekspansi lewat fungsi heuristik.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Mengimplementasikan Dijkstra dengan binary min-heap kustom di TypeScript dan membuktikan syarat bobot non-negatif.
2. Menggunakan Bellman-Ford untuk mendeteksi siklus negatif yang terjangkau dari simpul sumber.
3. Merancang heuristik admissible dan consistent pada A* Grid untuk menjamin panjang lintasan optimal.

---

## Pemilihan algoritma lintasan terpendek

| Algoritma | Syarat Bobot | Kompleksitas | Catatan |
|---|---|---|---|
| BFS | Tak-berbobot | $\Theta(V + E)$ | Tanpa priority queue |
| Dijkstra | $w(u, v) \ge 0$ | $O((V + E) \log V)$ | Lempar `RangeError` untuk bobot negatif |
| Bellman-Ford | Sembarang bobot riil | $O(VE)$ | Deteksi negative cycle |
| A* | $w \ge 0$ + heuristik konsisten | Bergantung kualitas $h(u)$ | Mengurangi simpul diekspansi |

```mermaid
flowchart TD
    W{"Apakah graf memiliki edge berbobot negatif?"}
    W -- "Ya" --> BF["Gunakan Bellman-Ford O(VE) dan cek siklus negatif"]
    W -- "Tidak" --> H{"Apakah tersedia heuristik admissible menuju target tunggal?"}
    H -- "Ya" --> AS["Gunakan A* Search dengan f(u) = g(u) + h(u)"]
    H -- "Tidak" --> DJ["Gunakan Dijkstra dengan Binary Min-Heap O((V+E) log V)"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Routing peta interaktif di browser, pathfinding game HTML5/Canvas, dan perencana alur kerja graf memakai A* dan Dijkstra.

> [!WARNING]
> **Jebakan:** Di JavaScript/TypeScript, `Number.POSITIVE_INFINITY` tetap aman saat ditambah angka berhingga (`Infinity + w === Infinity`), tetapi pada `Int32Array` Anda tidak boleh memakai `Infinity` dan harus memakai sentinel seperti `0x3fff_ffff` agar tidak meluap saat penjumlahan `nextG`.

---

## Implementasi & kompleksitas

Implementasi tersedia di [kode/src/shortestPaths.ts](kode/src/shortestPaths.ts) dan diuji pada [kode/tests/shortestPaths.test.ts](kode/tests/shortestPaths.test.ts).

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

---

## Ringkasan

- Dijkstra memilih simpul berjarak tentatif minimum yang dijamin sudah final selama seluruh bobot $\ge 0$.
- A* dengan heuristik Manhattan pada grid 4-arah bersifat admissible dan consistent sehingga simpul yang masuk `closed` tidak perlu dibuka ulang.

---

## Analisis, bukti, dan latihan

### Bukti dan analisis lintasan terpendek

**Dijkstra.** Invariant: setiap simpul yang telah dikeluarkan dari min-heap dengan jarak terbaik memiliki jarak final. Ambil simpul belum-final pertama pada shortest path menuju simpul `u` yang sedang dikeluarkan; bobot nonnegatif memastikan prefix path itu tidak lebih mahal dari kandidat lain yang belum diproses. Maka relaksasi dari simpul sebelumnya sudah memasukkan jarak optimal ke heap. Nonnegativitas esensial; satu edge negatif membatalkan argumen. Dengan binary heap, $O((V+E)\log V)$.

**Bellman–Ford.** Setelah putaran ke-$i$, semua shortest path yang memakai paling banyak $i$ sisi telah terhitung (induksi pada sisi terakhir). Karena shortest simple path memiliki paling banyak $V-1$ sisi, $V-1$ putaran cukup; perubahan pada putaran berikutnya membuktikan adanya siklus negatif yang dapat dicapai.

## Latihan
1. Untuk `s→a=4, s→b=1, b→a=2, a→t=1, b→t=7`, hitung jarak final dengan Dijkstra.
2. Tambahkan `a→b=-3`; jelaskan mengapa Dijkstra tidak lagi dijamin benar dan algoritma yang sesuai.
3. Berapa jumlah maksimum sisi pada shortest path sederhana untuk V simpul dan mengapa relaksasi perlu V−1 putaran?

[Solusi langkah demi langkah](solusi/README.md).

## Referensi runtime dan implementasi

**Runtime version-sensitive:** gunakan [`node:perf_hooks`](https://nodejs.org/docs/latest-v24.x/api/perf_hooks.html) untuk membandingkan heap dan implementasi; dokumentasi Node menyebut API pengukuran, bukan jaminan throughput tertentu.

---

← [27 · Disjoint Set Union (O(alpha(n))) & Minimum Spanning Tree](../27-dsu-dan-minimum-spanning-tree/README.md) · [Bagian V](../README.md) · [Silabus](../../../SILABUS.md) · [29 · All-pairs shortest paths: Floyd-Warshall & Johnson](../29-all-pairs-shortest-paths/README.md) →
