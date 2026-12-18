# Modul 25 · Representasi graf, BFS, DFS & klasifikasi edge

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian V:** Algoritma graf & network flow · **Estimasi:** ±3 jam · **Status:** Selesai
> **Prasyarat:** M04 (queue/stack) dan M09 (priority queue); pemahaman graf dasar.

Representasi `number[][]` menyimpan adjacency tiap simpul pada array tersendiri, sehingga traversal melibatkan banyak referensi objek. Compressed Sparse Row (CSR) di atas `Int32Array` menyimpan sisi dalam buffer kontigu; `neighbors(u)` mengembalikan `.subarray()` sebagai view tanpa menyalin elemennya.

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
| Queue BFS | Implementasi queue dengan `head` eksplisit memberi dequeue $O(1)$ | `Int32Array` + pointer `head`/`tail` $O(1)$ |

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
> **Jebakan:** Batas call stack bergantung pada build, konfigurasi, dan bentuk frame; tidak ada jumlah simpul aman yang universal. DFS rekursif pada graf dalam dapat melempar `RangeError: Maximum call stack size exceeded`, jadi gunakan DFS iteratif untuk kedalaman yang tidak dibatasi. Node mengekspos opsi V8 [`--stack_size`](https://nodejs.org/docs/latest-v24.x/api/cli.html#--stack_size-size), sehingga angka batas tertentu tidak boleh dianggap kontrak runtime.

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

## Analisis, bukti, dan latihan

### Bukti dan analisis CSR serta traversal

Untuk CSR, `offsets[u]..offsets[u+1]` adalah interval tepat untuk semua sisi keluar dari `u`. Saat BFS, setiap simpul berubah dari belum ditemukan menjadi ditemukan satu kali; simpul itu lalu masuk antrean satu kali. Setiap interval tetangga hanya dipindai saat simpul dikeluarkan dari antrean, sehingga jumlah pemeriksaan sisi tepat $E$ (graf berarah) dan biaya keseluruhan $O(V+E)$ dengan ruang $O(V+E)$. Invariant antrean: sebelum simpul berjarak $d$ dikeluarkan, semua simpul berjarak kurang dari $d$ telah dikeluarkan; maka penemuan pertama adalah jarak minimum.

Untuk DFS iteratif, stack harus mempertahankan indeks sisi berikutnya, bukan hanya simpul, agar urutan discovery/finish identik dengan DFS rekursif. Interval waktu $(d[u],f[u])$ saling bersarang atau terpisah: pada graf berarah, edge `u → v` adalah back-edge bila interval `v` melingkupi `u`; hubungan interval lain membedakan tree/forward/cross dengan waktu discovery.

## Latihan
1. Bangun CSR untuk sisi `0→1, 0→2, 1→3, 2→3`; tuliskan `offsets`, `targets`, lalu jarak BFS dari 0.
2. Berikan argumen mengapa `Array.shift()` tidak diperlukan untuk queue BFS dan tunjukkan batas jumlah enqueue.
3. Pada graf berarah dengan self-loop `2→2`, tentukan klasifikasi edge dan bagaimana deteksi siklus DFS mengetahuinya.

[Solusi langkah demi langkah](solusi/README.md).

## Referensi runtime dan implementasi

**Runtime dan API terkait:** [Dokumentasi `TypedArray` MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypedArray) menjelaskan view pada `ArrayBuffer`; batas stack bukan konstanta lintas build, dan Node mengekspos konfigurasi V8 melalui [`--stack_size`](https://nodejs.org/docs/latest-v24.x/api/cli.html#--stack_size-size).

---

← [24 · Meet-in-the-Middle & optimasi Divide-and-Conquer DP](../../bagian-4-paradigma-algoritma/24-meet-in-the-middle-dan-dp-optimization/README.md) · [Bagian V](../README.md) · [Silabus](../../../SILABUS.md) · [26 · Topological sort, SCC (Kosaraju/Tarjan) & articulation points](../26-topological-sort-dan-scc/README.md) →
