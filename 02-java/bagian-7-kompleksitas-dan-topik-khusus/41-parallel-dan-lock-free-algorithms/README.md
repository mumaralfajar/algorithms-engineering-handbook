# Modul 41 · Algoritma paralel (Work-Span) & struktur data lock-free

> **Track:** Java (Java 25 / Maven) · **Bagian VII:** Teori kompleksitas & optimasi runtime · **Estimasi:** ±4 jam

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
> **Di dunia nyata:** `ConcurrentLinkedQueue`, `ForkJoinPool`, dan LMAX Disruptor di ekosistem Java memanfaatkan CAS (`VarHandle` / `AtomicReference`) dan work-stealing deque untuk mencapai latensi sub-mikrodetik pada sistem multi-core.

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

← [40 · Randomized (Las Vegas vs Monte Carlo) & online algorithms](../40-randomized-dan-online-algorithms/README.md) · [Bagian VII](../README.md) · [Silabus](../../../SILABUS.md) · [42 · Optimasi JVM: JMH microbenchmark, Escape Analysis & Vector API](../42-optimasi-jvm-jmh-dan-memory-layout/README.md) →
