# Modul 41 · Algoritma paralel (Work-Span) & struktur data lock-free

> **Track:** Java (Java 25 / Maven) · **Bagian VII:** Teori kompleksitas & optimasi runtime · **Estimasi:** ±4 jam
> **Prasyarat:** M02 (amortized dynamic array), M09 (heap/rekursi), concurrency dasar, dan Java Memory Model.

Modul ini memformalkan kinerja algoritma paralel menggunakan **Work-Span DAG model** dan **Brent's Theorem**, mengimplementasikan **Parallel Merge Sort** di atas `ForkJoinPool`, serta membangun struktur data **lock-free** klasik (**Treiber Stack**) menggunakan operasi atomik Compare-And-Swap (`AtomicReference`).

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Menghitung **Work ($T_1$)**, **Span ($T_\infty$)**, dan batas eksekusi $p$-prosesor melalui Hukum Brent.
2. Mengimplementasikan `RecursiveAction` pada `ForkJoinPool` dengan sequential threshold yang tepat.
3. Membangun **Treiber Lock-Free Stack** berbasis `AtomicReference.compareAndSet` dan membuktikan sifat linearizability-nya.
4. Menjelaskan masalah **ABA** pada operasi CAS dan cara memitigasinya di JVM.

---

## Fondasi teori & pembuktian

### 1. Model DAG Work-Span & Hukum Brent

Komputasi paralel dimodelkan sebagai DAG tugas dengan dua metrik utama:

- **Work ($T_1$):** Total waktu eksekusi pada $1$ prosesor (jumlah seluruh simpul DAG).
- **Span / Critical Path ($T_\infty$):** Jalur terpanjang pada DAG (waktu eksekusi dengan prosesor tak terbatas).

**Hukum Brent (Brent's Theorem):** Penjadwal work-stealing yang rakus pada $p$ prosesor menjamin waktu eksekusi $T_p$:
$$\max\left(\frac{T_1}{p}, T_\infty\right) \le T_p \le \frac{T_1}{p} + T_\infty$$

Untuk Parallel Merge Sort dengan merge sekuensial: $T_1(n) = \Theta(n \log n)$ dan $T_\infty(n) = \Theta(n)$ (atau $\Theta(\log^3 n)$ jika langkah merge juga diparalelkan). Dengan `ForkJoinPool` work-stealing deque, overhead spawning ditekan memakai sequential cutoff `threshold`.

### 2. CAS & Treiber Lock-Free Stack

Berbeda dengan mutex (`synchronized` / `ReentrantLock`) yang rentan deadlock dan priority inversion, struktur data **lock-free** menjamin setidaknya satu thread selalu membuat kemajuan dalam jumlah langkah terbatas:

1. Baca pointer `currentHead = head.get()`.
2. Siapkan simpul baru `newHead = new Node<>(value, currentHead)`.
3. Eksekusi `head.compareAndSet(currentHead, newHead)`; jika gagal karena thread lain menyela, ulangi loop tanpa blokir OS.

```mermaid
flowchart TD
    S["Baca currentHead = head.get()"] --> C{"head.compareAndSet(currentHead, newHead) sukses?"}
    C -->|Ya| OK["Operasi linearizable selesai"]
    C -->|Tidak| S
```

> [!IMPORTANT]
> **Di dunia nyata:** `ConcurrentLinkedQueue` dan `ForkJoinPool` tersedia dalam Java; [`ConcurrentLinkedQueue`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/ConcurrentLinkedQueue.html) mendokumentasikan thread-safe nonblocking queue, sedangkan [`ForkJoinPool`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/concurrent/ForkJoinPool.html) menggunakan work-stealing. Latensi yang dicapai oleh sistem seperti LMAX Disruptor bergantung pada workload, hardware, JVM dan metodologi benchmark—“sub-mikrodetik” bukan jaminan API.

> [!WARNING]
> **Jebakan:** Pada bahasa dengan manajemen memori manual (C/C++), Treiber Stack rentan terhadap **ABA problem** dan use-after-free. Di JVM, Garbage Collector mencegah alamat memori didaur ulang selama referensi masih hidup, namun untuk struktur berbasis indeks atau reuse node tetap diperlukan `AtomicStampedReference`.

---

## Implementasi & pengujian (Java 25)

Project mandiri modul ini berada di [kode/pom.xml](kode/pom.xml):

- [ParallelAndLockFree.java](kode/src/main/java/com/handbook/dsa/parallel/ParallelAndLockFree.java): `parallelMergeSort` (berbasis `ForkJoinPool` dan `RecursiveAction`) serta `TreiberStack<T>`.
- [ParallelAndLockFreeTest.java](kode/src/test/java/com/handbook/dsa/parallel/ParallelAndLockFreeTest.java): uji diferensial 50.000 elemen vs `Arrays.sort` serta stress test multi-thread 8 worker pada `TreiberStack` memverifikasi nol elemen hilang.

```powershell
Set-Location kode
.\mvnw.cmd -B test
```

---

## Bukti dan analisis

**Work-span.** Untuk DAG komputasi dengan work `T₁` dan span `T∞`, setiap prosesor melakukan paling banyak satu unit kerja per langkah dan jalur kritis memerlukan sedikitnya `T∞`; maka `T_P≥max(T₁/P,T∞)`. Hukum Brent memberi jadwal dengan `T_P≤T₁/P+T∞` (hingga faktor konstanta model). Memperbanyak thread tidak mengatasi span, sinkronisasi, atau bandwidth.

**Linearizability Treiber.** Push linearizes pada CAS sukses yang mengubah head menjadi node baru; pop linearizes pada CAS sukses head ke successor. CAS gagal berarti perubahan bersaing sehingga operasi membaca ulang. Namun correctness CAS pointer tidak otomatis mencegah ABA: nilai head dapat berubah A→B→A dan CAS mengira tidak ada perubahan. Tag/version atau strategi reclamation diperlukan dalam implementasi yang rentan.

## Latihan

Untuk DAG dengan 16 operasi independen lalu rantai 4 operasi, hitung work, span dan batas bawah `T₄`; tentukan bound Brent. Untuk stack Treiber, gambarkan interleaving push/pop yang menimbulkan ABA dan jelaskan mengapa CAS biasa tidak mendeteksinya.

**Praktik:** bandingkan hasil parallel merge sort dengan `Arrays.sort` untuk seed tetap dan ukuran bertambah; uji task threshold. Uji struktur lock-free dengan banyak producer/consumer menggunakan pemeriksaan tidak kehilangan/duplikasi elemen, bukan asumsi urutan.

**Rujukan runtime:** semantik memory ordering [`VarHandle`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/invoke/VarHandle.html) menentukan jaminan visibility/ordering; jangan menyimpulkan jaminan dari CAS saja.

Solusi dan interleaving lengkap: [solusi modul 41](solusi/README.md).

## Ringkasan

- Work memberi batas total kerja; span memberi batas speedup dan latency kritis.
- CAS operation memerlukan titik linearization dan jaminan Java Memory Model yang tepat.
- CAS saja tidak mengatasi ABA atau lifecycle/reclamation node.

---

← [40 · Randomized (Las Vegas vs Monte Carlo) & online algorithms](../40-randomized-dan-online-algorithms/README.md) · [Bagian VII](../README.md) · [Silabus](../../../SILABUS.md) · [42 · Optimasi JVM: JMH microbenchmark, Escape Analysis & Vector API](../42-optimasi-jvm-jmh-dan-memory-layout/README.md) →
