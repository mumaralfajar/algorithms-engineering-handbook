# F08 · Metodologi pengujian invariant & benchmark empiris

> **Bagian:** 00 · Fondasi matematika & kompleksitas · **Estimasi:** ±3 jam · **Prasyarat:** F02 · Loop invariant dan F07 · Hierarki memori.

Implementasi struktur data kompleks seperti AVL Tree, Red-Black Tree, atau Dinic Max-Flow sering tampak lulus pada 5 unit test manual, lalu diam-diam merusak keseimbangan pohon pada urutan ke-37 operasi acak. Modul penutup fondasi ini menetapkan standar verifikasi empiris yang dipakai di seluruh track kode handbook: **Invariant Fuzz Testing**, **Differential Oracle Testing**, dan **Doubling Ratio Complexity Check**.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Menulis fungsi validator invariant struktural dan menjalankannya pada ribuan operasi acak dengan seed deterministik.
2. Menggunakan Differential Testing (membandingkan implementasi custom melawan oracle sederhana) untuk menjamin kebenaran fungsional.
3. Memverifikasi kompleksitas waktu Big-O secara empiris dengan Doubling Ratio Test tanpa tertipu optimasi JIT, Dead Code Elimination, atau jeda GC.

---

## 1. Pipeline verifikasi kode handbook

```mermaid
flowchart LR
    U["1. Unit Test (Boundary & Edge Case)"] --> I["2. Invariant Fuzz Test (Seed Deterministik)"]
    I --> D["3. Differential Oracle Test (vs Referensi Lambat / Stdlib)"]
    D --> B["4. Doubling Ratio Benchmark T(2n)/T(n)"]
```

1. **Invariant Fuzz Testing (Property-Based):**
   Buat method `assertInvariants()` yang memeriksa seluruh properti matematis struktur data (misalnya untuk Red-Black Tree: root hitam, tidak ada dua node merah berturutan, seluruh jalur ke nil punya black-height identik, serta kunci terurut in-order). Jalankan 5.000 operasi `insert`/`delete` acak dengan seed tetap (mis. `seed = 42`) dan panggil `assertInvariants()` setelah **setiap** operasi.
2. **Differential Testing (Oracle):**
   Bandingkan output struktur data baru Anda (misalnya Segment Tree dengan lazy propagation) melawan array brute-force $O(n)$ sederhana pada ribuan query acak. Jika hasilnya berbeda pada langkah ke-$k$, seed deterministik memungkinkan Anda langsung mereproduksi kasus terkecilnya.

---

## 2. Doubling Ratio Test untuk verifikasi kompleksitas

Untuk memverifikasi secara empiris apakah algoritma Anda benar-benar berjalan dalam kelas kompleksitas teoretisnya (dan bukan diam-diam menjadi $O(n^2)$ karena bug realloc atau hash collision), ukur waktu eksekusi rata-rata pada ukuran input $n, 2n, 4n, 8n, \dots$, lalu hitung rasio:

$$
R(n) = \frac{T(2n)}{T(n)}
$$

| Kelas Kompleksitas | Prediksi Rasio $R(n) = T(2n)/T(n)$ untuk $n$ Besar |
|---|---|
| $O(1)$ atau $O(\log n)$ | $\approx 1{,}0$ |
| $O(n)$ | $\approx 2{,}0$ |
| $O(n \log n)$ | $\approx 2{,}0 \cdot \frac{\log(2n)}{\log n} \to 2{,}0\text{–}2{,}2$ |
| $O(n^2)$ | $\approx 4{,}0$ |
| $O(n^3)$ | $\approx 8{,}0$ |

---

## 3. Menghindari bias mikrobenchmark di C#, Java, dan TypeScript

Mengukur waktu sekali dengan `Stopwatch.StartNew()` / `System.nanoTime()` / `performance.now()` di dalam loop naif hampir selalu menghasilkan angka menyesatkan akibat tiga musuh utama:

1. **JIT Warm-up:** .NET RyuJIT, JVM HotSpot C2, dan V8 TurboFan membutuhkan ratusan/ribuan pemanggilan sebelum mengompilasi kode ke machine code optimal. Selalu pisahkan fase warm-up sebelum pengukuran.
2. **Dead Code Elimination (DCE):** Jika hasil return algoritma tidak dipakai, compiler JIT dapat menghapus seluruh loop komputasi!
   - Di **C#:** Gunakan `BenchmarkDotNet` (atau konsumsi hasil ke variabel `volatile`/akumulator).
   - Di **Java:** Gunakan **JMH** dan teruskan hasil ke `Blackhole.consume(res)`.
   - Di **TypeScript/Node.js:** Akumulasikan checksum hasil dan cetak/assert setelah benchmark selesai.
3. **GC & Alokasi Heap:** Pisahkan setup input acak dari region yang diukur waktunya, dan catat jumlah alokasi byte (`MemoryDiagnoser` di .NET, GC logs di JVM, `process.memoryUsage()` di Node.js).

## Implementasi: differential test dengan seed tetap

Untuk setiap kasus acak, bangun input dari seed tetap, jalankan implementasi kandidat dan oracle sederhana, lalu bandingkan hasil serta invariant pasca-operasi. Pada KMP, bandingkan indeks pertama hasil dengan `indexOf`; tambahkan kasus kosong, pola lebih panjang dari teks, karakter berulang, dan kecocokan di ujung. Untuk benchmark, ukur operasi yang sama pada ukuran $n,2n,4n$, lakukan warm-up dan pengulangan, catat median serta hasil mentah; checksum harus dikonsumsi agar kerja tidak dihapus optimizer.

> [!IMPORTANT]
> **Di dunia nyata:** Invariant assertions yang dijalankan hanya di build debug/test (`#if DEBUG` atau `assert` JVM) adalah pengaman paling murah untuk menangkap korupsi struktur data sedini mungkin sebelum masuk production.

> [!WARNING]
> **Jebakan:** Menggunakan `Random` tanpa seed tetap (`new Random()`) pada test properti/fuzzing di CI—jika test gagal sekali, Anda tidak akan bisa mereproduksi urutan mutasi yang memicu bug tersebut secara lokal.

---

## Latihan

1. Rancang daftar invariant lengkap (`assertInvariants()`) untuk sebuah **Min-Heap berbasis array** dan sebuah **Circular Ring Buffer**.
2. Jelaskan mengapa mengukur `T(2n)/T(n)` pada $n = 10$ dan $n = 20$ tidak valid untuk menyimpulkan kelas Big-O.
3. Buat sketsa tes Differential Oracle untuk memverifikasi algoritma `KMP` string matching terhadap `String.indexOf` bawaan bahasa pada 1.000 string acak dengan pola berulang (`"ababa..."`).

Rancangan invariant, rasio, dan tes oracle: [solusi F08](solusi/solusi.md).

---

## Ringkasan

- Menggabungkan Unit Test, Invariant Fuzz Test (seed deterministik), dan Differential Oracle Test menghilangkan bug halus pada struktur data kompleks.
- Doubling Ratio $T(2n)/T(n)$ memvalidasi bahwa implementasi nyata mengikuti prediksi asimtotik teoretisnya.
- Mikrobenchmark yang valid wajib menyertakan warm-up JIT, menghindari Dead Code Elimination, dan mengisolasi alokasi input dari pengukuran.

---

← [F07 · Model komputasi RAM, hierarki memori & algoritma cache-oblivious](../F07-model-ram-dan-hierarki-memori/README.md) · [Fondasi](../README.md) · [Silabus](../../SILABUS.md)
