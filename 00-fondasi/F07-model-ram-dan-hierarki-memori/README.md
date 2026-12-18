# F07 · Model komputasi RAM, hierarki memori & algoritma cache-oblivious

> **Bagian:** 00 · Fondasi matematika & kompleksitas · **Estimasi:** ±3 jam · **Prasyarat:** F03 · Notasi asimtotik.

Dalam analisis klasik CLRS, kita mengasumsikan setiap akses memori memakan biaya seragam $O(1)$. Pada perangkat keras modern, asumsi tersebut bisa meleset hingga 100 kali lipat antara akses cache L1 dan RAM utama, atau 100.000 kali lipat dibanding NVMe SSD. Modul ini menjembatani teori Word-RAM, External Memory Model (DAM), dan algoritma cache-oblivious agar Anda memahami mengapa algoritma ber-Big-O sama bisa berbeda kecepatan secara ekstrem.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Menjelaskan asumsi Word-RAM ($w = \Omega(\log n)$) dan batasannya pada hierarki memori modern.
2. Menghitung jumlah block transfer pada External Memory Model (DAM) dengan parameter $M$ dan $B$.
3. Menjelaskan alasan di balik cache-friendly layout (Array vs Linked List, B+Tree) dan prinsip algoritma cache-oblivious.

---

## 1. Model Word-RAM vs realitas hierarki memori

Pada **Word-RAM Model**, memori dimodelkan sebagai array raksasa dari word berukuran $w \ge \log_2 n$ bit, dan operasi aritmetika, logika, serta baca/tulis satu word dianggap $O(1)$. Namun di CPU nyata, kecepatan akses sangat bergantung pada jarak fisiknya:

```mermaid
flowchart TD
    CPU["CPU Registers (~0.3 ns)"] --> L1["L1 Cache (~1 ns, 32-64 KB)"]
    L1 --> L2["L2 Cache (~4 ns, 256 KB-1 MB)"]
    L2 --> L3["L3 Cache (~15 ns, 8-64 MB)"]
    L3 --> RAM["Main Memory DRAM (~90 ns, GB)"]
    RAM --> SSD["NVMe SSD (~80 us, TB)"]
```

CPU tidak pernah membaca 1 byte dari RAM sendirian—ia menarik satu **cache line** utuh (umumnya **64 byte**).
- **Spatial Locality:** Jika elemen berada bersebelahan dalam memori kontigu (array / `Span<T>` / `Float64Array`), satu cache miss memuat 8 hingga 16 elemen sekaligus ke L1!
- **Pointer Chasing:** Pada Linked List atau object graph yang tersebar acak di heap, setiap pointer `next` berisiko memicu cache miss ~90 ns baru. Akibatnya, iterasi sequential array $O(n)$ sering mengalahkan skip/linked structure pada ukuran data menengah meski secara teori sama-sama $O(n)$.

---

## 2. External Memory Model (Disk Access Model / DAM)

Ketika dataset melampaui kapasitas RAM ($N \gg M$), bottleneck berpindah dari instruksi CPU ke jumlah **block transfer (I/O)** antara RAM (kapasitas $M$) dan disk (ukuran blok/halaman $B$):

- **Sequential Scan:** $\Theta\!\left(\frac{N}{B}\right)$ I/O — sangat murah karena tiap blok membawa $B$ item sekaligus.
- **External Sorting / B-Tree:** $\Theta\!\left(\frac{N}{B} \log_{M/B} \frac{N}{B}\right)$ I/O dan pencarian $\Theta(\log_B N)$ I/O.

Inilah alasan matematis mengapa database memakai **B+Tree** berderajat ribuan (menyimpan ratusan key per page 4–16 KB) alih-alih Red-Black Tree biner: tinggi pohon turun dari $\log_2(10^9) \approx 30$ pointer chase menjadi hanya $\log_{500}(10^9) \approx 3$–$4$ page reads!

---

## 3. Pengantar algoritma Cache-Oblivious

Algoritma cache-aware mengatur ukuran blok secara eksplisit (misalnya loop tiling $64 \times 64$ sesuai ukuran cache L1 mesin tertentu). Sebaliknya, algoritma **cache-oblivious** tidak mengetahui nilai $B$ maupun $M$, namun tetap mencapai batas I/O optimal di **seluruh level hierarki memori sekaligus** (L1, L2, L3, RAM, dan disk) melalui rekursi divide-and-conquer.

Contoh klasiknya adalah **Recursive Blocked Matrix Transpose**: membagi matriks $n \times n$ menjadi empat submatriks $(n/2) \times (n/2)$ secara rekursif hingga ukuran submatriks otomatis muat di dalam cache L1/L2, mencapai biaya $\Theta(n^2 / B)$ cache misses tanpa konstanta tuning perangkat keras.

## Implementasi: menghitung transfer blok

Pada model DAM, scan array $N$ elemen memakai $\Theta(N/B)$ transfer setelah blok pertama dibaca. Pencarian biner biasa memerlukan $O(\log N)$ akses yang masing-masing dapat menyentuh blok berbeda; B+Tree ber-fanout $\Theta(B)$ menurunkan tinggi menjadi $\Theta(\log_B N)$. Dengan $N=10^9$ dan fanout 256, tinggi adalah sekitar empat tingkat karena $256^4=2^{32}>10^9$ (jumlah page yang dikunjungi bergantung apakah root dihitung). Contoh ini menegaskan bahwa biaya I/O berbeda dari jumlah operasi RAM.

> [!IMPORTANT]
> **Di dunia nyata:** Constant factor yang berasal dari cache miss sering jauh lebih dominan daripada perbedaan kelas logaritmik kecil. Array datar (Compressed Sparse Row untuk graf, d-ary heap ber-cabang 4, atau open-addressing hash table linear probing) hampir selalu mengungguli struktur berbasis pointer di CPU modern.

> [!WARNING]
> **Jebakan:** Mengukur algoritma pada array kecil $n = 1.000$ yang muat di L1/L2 cache lalu mengasumsikan kecepatannya akan skalabel linear saat $n = 10^8$ dan keluar dari L3 cache menuju DRAM bandwidth bottleneck.

---

## Latihan

1. Hitung berapa banyak cache line (64 byte) yang dibutuhkan untuk menyimpan array berisi 1.000 `int` (4 byte) berurutan dibandingkan 1.000 node Linked List (masing-masing 8 byte data + 8 byte pointer + 16 byte object header yang tersebar di heap).
2. Jelaskan mengapa Binary Search pada array terurut berukuran gigabyte memiliki spatial locality yang buruk pada langkah awal, dan bagaimana Eytzinger layout (BFS order di array) memperbaikinya.
3. Hitung jumlah page read maksimum pada B+Tree dengan $N = 10^9$ kunci dan fanout efektif $B = 256$.

Rincian perhitungan memori dan page: [solusi F07](solusi/solusi.md).

---

## Ringkasan

- Word-RAM mengasumsikan akses memori $O(1)$, tetapi latensi nyata berbeda ~100x antara L1 cache dan DRAM.
- Cache line (64 byte) membuat array kontigu memiliki spatial locality jauh lebih tinggi dibanding pointer chasing.
- External Memory Model ($\Theta(\log_B N)$) menjelaskan keunggulan B+Tree, sedangkan algoritma cache-oblivious mencapai efisiensi I/O tanpa perlu mengetahui ukuran $B$ atau $M$.

---

← [F06 · Amortized analysis (Aggregate, Accounting & Potential Method)](../F06-amortized-analysis/README.md) · [Fondasi](../README.md) · [Silabus](../../SILABUS.md) · [F08 · Metodologi pengujian invariant & benchmark empiris](../F08-pengujian-invariant-dan-benchmark-empiris/README.md) →
