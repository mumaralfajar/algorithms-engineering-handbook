# Modul 23 · Two pointers, sliding window & binary search on answer

> **Track:** C# (C# 14 / .NET 10) · **Bagian IV:** Paradigma perancangan algoritma · **Estimasi:** ±3 jam · **Prasyarat:** Modul 22 (konsep dan implementasi sebelumnya pada track ini).

Ketika fungsi predikat atau agregat pada array bersifat monoton, dua teknik sederhana namun sangat bertenaga—**Sliding Window / Two Pointers** ($O(n)$) dan **Binary Search on Answer / Parametric Search** ($O(n \log V)$)—mampu memangkas solusi naif $\Theta(n^2)$ menjadi waktu linear atau kuasi-linear tanpa struktur data tambahan.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan syarat monotonisitas agar Sliding Window aman menggeser pointer `left` tanpa mundur.
2. Menjaga invariant batas separuh-terbuka `[lo, hi)` pada `LowerBound` dan `UpperBound` bebas infinite loop.
3. Menerapkan Parametric Search pada ruang jawaban monoton untuk persoalan optimasi `MinMax`.

---

## 1. Monotonisitas sliding window & invariant binary search

Pada `LongestSubarraySumAtMost`, karena seluruh elemen $\ge 0$, memperluas `right` tidak pernah menurunkan jumlah jendela dan menggeser `left` tidak pernah menaikkannya. Karena `left` dan `right` masing-masing bergerak paling banyak $n$ kali ke kanan, total operasi adalah $\Theta(n)$.

Pada `LowerBound` / `UpperBound` dan **Binary Search on Answer**, kita menjaga invariant bahwa jawaban selalu berada di dalam rentang separuh-terbuka `[lo, hi)` (atau `[lo, hi]` dengan `mid = lo + ((hi - lo) >>> 1)` sehingga jarak `hi - lo` menyusut ketat di setiap iterasi).

```mermaid
flowchart LR
    BS["Rentang [lo, hi)"] --> CHK{"mid memenuhi predikat P(mid)?"}
    CHK -- "Ya" --> HI["hi = mid (pertahankan mid sebagai kandidat)"]
    CHK -- "Tidak" --> LO["lo = mid + 1 (buang separuh kiri)"]
```

---

## Implementasi & verifikasi

Implementasi tersedia pada project mandiri [kode/LinearSearchLab.slnx](kode/LinearSearchLab.slnx):
- [kode/src/LinearSearchLab/LinearSearchAlgorithms.cs](kode/src/LinearSearchLab/LinearSearchAlgorithms.cs): `LongestSubarraySumAtMost`, `LowerBound`, `UpperBound`, dan `MinCapacityToShipWithinDays`.
- [kode/tests/LinearSearchLab.Tests/LinearSearchTests.cs](kode/tests/LinearSearchLab.Tests/LinearSearchTests.cs): differential oracle Sliding Window vs brute-force $O(n^2)$ serta uji batas Binary Search.

```powershell
Set-Location kode
dotnet test -c Release
```

> [!IMPORTANT]
> **Di dunia nyata:** Rate limiter jendela geser, pencari offset halaman SSTable pada Storage Engine (`SstPageBlock.TryLookup`), dan penyeimbang beban (load balancer) pembagi kapasitas shard memakai kombinasi Binary Search dan Two Pointers.

> [!WARNING]
> **Jebakan:** Menggunakan Sliding Window pada array yang memuat bilangan negatif akan merusak sifat monotonisitas jumlah jendela dan menghasilkan jawaban salah; pada kasus bilangan negatif, gunakan Prefix Sum + Monotonic Deque atau Hash Map.

---

## Latihan

[Pembahasan dan solusi bekerja](solusi/README.md).

1. Buktikan bahwa jika `nums` mengandung elemen negatif, `LongestSubarraySumAtMost` bisa melewatkan sub-array valid saat `left` digeser terlalu jauh.
2. Terapkan Binary Search on Answer untuk membagi array menjadi $K$ sub-array dengan jumlah maksimum sekecil mungkin.

## Ringkasan

- Sliding window linear bergantung pada monotonisitas: memperluas dan menyusutkan jendela harus mengubah constraint dalam arah yang dapat diprediksi.
- Elemen negatif merusak monotonisitas jumlah, sehingga two pointers biasa tidak menyelesaikan longest subarray sum-at-most secara umum.
- Binary search on answer memerlukan predicate feasible yang monoton, batas jawaban benar, dan pengecekan feasibility yang tepat.
- Untuk membagi array nonnegatif menjadi paling banyak $K$ segmen, greedy scan menguji apakah batas maksimum kandidat cukup.

---

← [22 · Backtracking, pruning & branch-and-bound](../22-backtracking-dan-branch-and-bound/README.md) · [Bagian IV](../README.md) · [Silabus](../../../SILABUS.md) · [24 · Meet-in-the-Middle & optimasi Divide-and-Conquer DP](../24-meet-in-the-middle-dan-dp-optimization/README.md) →
