<!-- status:draft -->
# Glosarium istilah & notasi formal

> Glosarium awal (Fase 0) · Diperbarui setiap kali modul baru memperkenalkan definisi formal, teorema, atau istilah runtime.

← [Lampiran](README.md) · [Silabus](../SILABUS.md)

## Daftar huruf

[A](#a) · [B](#b) · [C](#c) · [D](#d) · [E](#e) · [F](#f) · [G](#g) · [H](#h) · [I](#i) · [J](#j) · [K](#k) · [L](#l) · [M](#m) · [N](#n) · [O](#o) · [P](#p) · [Q](#q) · [R](#r) · [S](#s) · [T](#t) · [U](#u) · [V](#v) · [W](#w) · [X](#x) · [Y](#y) · [Z](#z)

---

## A

- **Accounting Method:** Metode amortized analysis yang menetapkan tarif tetap $\hat{c}_i$ untuk tiap operasi sehingga kelebihan kredit $(\hat{c}_i - c_i)$ membayar operasi mahal berikutnya tanpa pernah negatif.
- **Aggregate Method:** Metode amortized analysis yang menghitung batas atas total biaya $T(n)$ dari sekuens terburuk $n$ operasi lalu membaginya dengan $n$ ($T(n)/n$).
- **Akra-Bazzi Theorem:** Generalisasi Master Theorem untuk menyelesaikan relasi rekurensi divide-and-conquer dengan ukuran partisi tidak seimbang seperti $T(n/5) + T(7n/10) + \Theta(n)$.
- **Amortized Analysis:** Analisis biaya rata-rata per operasi di atas seluruh urutan operasi worst case, menggunakan Aggregate Method, Accounting Method, atau Potential Method ($\hat{c}_i = c_i + \Phi(D_i) - \Phi(D_{i-1})$).
- **Asymptotic Notation ($O, \Omega, \Theta, o, \omega$):** Notasi matematis untuk menggambarkan laju pertumbuhan fungsi waktu/ruang saat ukuran input $n \to \infty$.

## B

- **B-Tree / B+Tree:** Pohon pencarian seimbang berderajat tinggi (faktor percabangan $t$) yang dioptimalkan untuk meminimalkan operasi page I/O disk/SSD; B+Tree menyimpan data hanya di leaf node yang saling tertaut.
- **Big-O ($O(g(n))$):** Batas atas asimtotik; $f(n) \in O(g(n))$ berarti terdapat konstanta $c > 0$ dan $n_0$ sehingga $0 \le f(n) \le c\,g(n)$ untuk semua $n \ge n_0$.
- **Bloom Filter:** Struktur data probabilistik hemat memori untuk uji keanggotaan himpunan; memiliki false positive dengan probabilitas terkendali, namun 0 false negative.
- **Branch-and-Bound:** Teknik pencarian sistematis dengan memangkas cabang pohon pencarian yang batas estimasinya (bound) lebih buruk daripada solusi terbaik sementara.

## C

- **Cache-Oblivious Algorithm:** Algoritma yang mencapai efisiensi I/O optimal di seluruh level hierarki memori tanpa perlu mengetahui parameter ukuran blok $B$ atau ukuran cache $M$.
- **Chernoff Bound:** Batas ekor eksponensial untuk penjumlahan variabel acak independen yang membuktikan penyimpangan ekstrem terjadi dengan probabilitas sangat kecil.
- **Cache Locality (Spatial & Temporal):** Prinsip bahwa CPU jauh lebih cepat mengakses data yang berdekatan di memori (spatial) atau baru saja diakses (temporal) karena pemanfaatan cache line L1/L2/L3.
- **Constant Factor:** Koefisien tersembunyi $c$ di balik notasi Big-O (misalnya biaya alokasi heap, boxing, atau cache miss) yang sangat menentukan kecepatan riil pada ukuran $n$ praktis.
- **Cycle / DAG:** Directed Acyclic Graph adalah graf berarah tanpa siklus; syarat mutlak bagi Topological Sort dan formulasi subproblem Dynamic Programming.

## D

- **Differential Testing:** Teknik pengujian dengan membandingkan hasil implementasi baru terhadap referensi sederhana (oracle) atau standard library pada ribuan input acak.

- **Disjoint Set Union (DSU):** Struktur data union-find yang mengelola partisi himpunan saling lepas; dengan union by rank dan path compression mencapai kompleksitas amortized $O(\alpha(n))$ per operasi.
- **Dynamic Programming (DP):** Teknik optimasi untuk masalah dengan *optimal substructure* dan *overlapping subproblems*, diimplementasikan via memoization (top-down) atau tabulation (bottom-up).

## E

- **Edge Classification (DFS):** Pembagian edge graf berarah saat DFS menjadi Tree Edge, Back Edge (penanda siklus), Forward Edge, dan Cross Edge.
- **Empirical Complexity:** Pengukuran waktu eksekusi pada ukuran input bertingkat (misalnya doubling ratio $T(2n)/T(n)$) untuk memverifikasi apakah implementasi sesuai kelas Big-O teoretis.
- **External Memory Model (DAM):** Model komputasi I/O antara RAM berukuran $M$ dan disk berblok $B$ untuk menganalisis algoritma dataset raksasa seperti B+Tree dan External Merge Sort.

## F

- **Fenwick Tree (Binary Indexed Tree):** Struktur data berbasis array untuk prefix sum dan point update dalam waktu $O(\log n)$ memakai isolasi bit terendah `x & -x`.

## G

- **Greedy-Choice Property:** Sifat masalah optimasi di mana pilihan terbaik secara lokal dapat diperluas menjadi solusi optimal global (sering dibuktikan dengan *exchange argument*).

## H

- **Heap (Binary / d-ary):** Struktur pohon hampir lengkap yang memenuhi properti heap (min-heap atau max-heap), mendukung ekstraksi minimum dalam $O(\log n)$ dan build-heap dalam $O(n)$.

## I

- **Indicator Random Variable:** Variabel acak $I\{A\}$ bernilai $1$ jika kejadian $A$ terjadi dan $0$ jika tidak, mempermudah perhitungan nilai ekspektasi ($E[I\{A\}] = \Pr\{A\}$).
- **Invariant:** Properti logis yang selalu bernilai benar pada titik tertentu eksekusi (lihat Loop Invariant).

## J

- **Johnson Algorithm:** Algoritma all-pairs shortest paths pada graf sparse berbobot negatif (tanpa negative cycle) dengan reweighting Bellman-Ford diikuti Dijkstra dari tiap simpul.

## K

- **KMP (Knuth-Morris-Pratt):** Algoritma pencocokan string waktu linear $O(n + m)$ menggunakan tabel prefix function $\pi$ untuk menghindari backtracking pointer teks.

## L

- **Loop Invariant:** Pernyataan yang dibuktikan benar dalam tiga tahap: Initialization (sebelum iterasi pertama), Maintenance (terjaga antar iterasi), dan Termination (menghasilkan kebenaran algoritma saat loop berhenti).
- **LSM-Tree (Log-Structured Merge-Tree):** Struktur penyimpanan berbasis append-only MemTable dan SSTable bertingkat yang dioptimalkan untuk write throughput tinggi.

## M

- **Markov Inequality:** Batas probabilitas ekor dasar untuk variabel acak non-negatif $X \ge 0$: $\Pr\{X \ge a\} \le E[X]/a$.
- **Master Theorem:** Teorema untuk menyelesaikan rekurensi divide-and-conquer berbentuk $T(n) = a\,T(n/b) + f(n)$ melalui 3 kasus perbandingan $f(n)$ terhadap $n^{\log_b a}$.
- **Max-Flow Min-Cut Theorem:** Teorema fundamental jaringan aliran yang menyatakan nilai aliran maksimum dari source ke sink sama persis dengan kapasitas minimum cut yang memisahkan keduanya.
- **Monotonic Stack / Deque:** Stack atau deque yang menjaga elemennya tetap terurut monoton sehingga berguna untuk mencari *next greater element* atau sliding window maximum dalam $O(n)$.

## N

- **NP & NP-Complete:** NP adalah kelas masalah keputusan yang solusinya dapat diverifikasi dalam waktu polinomial; masalah NP-Complete berada di NP dan setiap masalah NP dapat direduksi ke dalamnya dalam waktu polinomial.

## O

- **Order Statistics:** Pencarian elemen terkecil ke-$k$ dari himpunan $n$ elemen; dapat dicapai dalam ekspektasi $O(n)$ (Quickselect) atau deterministik $O(n)$ (Median-of-Medians).

## P

- **Potential Method:** Metode amortized analysis dengan mendefinisikan fungsi potensial $\Phi(D_i) \ge \Phi(D_0)$ yang memetakan keadaan struktur data ke energi tersimpan.
- **Prefix Sum / Difference Array:** Teknik prekomputasi $O(n)$ untuk menjawab range sum query dalam $O(1)$ atau melakukan range increment update dalam $O(1)$.

## Q

- **Quickselect / Quicksort:** Algoritma berbasis partisi pivot; Quicksort rata-rata $O(n \log n)$ dengan worst case $O(n^2)$ kecuali menggunakan randomized pivot atau introsort.

## R

- **Red-Black Tree:** Binary Search Tree seimbang dengan pewarnaan node merah/hitam yang menjamin tinggi pohon $h \le 2\log_2(n+1)$.
- **Reduction ($\le_P$):** Transformasi waktu polinomial dari instans masalah $A$ ke instans masalah $B$ untuk membuktikan $B$ setidaknya sesulit $A$.

## S

- **Segment Tree:** Pohon biner berbasis interval untuk range query dan range update (via lazy propagation) dalam waktu $O(\log n)$.
- **Skip List:** Struktur data terurut probabilistik berlapis-lapis dengan ekspektasi pencarian, penyisipan, dan penghapusan $O(\log n)$.
- **Strongly Connected Component (SCC):** Subgraf maksimal di mana setiap pasangan simpul saling dapat dicapai dalam graf berarah (algoritma Kosaraju dan Tarjan dalam $O(V+E)$).
- **Structural Induction:** Varian induksi matematis yang membuktikan properti struktur data rekursif (seperti pohon atau list) dari kasus dasar menuju gabungan sub-struktur.

## T

- **Theta ($\Theta(g(n))$):** Batas asimtotik ketat (batas atas dan batas bawah sekaligus).
- **Trie / Radix Tree:** Pohon prefix untuk penyimpanan string; Radix Tree mengompresi edge beranak tunggal untuk menghemat memori.

## U

- **Universal Hashing:** Pemilihan fungsi hash secara acak dari keluarga fungsi tertentu sehingga probabilitas kolisi dua kunci berbeda tetap kecil ($\le 1/m$) terhadap input adversial.

## V

- **Variant Function:** Ekspresi bilangan bulat non-negatif yang nilainya berkurang ketat pada setiap iterasi loop untuk membuktikan terminasi algoritma.

## W

- **Word-RAM Model:** Model komputasi standar di mana operasi aritmetika, logika, dan akses memori pada satu word berukuran $w = \Omega(\log n)$ bit memakan waktu $O(1)$.

## X

- **XOR Linked List / Bitmasking:** Teknik pemanfaatan operasi bitwise (`&`, `|`, `^`, `<<`) untuk mengompresi himpunan bagian (DP Bitmask) atau memanipulasi bit pada Fenwick Tree.

## Y

- **Yield / Lazy Generator:** Pola evaluasi bertahap yang menghasilkan elemen satu per satu tanpa mengalokasikan seluruh koleksi di memori sekaligus.

## Z

- **Z-Algorithm:** Algoritma pencocokan string linear $O(n+m)$ yang menghitung panjang Longest Common Prefix antara string dan setiap sufiksnya.
