# Modul 23 · Two pointers, sliding window & binary search on answer

> **Track:** Java (Java 25 / Maven) · **Bagian IV:** Paradigma perancangan algoritma · **Estimasi:** ±3 jam · **Prasyarat:** M04 · Deque; M10 · Pencarian biner.

Ketika fungsi predikat bersifat monoton, **Sliding Window** ($O(n)$) dan **Binary Search on Answer** ($O(n \log V)$) memangkas solusi kuadratik menjadi waktu linear atau kuasi-linear.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan syarat monotonisitas pada Sliding Window.
2. Menjaga invariant batas separuh-terbuka `[lo, hi)` pada `lowerBound` dan `upperBound`.
3. Menerapkan Parametric Search pada fungsi monoton `canShip`.

---

## 1. Invariant binary search pada ruang jawaban

```mermaid
flowchart LR
    BS["Rentang [lo, hi)"] --> CHK{"mid memenuhi predikat P(mid)?"}
    CHK -- "Ya" --> HI["hi = mid (pertahankan mid sebagai kandidat)"]
    CHK -- "Tidak" --> LO["lo = mid + 1 (buang separuh kiri)"]
```

---

## Implementasi & verifikasi

Implementasi tersedia pada project Maven mandiri [kode/pom.xml](kode/pom.xml):
- [LinearSearchAlgorithms.java](kode/src/main/java/com/handbook/dsa/m23/LinearSearchAlgorithms.java)
- [LinearSearchAlgorithmsTest.java](kode/src/test/java/com/handbook/dsa/m23/LinearSearchAlgorithmsTest.java)

```powershell
Set-Location kode
.\mvnw.cmd -B test
```

> [!IMPORTANT]
> **Di dunia nyata:** Rate limiter jendela geser, penyeimbang beban kapasitas partisi, dan pencarian biner batas rentang pada `Arrays.binarySearch` memakai pola invariant ini.

> [!WARNING]
> **Jebakan:** Sliding Window akan gagal jika array memuat angka negatif karena jumlah jendela tidak lagi monoton terhadap pergeseran pointer.

---

## Latihan

1. Berikan counterexample array dengan angka negatif di mana `longestSubarraySumAtMost` gagal.
2. Terapkan Binary Search on Answer untuk mempartisi array menjadi $K$ blok dengan jumlah maksimum terkecil.

## Ringkasan

- Sliding window linear mengandalkan sifat monoton saat batas jendela bergerak.
- Batas half-open `[lo, hi)` memberi invariant yang jelas untuk `lowerBound` dan pencarian predikat.
- Binary search on answer berlaku bila ruang kandidat terurut dan predikat feasible monoton.

**Solusi latihan:** [Lihat pembahasan](solusi/README.md).

---

← [22 · Backtracking, pruning & branch-and-bound](../22-backtracking-dan-branch-and-bound/README.md) · [Bagian IV](../README.md) · [Silabus](../../../SILABUS.md) · [24 · Meet-in-the-Middle & optimasi Divide-and-Conquer DP](../24-meet-in-the-middle-dan-dp-optimization/README.md) →
