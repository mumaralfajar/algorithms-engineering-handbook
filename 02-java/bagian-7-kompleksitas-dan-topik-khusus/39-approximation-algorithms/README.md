# Modul 39 · Approximation algorithms, rasio aproksimasi & FPTAS

> **Track:** Java (Java 25 / Maven) · **Bagian VII:** Teori kompleksitas & optimasi runtime · **Estimasi:** ±4 jam
> **Prasyarat:** M21 (greedy), M19 (dynamic programming), dan definisi rasio aproksimasi.

Ketika masalah optimasi bersifat NP-Hard dan $\text{P} \neq \text{NP}$, kita tidak dapat mengharapkan solusi eksak dalam waktu polinomial untuk semua masukan. Modul ini membahas **approximation algorithm** yang berjalan dalam waktu polinomial dengan **jaminan rasio aproksimasi matematis** ($\rho$-approximation) serta **FPTAS** (Fully Polynomial-Time Approximation Scheme).

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Membuktikan jaminan rasio $2$-approximation untuk **Vertex Cover** melalui batas bawah maximal matching.
2. Membuktikan jaminan rasio $2$-approximation untuk **Metric TSP** menggunakan MST dan ketaksamaan segitiga.
3. Memahami peningkatan rasio ke $1.5$-approximation pada algoritma **Christofides**.
4. Mengimplementasikan **FPTAS** untuk 0/1 Knapsack dengan parameter galat $\epsilon \in (0, 1)$ dalam waktu $O(n^3 / \epsilon)$ di Java 25.

---

## Fondasi teori & pembuktian

### 1. Vertex Cover 2-Approximation

Algoritma memilih sisi $(u, v)$ yang belum tercakup lalu memasukkan **kedua** ujungnya $u$ dan $v$ ke himpunan cover $C$. Himpunan sisi yang dipilih membentuk **maximal matching** $M$.

- Karena tidak ada dua sisi di $M$ yang berbagi simpul, setiap vertex cover optimal $C^*$ wajib memilih minimal satu simpul dari setiap sisi $e \in M$. Maka $\text{OPT} = |C^*| \ge |M|$.
- Algoritma kita mengambil 2 simpul per sisi di $M$, sehingga $|C| = 2|M| \le 2 \cdot \text{OPT}$.

### 2. Metric TSP 2-Approximation & Christofides 1.5-Approx

Jika jarak memenuhi **ketaksamaan segitiga** ($d(u, w) \le d(u, v) + d(v, w)$):

1. Hitung Minimum Spanning Tree $T$ dari graf lengkap $G$. Karena menghapus satu sisi dari tur optimal menghasilkan spanning tree, maka $w(T) \le \text{OPT}$.
2. Lakukan penelusuran preorder DFS pada $T$ (setiap sisi MST dilewati dua kali: $2 \cdot w(T)$), lalu lakukan shortcutting melewati simpul yang sudah dikunjungi.
3. Berkat ketaksamaan segitiga, shortcutting tidak pernah menambah biaya: $\text{cost}(\text{Tour}) \le 2 \cdot w(T) \le 2 \cdot \text{OPT}$.

Algoritma **Christofides** memperbaiki rasio menjadi $1.5 \cdot \text{OPT}$ dengan hanya menggandakan simpul berderajat ganjil di $T$ menggunakan Minimum Weight Perfect Matching (biaya $\le 0.5 \cdot \text{OPT}$), lalu mengambil Eulerian tour dan shortcutting.

```mermaid
flowchart TD
    Q1{"Apakah graf memenuhi ketaksamaan segitiga?"} -->|Tidak| R1["Tidak ada aproksimasi polinomial rasio konstan (kecuali P = NP)"]
    Q1 -->|Ya| Q2{"Perlu rasio <= 1.5 dari OPT?"}
    Q2 -->|Tidak| R2["Gunakan MST Preorder Walk (2-Approx)"]
    Q2 -->|Ya| R3["Gunakan Christofides: MST + Odd Matching (1.5-Approx)"]
```

### 3. FPTAS untuk 0/1 Knapsack

DP Knapsack terindeks nilai berjalan dalam waktu $O(n \sum v_i)$. Dengan faktor skala $K = \frac{\epsilon \cdot v_{\max}}{n}$ dan nilai baru $v'_i = \lfloor v_i / K \rfloor$, kompleksitas waktu menjadi $O(n^3 / \epsilon)$ (polinomial terhadap $n$ dan $1/\epsilon$) dengan jaminan:
$$\text{val}(S_{\text{approx}}) \ge (1 - \epsilon) \cdot \text{OPT}$$

> [!IMPORTANT]
> **Di dunia nyata:** Layanan logistik dan penjadwalan rute kendaraan (VRP) menggunakan tur 2-Approx / Christofides sebagai solusi awal yang cepat lalu memperbaikinya dengan local search seperti 2-Opt atau Lin-Kernighan.

> [!WARNING]
> **Jebakan:** Jaminan rasio $2$-approximation untuk Metric TSP **runtuh total** apabila biaya jarak tidak simetris atau melanggar ketaksamaan segitiga.

---

## Implementasi & pengujian (Java 25)

Project mandiri modul ini berada di [kode/pom.xml](kode/pom.xml):

- [ApproximationAlgorithms.java](kode/src/main/java/com/handbook/dsa/approximation/ApproximationAlgorithms.java): `vertexCover2Approx`, `metricTsp2Approx`, dan `knapsackFptas`.
- [ApproximationAlgorithmsTest.java](kode/src/test/java/com/handbook/dsa/approximation/ApproximationAlgorithmsTest.java): pengujian diferensial terhadap oracle eksak (brute-force Vertex Cover, Held-Karp TSP, dan DP Knapsack).

```powershell
Set-Location kode
.\mvnw.cmd -B test
```

---

## Bukti dan analisis

**Vertex Cover 2-approximation.** Selama masih ada edge tak tertutup, pilih edge `(u,v)` dan tambahkan kedua endpoint. Edge yang dipilih membentuk matching karena endpoint berikutnya sudah tertutup dan edge itu tidak akan dipilih kembali. Setiap vertex cover optimal harus mengambil setidaknya satu endpoint dari setiap edge matching; jadi `|C*| ≥ |M|`. Algoritma memilih tepat `2|M|` vertex, maka `|C|≤2|C*|`.

**Knapsack FPTAS.** Skala nilai menggunakan `K=ε·Vmax/n` dan `v'i=floor(vi/K)`. Solusi optimal kehilangan kurang dari `nK=εVmax≤εOPT`; DP atas nilai-ter-skala mengembalikan solusi feasible dengan nilai setidaknya `(1−ε)OPT`. Klaim runtime bergantung pada representasi dan rentang nilai skala; hitung batas array sebelum alokasi.

## Latihan

Untuk edge `{ab,bc,cd}`, jalankan algoritma cover 2-approx dengan pilihan pertama `bc`; bandingkan ukuran hasil dan optimum. Untuk knapsack, ambil item `(w,v)=(2,6),(3,7),(4,9)`, kapasitas 5; tuliskan nilai optimal dan alasan bahwa setiap solusi FPTAS yang dijanjikan memenuhi batas relatif untuk ε=0.2.

**Praktik:** exhaustive-test cover kecil terhadap optimum brute force; untuk FPTAS cek feasibility dan bound relatif, bukan kesamaan exact dengan optimum.

**Rujukan Java:** [`Math.multiplyExact`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Math.html#multiplyExact(int,int)) relevan saat menentukan ukuran tabel DP agar overflow tidak menjadi ukuran negatif.

Pembuktian dan perhitungan solusi: [solusi modul 39](solusi/README.md).

## Ringkasan

- Vertex Cover greedy berbasis matching memberi rasio 2 melalui argumen lower bound.
- FPTAS mengontrol kehilangan relatif dengan scaling nilai dan DP yang polynomial pada `n` serta `1/ε`.
- Uji pendekatan memeriksa feasibility dan guarantee, bukan kecocokan nilai optimum pada semua input.

---

← [38 · NP-Completeness & reduksi polinomial formal](../38-np-completeness-dan-reduksi/README.md) · [Bagian VII](../README.md) · [Silabus](../../../SILABUS.md) · [40 · Randomized (Las Vegas vs Monte Carlo) & online algorithms](../40-randomized-dan-online-algorithms/README.md) →
