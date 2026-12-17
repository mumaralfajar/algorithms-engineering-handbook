# Modul 25 · Representasi graf, BFS, DFS & klasifikasi edge

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian V:** Algoritma graf & network flow · **Estimasi:** ±3 jam · **Status:** Selesai

Di runtime V8/Node.js, menyimpan graf besar dalam bentuk `number[][]` mengalokasikan satu array JS terpisah per simpul dan berisiko memicu hidden class overhead. Dengan Compressed Sparse Row (CSR) di atas `Int32Array`, seluruh graf tinggal dalam dua buffer kontigu sehingga `neighbors(u)` cukup mengembalikan `.subarray()` zero-copy view.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Mengimplementasikan graf CSR berbasis `Int32Array` untuk traversal ber-cache-locality tinggi.
2. Menulis BFS $\Theta(V + E)$ dengan queue `Int32Array` tanpa `Array.prototype.shift()`.
3. Mengimplementasikan DFS iteratif White-Gray-Black menggunakan stack eksplisit agar aman dari RangeError stack overflow di V8 pada graf sangat dalam.

---

## CSR TypedArray vs Adjacency List di V8

| Aspek | `number[][]` | `Int32Array` CSR |
|---|---|---|
| Alokasi objek heap | $V + 1$ objek array | 2 objek `TypedArray` kontigu |
| Iterasi tetangga $u$ | Pointer chase per simpul | `.subarray(offsets[u], offsets[u+1])` |
| Queue BFS | `Array.shift()` berbiaya $O(N)$ jika tidak pakai head pointer | `Int32Array` + pointer `head`/`tail` $O(1)$ |

```mermaid
flowchart TD
    G{"Apakah graf sering dimodifikasi secara inkremental?"}
    G -- "Ya" --> ADJ["Gunakan Map atau Array of Arrays dinamis"]
    G -- "Tidak" --> CSR["Gunakan Compressed Sparse Row (CSR) pada Int32Array"]
    CSR --> D{"Apakah kedalaman graf bisa melebihi 10 ribu simpul?"}
    D -- "Ya" --> ITER["Gunakan DFS Iteratif dengan stack TypedArray eksplisit"]
    D -- "Tidak" --> REC["DFS rekursif atau iteratif sama-sama aman"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Pustaka graph analytics di browser/WebAssembly dan engine pencarian link dokumen memakai CSR agar data graf dapat dipindahkan langsung ke Worker atau SharedArrayBuffer tanpa serialisasi JSON.

> [!WARNING]
> **Jebakan:** Call stack V8 di Node.js secara default hanya menampung sekitar ~10.000 frame rekursi. DFS rekursif pada graf rantai beranggotakan 20.000 simpul akan langsung melempar `RangeError: Maximum call stack size exceeded`. Selalu gunakan DFS iteratif berbasis stack eksplisit untuk graf umum di produksi.

---

## Implementasi & kompleksitas

Implementasi tersedia di [kode/src/csrGraph.ts](kode/src/csrGraph.ts) dan diuji pada [kode/tests/csrGraph.test.ts](kode/tests/csrGraph.test.ts).

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

---

## Ringkasan

- `Int32Array` CSR memampatkan seluruh graf dalam dua buffer kontigu.
- DFS iteratif dengan stack pasangan `(node, edgeIdx)` menjaga klasifikasi Tree/Back/Forward/Cross dan waktu discovery/finish persis sama seperti DFS rekursif tanpa risiko stack overflow.

---

← [24 · Meet-in-the-Middle & optimasi Divide-and-Conquer DP](../../bagian-4-paradigma-algoritma/24-meet-in-the-middle-dan-dp-optimization/README.md) · [Bagian V](../README.md) · [Silabus](../../../SILABUS.md) · [26 · Topological sort, SCC (Kosaraju/Tarjan) & articulation points](../26-topological-sort-dan-scc/README.md) →
