# Modul 23 · Two pointers, sliding window & binary search on answer

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian IV:** Paradigma perancangan algoritma · **Estimasi:** ±3 jam · **Status:** Selesai
> **Prasyarat:** M01 (array) dan M07 (pencarian terurut).

Two pointers dan sliding window memangkas iterasi subarray bersarang $O(n^2)$ menjadi $O(n)$ ketika fungsi evaluasi bersifat monoton terhadap perluasan jendela. Sementara itu, Binary Search on Answer mengubah masalah optimasi menjadi serangkaian uji kelayakan (decision problem) pada fungsi predikat monoton $P(x)$.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Membuktikan syarat monotonisitas sliding window dan kompleksitas amortisasi $O(n)$ dari dua pointer searah.
2. Menulis `lowerBound` dan `upperBound` tanpa bug off-by-one menggunakan invariant interval setengah terbuka $[lo, hi)$.
3. Merumuskan Binary Search on Answer (Parametric Search) untuk mencari nilai minimum yang memenuhi predikat monoton.

---

## Pembuktian monotonisitas & invariant `[lo, hi)`

### 1. Mengapa Sliding Window berjalan dalam $O(n)$?

Misalkan seluruh elemen $a_i \ge 0$. Saat pointer kanan `right` bergeser maju, jumlah jendela `windowSum` tidak pernah mengecil. Begitu `windowSum > maxSum`, kita memajukan `left` hingga `windowSum <= maxSum`. Karena `left` dan `right` hanya pernah bergerak maju dari $0$ ke $n$, total pergeseran kedua pointer maksimal $2n$, sehingga waktu totalnya adalah $\Theta(n)$.

### 2. Invariant Binary Search `[lo, hi)`

Dengan menjaga ruang kandidat di interval setengah terbuka $[lo, hi)$:

- Semua indeks $< lo$ pasti tidak memenuhi syarat (misalnya `< target`).
- Semua indeks $\ge hi$ pasti memenuhi syarat (misalnya $\ge target$).
- Kondisi berhenti `lo === hi` menjamin `lo` adalah batas transisi pertama.

```mermaid
flowchart TD
    M{"Apakah fungsi predikat f(x) bersifat monoton terhadap x?"}
    M -- "Ya" --> BS["Terapkan Binary Search [lo, hi) pada ruang jawaban"]
    M -- "Tidak" --> SW{"Apakah perluasan jendela selalu memperbesar atau tetap?"}
    SW -- "Ya" --> WIN["Terapkan Sliding Window O(n) dua pointer"]
    SW -- "Tidak" --> ALT["Gunakan Prefix Sum + Monotonic Deque atau Hash Map"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Rate limiter sliding window di API gateway, pencarian indeks pada B+Tree dan inverted index (mencari batas `docId`), serta alokasi kapasitas partisi kerja terdistribusi semuanya memakai kombinasi teknik ini.

> [!WARNING]
> **Jebakan:** Jika array mengandung bilangan negatif, menggeser `left` tidak lagi menjamin `windowSum` mengecil secara monoton, sehingga sliding window menjadi salah. Dalam kasus tersebut, gunakan prefix sum dengan Monotonic Deque atau Hash Map. Selain itu, selalu tulis `lo + ((hi - lo) >>> 1)` untuk menghindari overflow bit pada indeks besar.

---

## Implementasi & kompleksitas

Implementasi tersedia di [kode/src/linearSearch.ts](kode/src/linearSearch.ts) dan diuji pada [kode/tests/linearSearch.test.ts](kode/tests/linearSearch.test.ts).

| Fungsi | Teknik | Kompleksitas |
|---|---|---|
| `longestSubarraySumAtMost` | Sliding Window dua pointer | $\Theta(n)$ |
| `lowerBound` & `upperBound` | Binary search $[lo, hi)$ | $O(\log n)$ |
| `minCapacityToShipWithinDays` | Parametric Search | $O(n \log(\sum w))$ |

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

---

## Ringkasan

- Sliding window hanya sah jika menambah/mengurangi elemen di ujung jendela mengubah status validitas secara monoton.
- Interval setengah terbuka $[lo, hi)$ dengan loop `while (lo < hi)` menghilangkan kebutuhan kasus khusus panjang 1 atau 2.
- Binary Search on Answer memisahkan dua hal: menentukan rentang jawaban $[lo, hi]$ yang pasti memuat solusi optimal dan menulis fungsi `isFeasible(mid)` yang bersih.

---

## Latihan

> Pembahasan lengkap: [solusi latihan](solusi/README.md).

1. Untuk bobot paket `[3, 2, 2, 4, 1]` dan batas 3 hari, tentukan kapasitas kapal minimum. Tulis predikat `isFeasible(C)` dan tunjukkan mengapa predikat tersebut monoton.
2. Untuk array `[2, -1, 2]`, target jumlah paling banyak 2, tunjukkan mengapa aturan sliding window berbasis jumlah nonnegatif tidak berlaku, dan sebutkan struktur alternatif yang sesuai.

← [22 · Backtracking, pruning & branch-and-bound](../22-backtracking-dan-branch-and-bound/README.md) · [Bagian IV](../README.md) · [Silabus](../../../SILABUS.md) · [24 · Meet-in-the-Middle & optimasi Divide-and-Conquer DP](../24-meet-in-the-middle-dan-dp-optimization/README.md) →
