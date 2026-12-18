# Modul 30 · Maximum flow & min-cut: Ford-Fulkerson, Edmonds-Karp & Dinic

> **Track:** C# (C# 14 / .NET 10) · **Bagian V:** Algoritma graf & network flow · **Estimasi:** ±5 jam · **Status:** Selesai · **Prasyarat:** M25 dan M28 (graf berarah, augmentasi dan residual path).

Teorema Max-Flow Min-Cut menyatakan bahwa nilai aliran maksimum dari source $s$ ke sink $t$ pada jaringan berkapasitas selalu sama persis dengan kapasitas minimum suatu $(S, T)$-cut yang memisahkan $s$ dan $t$. Pada residual network, setiap aliran yang dikirim pada edge maju membuka kapasitas mundur agar algoritma dapat mengoreksi keputusan aliran sebelumnya.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Membangun residual network dengan pasangan edge maju-mundur serta membuktikan Teorema Max-Flow Min-Cut.
2. Mengimplementasikan Edmonds-Karp ($O(VE^2)$) dan Dinic dengan Level Graph, Blocking Flow, serta current-arc pointer (batas umum $O(V^2E)$).
3. Membedakan batas Dinic $O(E\sqrt{V})$ untuk *unit networks* (termasuk reduksi bipartite matching) dari $O(E\sqrt{E})$ untuk jaringan umum berkapasitas edge satuan.

---

## Edmonds-Karp vs Dinic

| Algoritma | Strategi Augmentasi | Kompleksitas umum | Batas kasus khusus |
|---|---|---|---|
| Edmonds-Karp | BFS satu lintasan terpendek per iterasi | $O(VE^2)$ | — |
| Dinic | Level Graph (BFS) + Blocking Flow (DFS + current-arc `_ptr`) | $O(V^2E)$ | Unit network: $O(E\sqrt{V})$; unit-capacity umum: $O(E\sqrt{E})$ |

`Unit network` lebih kuat daripada sekadar semua kapasitas edge bernilai satu: setiap vertex non-terminal memiliki tepat satu edge masuk atau tepat satu edge keluar (seperti vertex sisi kiri/kanan dalam reduksi bipartite matching). Jangan menyamakan dua batas kasus khusus tersebut. Batas Dinic standar di atas mengasumsikan current-arc optimization: pointer tiap vertex hanya maju sepanjang adjacency-list dalam satu level graph, sehingga edge yang sudah jenuh atau buntu tidak dipindai ulang tanpa perlu. Tanpa pointer, hasil aliran masih dapat benar, tetapi pemindaian berulang memperburuk kerja blocking-flow; jangan menyimpulkan kompleksitas eksponensial tanpa analisis khusus terhadap implementasi tersebut. [Rincian batas Dinic dan unit network](https://cp-algorithms.com/graph/dinic.html).

```mermaid
flowchart TD
    G{"Apakah jaringan berukuran kecil dengan kapasitas bulat kecil?"}
    G -- "Ya" --> EK["Edmonds-Karp BFS O(V E^2) cukup ringkas"]
    G -- "Tidak" --> BP{"Apakah graf berupa Bipartite Matching atau berkapasitas besar?"}
    BP -- "Ya" --> DN["Dinic Level Graph + Blocking Flow dengan current-arc"]
    BP -- "Tidak" --> DN
```

> [!IMPORTANT]
> **Di dunia nyata:** Penjadwalan bandwidth jaringan data center, penugasan kurir dan armada (bipartite matching), serta segmentasi citra (Graph Cut / Min-Cut) bertumpu pada Dinic dan Push-Relabel.

> [!WARNING]
> **Jebakan:** Tanpa current-arc pointer (`_ptr[u]`), DFS dapat memeriksa ulang edge yang sudah jenuh atau buntu dalam fase yang sama. Implementasi itu mungkin tetap menghasilkan aliran benar, tetapi batas waktu Dinic standar yang mengasumsikan current-arc optimization tidak otomatis berlaku. Ini bukan klaim bahwa kompleksitasnya menjadi eksponensial.

---

## Implementasi & kompleksitas

Implementasi tersedia di [kode/src/NetworkFlowLab/NetworkFlowAlgorithms.cs](kode/src/NetworkFlowLab/NetworkFlowAlgorithms.cs) dan diuji pada [kode/tests/NetworkFlowLab.Tests/NetworkFlowTests.cs](kode/tests/NetworkFlowLab.Tests/NetworkFlowTests.cs).

```powershell
Set-Location kode
dotnet test -c Release
```

---

## Bukti dan analisis

Augmentasi mengurangi kapasitas residual forward dan menambah residual reverse, menjaga konservasi sekaligus mengizinkan pembatalan flow terdahulu. Bila tak ada augmenting path, simpul residual yang terjangkau dari source membentuk cut; seluruh edge keluar jenuh dan nilai flow sama dengan kapasitas cut (max-flow/min-cut).

Dalam Dinic, `_ptr[u]` di-reset sekali pada awal setiap level graph dan hanya bergerak maju saat DFS mencoba edge. Setiap edge yang tidak lagi dapat membawa flow pada fase itu dilewati pada panggilan berikutnya. Amortisasi pemindaian ini bagian dari analisis blocking-flow; menghapus pointer tidak mengubah validitas augmentasi, tetapi menghilangkan alasan untuk memakai batas standar tanpa pembuktian baru. Untuk jaringan kapasitas umum, batasnya $O(V^2E)$; untuk unit networks (contohnya reduksi bipartite matching) $O(E\sqrt{V})$; untuk jaringan umum dengan kapasitas semua edge satuan $O(E\sqrt{E})$.

## Latihan

1. Pada jaringan `s→a:3,s→b:2,a→b:1,a→t:2,b→t:3`, hitung maksimum flow dan cut minimum.
2. Apa fungsi reverse residual edge?
3. Bedakan syarat *unit network* dan jaringan umum berkapasitas edge satuan. Batas Dinic mana yang berlaku pada masing-masing, dan asumsi implementasi apa yang mendasari batas standar?

[Solusi lengkap dan pembahasan langkah demi langkah](solusi/README.md).

---

## Ringkasan

- Saat tidak ada lagi augmenting path pada residual network, himpunan simpul yang masih terjangkau dari `source` membentuk sisi-$S$ dari Minimum Cut.
- Dinic hanya memajukan aliran sepanjang edge dengan `level[v] == level[u] + 1`, menjaga jarak residual meningkat ketat antar-fase.

---

← [29 · All-pairs shortest paths: Floyd-Warshall & Johnson](../29-all-pairs-shortest-paths/README.md) · [Bagian V](../README.md) · [Silabus](../../../SILABUS.md) · [31 · String matching: Rabin-Karp, KMP & Z-Algorithm](../../bagian-6-string-geometri-dan-probabilistik/31-string-matching-kmp-z-rabin-karp/README.md) →
