# Modul 29 · All-pairs shortest paths: Floyd-Warshall & Johnson

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian V:** Algoritma graf & network flow · **Estimasi:** ±3 jam · **Status:** Selesai
> **Prasyarat:** M28 (lintasan terpendek dan bobot sisi).

Untuk menghitung jarak terpendek seluruh pasang simpul $(u, v)$ sekaligus, Floyd-Warshall bekerja pada matriks `Float64Array` datar dalam $\Theta(V^3)$ untuk graf padat, sedangkan algoritma Johnson memanfaatkan reweighting potensial $h(v)$ agar Dijkstra dapat dijalankan $V$ kali pada graf sparse dalam $O(VE + V(V + E)\log V)$.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Mengimplementasikan Floyd-Warshall pada `Float64Array` datar berukuran $n^2$ beserta `Int32Array` `next` untuk rekonstruksi jalur.
2. Membuktikan bagaimana potensial Johnson $w'(u, v) = w(u, v) + h(u) - h(v)$ menjaga lintasan terpendek sekaligus memastikan bobot baru $\ge 0$.
3. Mendeteksi siklus negatif pada kedua algoritma.

---

## Floyd-Warshall vs Johnson

| Algoritma | Kompleksitas Waktu | Struktur Memori | Paling Cocok Untuk |
|---|---|---|---|
| Floyd-Warshall | $\Theta(V^3)$ | `Float64Array(n * n)` | Graf padat atau $V \le 400$ |
| Johnson | $O(VE + V(V + E)\log V)$ | Adjacency list + hasil `Float64Array(n * n)` | Graf sparse dengan $V$ besar |

```mermaid
flowchart TD
    D{"Apakah graf padat (E mendekati V^2)?"}
    D -- "Ya" --> FW["Floyd-Warshall O(V^3) pada TypedArray datar"]
    D -- "Tidak" --> NEG{"Apakah graf memiliki bobot negatif?"}
    NEG -- "Ya" --> JH["Johnson: Bellman-Ford super-source + V kali Dijkstra"]
    NEG -- "Tidak" --> DJ["Jalankan Dijkstra dari setiap simpul"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Komputasi tabel jarak antar-titik pada optimasi rute pengiriman, analisis sentralitas graf, dan deteksi transitive closure pada graf dependensi memakai Floyd-Warshall atau Johnson.

> [!WARNING]
> **Jebakan:** Pada Floyd-Warshall, indeks `k` harus berada di loop terluar (`for k ... for i ... for j`). Selain itu, gunakan `Float64Array(n * n)` datar agar CPU cache dapat melakukan prefetching baris demi baris secara linear di V8.

---

## Implementasi & kompleksitas

Implementasi tersedia di [kode/src/allPairs.ts](kode/src/allPairs.ts) dan diuji pada [kode/tests/allPairs.test.ts](kode/tests/allPairs.test.ts).

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

---

## Ringkasan

- Diagonal utama `distances[i * n + i] < 0` pada Floyd-Warshall menunjukkan keberadaan siklus negatif.
- Reweighting Johnson mengembalikan jarak asli dengan `d'[u, v] - h[u] + h[v]`.

---

## Analisis, bukti, dan latihan

### Bukti dan analisis all-pairs shortest paths

Floyd–Warshall mempertahankan invariant: sesudah fase `k`, `dist[i,j]` adalah jarak minimum di antara path dari i ke j yang simpul internalnya berasal dari `{0,…,k}`. Pada fase k, optimum tidak melewati k (nilai lama) atau melewati k (gabungan `i→k` dan `k→j`), sehingga recurrence `min(d[i,j], d[i,k]+d[k,j])` benar. Tiga loop memberi $O(V^3)$ waktu dan $O(V^2)$ ruang.

Johnson menjalankan Bellman–Ford untuk potensial `h`, lalu bobot `w'(u,v)=w(u,v)+h(u)-h(v)`. Potensial menjamin bobot reweighted nonnegatif, dan jumlah bobot pada path berubah sebesar `h(s)-h(t)` yang sama untuk semua path dengan endpoints sama; urutan path tetap. Setelah Dijkstra dari tiap sumber, koreksi potensial mengembalikan jarak asal.

## Latihan
1. Pada `0→1=2, 1→2=3, 0→2=9`, hitung jarak `0→2` setelah relaksasi melalui simpul 1.
2. Tunjukkan bahwa reweighting potensial membatalkan suku tengah sepanjang path.
3. Kapan Floyd–Warshall lebih tepat daripada Johnson walau memiliki $O(V^3)$?

[Solusi langkah demi langkah](solusi/README.md).

## Referensi runtime dan implementasi

**Runtime version-sensitive:** alokasi matriks dan angka floating-point mengikuti batas runtime; [Node.js v24 process memory metrics](https://nodejs.org/docs/latest-v24.x/api/process.html#processmemoryusage) dapat membantu mengamati footprint, tanpa menjadi kontrak memori untuk algoritma.

---

← [28 · Single-source shortest paths: Bellman-Ford, Dijkstra & A*](../28-single-source-shortest-paths/README.md) · [Bagian V](../README.md) · [Silabus](../../../SILABUS.md) · [30 · Maximum flow & min-cut: Ford-Fulkerson, Edmonds-Karp & Dinic](../30-maximum-flow-dan-min-cut/README.md) →
