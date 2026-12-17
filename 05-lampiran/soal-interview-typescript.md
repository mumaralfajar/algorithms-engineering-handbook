# Bank soal interview DSA: TypeScript (Node.js 24)

> Kumpulan soal latihan terkurasi untuk Track TypeScript 7 (Node.js 24), lengkap dengan target kompleksitas, petunjuk pembuktian, dan jebakan runtime V8.

← [Lampiran](README.md) · [Silabus](../SILABUS.md)

---

## Daftar soal latihan (12 soal)

| # | Masalah & Topik | Kesulitan | Target Waktu / Ruang | Petunjuk Pembuktian & Jebakan TypeScript / V8 |
|---|---|---|---|---|
| 1 | **Two Sum & Group Anagrams** (Hash Map) | Easy | $O(n)$ / $O(n)$ | Gunakan `Map<number, number>`, bukan plain object `{}` agar key integer tidak dikonversi ke string. |
| 2 | **Valid Anagram & Character Frequency** (`Int32Array`) | Easy | $O(n)$ / $O(1)$ | Gunakan `new Int32Array(26)` dengan `charCodeAt(i) - 97` untuk bebas alokasi object. |
| 3 | **Shortest Path in Binary Matrix** (BFS) | Medium | $O(V)$ / $O(V)$ | **Jebakan:** Jangan pakai `queue.shift()` ($O(n)$)! Gunakan `Int32Array` ring buffer atau pointer `head++`. |
| 4 | **Merge Intervals** (Sorting + Greedy) | Medium | $O(n \log n)$ / $O(n)$ | Wajib beri comparator `intervals.sort((a, b) => a[0] - b[0])`; tanpa comparator, JS mengurutkan sebagai string! |
| 5 | **Kth Largest Element** (Custom Min-Heap / Quickselect) | Medium | $O(n \log k)$ / $O(k)$ | TypeScript tidak punya Heap bawaan; bangun `MinHeap` berbasis array + `siftUp`/`siftDown`. |
| 6 | **Design Autocomplete System** (Radix Tree / Trie) | Hard | $O(L + k \log k)$ | Simpan children di `Map<string, Node>` atau array 26 slot untuk ASCII murni. |
| 7 | **Coin Change & Coin Change II** (DP 1D) | Medium | $O(n \cdot A)$ / $O(A)$ | Gunakan `Int32Array(amount + 1)` atau `Float64Array` agar inisialisasi `Infinity` cepat dan rapat. |
| 8 | **Number of Islands & Accounts Merge** (DSU) | Medium | $O(N \alpha(N))$ / $O(N)$ | Gunakan `Int32Array` untuk `parent` dan `size` dengan path halving iteratif. |
| 9 | **Cheapest Flights Within K Stops** (Bellman-Ford) | Medium | $O(K \cdot E)$ / $O(V)$ | Salin array `dist` tiap iterasi (`nextDist.set(dist)`) agar tidak memakai pembaruan dari level yang sama. |
| 10 | **Multi-Pattern Word Search** (Aho-Corasick) | Hard | $O(n + \sum |P| + z)$ | Bangun failure link dengan BFS memakai indeks `head++`, hindari `shift()`. |
| 11 | **Modular Exponentiation / Prime Check** (`bigint`) | Medium | $O(\log e)$ | Gunakan `bigint` (`0n`, `1n`) bila angka $> 2^{53} - 1$ agar bebas presisi hilang. |
| 12 | **Zero-Allocation String/CSV Scanner** (`charCodeAt`) | Medium | $O(n)$ / $O(1)$ | Hindari `str.split(',')` di hot loop; scan langsung dengan `str.charCodeAt(i)`. |

---

## Checklist cepat sebelum submit di TypeScript

- Aktifkan `strict: true` dan `noUncheckedIndexedAccess: true`; selalu tangani kasus `undefined` pada akses indeks.
- Jangan pernah memanggil `.shift()` atau `.unshift()` dalam loop besar; gunakan pointer `head` atau `Int32Array` ring buffer.
- Selalu tuliskan comparator numerik `(a, b) => a - b` pada `.sort()`.

---

← [Lampiran](README.md) · [Silabus](../SILABUS.md)
