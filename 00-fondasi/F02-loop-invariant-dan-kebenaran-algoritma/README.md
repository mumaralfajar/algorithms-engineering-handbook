# F02 · Loop invariant & pembuktian kebenaran algoritma

> **Bagian:** 00 · Fondasi matematika & kompleksitas · **Estimasi:** ±3 jam · **Prasyarat:** F01 · Logika proposisional, induksi matematis & teknik pembuktian.

Menguji algoritma dengan beberapa contoh input dapat menemukan bug, tetapi tidak pernah bisa *membuktikan* bahwa algoritma tersebut benar untuk seluruh kemungkinan input tak terhingga. Untuk itu, ilmu komputer memakai **Loop Invariant**—suatu pernyataan logis tentang state variabel yang selalu bernilai benar sebelum, selama, dan sesudah loop berakhir.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Merumuskan Loop Invariant yang tepat dan membuktikannya lewat tiga tahap CLRS: Initialization, Maintenance, dan Termination.
2. Membuktikan kebenaran Insertion Sort dan Binary Search secara formal tanpa celah off-by-one.
3. Membuktikan terminasi loop menggunakan Variant Function yang menurun ketat.

---

## 1. Kerangka tiga tahap Loop Invariant

Loop Invariant pada dasarnya adalah induksi matematis yang diterapkan pada eksekusi iteratif:

1. **Initialization:** Invariant bernilai benar tepat sebelum iterasi pertama loop dimulai (setara Base Case induksi).
2. **Maintenance:** Jika invariant benar sebelum satu iterasi, maka ia tetap benar sebelum iterasi berikutnya (setara Inductive Step).
3. **Termination:** Ketika kondisi loop berhenti terpenuhi, invariant bersama kondisi terminasi langsung menghasilkan kebenaran spesifikasi output algoritma.

```mermaid
flowchart LR
    I["1. Initialization: Benar sebelum iterasi ke-1"] --> M["2. Maintenance: Terjaga tiap iterasi j -> j+1"]
    M --> T["3. Termination: Kondisi berhenti + Invariant => Output Benar"]
```

---

## 2. Studi kasus 1: Bukti kebenaran Insertion Sort

Pseudocode Insertion Sort untuk array $A[0 \dots n-1]$:

```text
for j = 1 to n - 1:
    key = A[j]
    i = j - 1
    while i >= 0 and A[i] > key:
        A[i + 1] = A[i]
        i = i - 1
    A[i + 1] = key
```

**Loop Invariant (outer loop):** Pada awal setiap iterasi $j$, subarray $A[0 \dots j-1]$ berisi elemen-elemen yang semula berada di $A[0 \dots j-1]$, namun kini **dalam keadaan terurut menaik**.

- **Initialization ($j = 1$):** Subarray $A[0 \dots 0]$ hanya berisi satu elemen $A[0]$, sehingga secara trivial terurut dan merupakan permutasi elemen awal $A[0]$.
- **Maintenance:** Inner `while` loop menggeser elemen $A[j-1], A[j-2], \dots$ satu posisi ke kanan selama nilainya lebih besar dari `key`, lalu menempatkan `key` pada posisi tepat sehingga $A[0 \dots j]$ terurut dan tetap berisi elemen asli $A[0 \dots j]$. Penambahan $j \leftarrow j + 1$ menjaga invariant untuk iterasi berikutnya.
- **Termination:** Loop berakhir saat $j = n$. Mengganti $j = n$ ke invariant menghasilkan: subarray $A[0 \dots n-1]$—yaitu seluruh array—berisi elemen asli dan terurut menaik. Terbukti benar. $\blacksquare$

---

## 3. Studi kasus 2: Binary Search & Variant Function

Bug paling terkenal dalam implementasi Binary Search adalah infinite loop akibat pembulatan `mid` dan integer overflow `(lo + hi) / 2`. Berikut versi aman:

```text
lo = 0, hi = n - 1
while lo <= hi:
    mid = lo + (hi - lo) / 2   // pembagian bulat ke bawah
    if A[mid] == target: return mid
    else if A[mid] < target: lo = mid + 1
    else: hi = mid - 1
return -1
```

**Loop Invariant:** Jika `target` ada di dalam array terurut $A[0 \dots n-1]$, maka `target` pasti berada di subarray $A[lo \dots hi]$.

- **Initialization:** Awalnya $lo = 0$ dan $hi = n - 1$, sehingga rentang mencakup seluruh array $A[0 \dots n-1]$.
- **Maintenance:** Karena $A$ terurut:
  - Jika $A[mid] < target$, maka semua elemen di $A[lo \dots mid]$ bernilai $< target$, sehingga `target` hanya mungkin berada di $A[mid + 1 \dots hi]$. Mengubah $lo = mid + 1$ mempertahankan invariant.
  - Jika $A[mid] > target$, simetris `target` hanya mungkin berada di $A[lo \dots mid - 1]$. Mengubah $hi = mid - 1$ mempertahankan invariant.
- **Termination & Variant Function:** Definisikan fungsi varian panjang interval $V = hi - lo + 1$. Pada setiap iterasi yang tidak langsung `return mid`, salah satu ujung bergerak melewati `mid`: $V$ berkurang setidaknya $1$ (bahkan minimal setengahnya). Karena $V \in \mathbb{Z}$ dan loop berhenti saat $lo > hi$ ($V \le 0$), loop **pasti berhenti**. Jika keluar dari loop tanpa return, interval $A[lo \dots hi]$ kosong sehingga menurut invariant, `target` tidak ada di $A$.

## Implementasi: `lower_bound` dan verifikasi batas

Pseudocode interval setengah terbuka menjaga dua kasus batas tanpa sentinel:

```text
lower_bound(A, x):
    lo = 0; hi = length(A)
    while lo < hi:
        mid = lo + floor((hi - lo) / 2)
        if A[mid] < x: lo = mid + 1
        else: hi = mid
    return lo
```

Invariant: semua indeks $i < lo$ memiliki $A[i] < x$, dan semua indeks $i \ge hi$ memiliki $A[i] \ge x$. Setiap iterasi mempertahankan dua klaim dan memperkecil varian $hi-lo$; saat nol, `lo` adalah indeks pertama yang memenuhi batas atau `length(A)`. Uji tabel minimal mencakup array kosong, nilai di bawah/di atas rentang, duplikat, dan nilai yang tepat ada di array.

> [!IMPORTANT]
> **Di dunia nyata:** Ketika menulis binary search untuk batas bawah (`lower_bound`) atau binary search on answer, menuliskan Loop Invariant di komentar kode (misalnya "kandidat valid selalu di $[lo, hi]$, atau $hi$ selalu valid dan $lo$ selalu tidak valid") langsung menghilangkan 99% bug off-by-one.

> [!WARNING]
> **Jebakan:** Menggunakan interval tertutup $[lo, hi]$ namun memperbarui `lo = mid` atau `hi = mid` tanpa memajukan indeks—ketika $hi = lo + 1$ atau $lo = hi$, nilai $mid$ tidak berubah sehingga loop berputar selamanya (Variant Function gagal berkurang ketat).

---

## Latihan

1. Rumuskan Loop Invariant untuk algoritma **Selection Sort** dan buktikan ketiga tahapnya (Initialization, Maintenance, Termination).
2. Tulis versi `lower_bound` Binary Search (mencari indeks terkecil $i$ dengan $A[i] \ge target$) menggunakan interval setengah terbuka $[lo, hi)$, lalu buktikan terminasinya memakai Variant Function.
3. Rumuskan Loop Invariant untuk membalik (reverse) array in-place dengan dua pointer `left` dan `right`.

Solusi lengkap dengan bukti tiga tahap: [solusi F02](solusi/solusi.md).

---

## Ringkasan

- Kebenaran parsial (partial correctness) dibuktikan melalui Initialization, Maintenance, dan Termination pada Loop Invariant.
- Kebenaran total (total correctness) menuntut bukti terminasi tambahan menggunakan Variant Function bilangan bulat yang menurun ketat menuju batas bawah.
- Perhatikan kesesuaian tipe interval ($[lo, hi]$ vs $[lo, hi)$) dengan pembaruan batas agar tidak terjadi infinite loop.

---

← [F01 · Logika proposisional, induksi matematis & teknik pembuktian](../F01-logika-induksi-dan-teknik-pembuktian/README.md) · [Fondasi](../README.md) · [Silabus](../../SILABUS.md) · [F03 · Notasi asimtotik (O, Omega, Theta, o, omega) & pertumbuhan fungsi](../F03-notasi-asimtotik-dan-pertumbuhan-fungsi/README.md) →
