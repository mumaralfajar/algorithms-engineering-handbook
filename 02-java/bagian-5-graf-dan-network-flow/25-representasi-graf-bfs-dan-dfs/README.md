# Modul 25 · Representasi graf, BFS, DFS & klasifikasi edge

> **Track:** Java (Java 25 / Maven) · **Bagian V:** Algoritma graf & network flow · **Estimasi:** ±3 jam · **Status:** Selesai
> **Prasyarat:** M24 (representasi graf dan struktur data dasar), Java collections, serta induksi dan invariant loop.

Di JVM, menyimpan graf berjuta-juta edge sebagai `List<List<Integer>>` menambah wrapper `Integer`, referensi, dan pointer chasing ke heap yang tersebar. Ukuran wrapper/header aktual tidak universal: ia bergantung pada JVM, konfigurasi compressed references, alignment, dan caching; ukur pada runtime target dengan [Java Object Layout (JOL)](https://openjdk.org/projects/code-tools/jol/), jangan menganggap satu ukuran byte sebagai kontrak Java. Format Compressed Sparse Row (CSR) memampatkan seluruh ketetanggaan ke dua array primitif `int[]` (`offsets` dan `targets`) sehingga akses berurutan berpotensi lebih cache-friendly.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Membandingkan layout memori JVM antara Adjacency Matrix, `List<List<Integer>>`, dan Compressed Sparse Row (CSR).
2. Membuktikan invariant Breadth-First Search (BFS) dalam menghitung jarak terpendek pada graf tak-berbobot.
3. Mengklasifikasikan edge DFS (Tree, Back, Forward, Cross) menggunakan pewarnaan White-Gray-Black dan Parenthesis Theorem.

---

## Perbandingan representasi graf di JVM

| Representasi | Ruang Memori | Overhead Object JVM | Iterasi Tetangga $u$ |
|---|---|---|---|
| Adjacency Matrix `boolean[][]` | $\Theta(V^2)$ | $V$ objek baris | $\Theta(V)$ |
| `List<List<Integer>>` | $\Theta(V + E)$ | Sangat tinggi (boxing `Integer`) | $O(\deg(u))$ |
| Compressed Sparse Row (`int[]`) | $\Theta(V + E)$ | Nol boxing, 2 array primitif | $O(\deg(u))$ |

```mermaid
flowchart TD
    G{"Apakah graf sangat padat (E mendekati V^2)?"}
    G -- "Ya" --> MAT["Gunakan Adjacency Matrix"]
    G -- "Tidak" --> DYN{"Apakah edge sering ditambah atau dihapus saat runtime?"}
    DYN -- "Ya" --> ADJ["Gunakan Adjacency List berbasis ArrayList"]
    DYN -- "Tidak" --> CSR["Gunakan Compressed Sparse Row (CSR) dengan int[]"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Mesin routing jalan raya seperti GraphHopper dan layanan analitik graf berbasis JVM (Neo4j Graph Data Science) menggunakan CSR atau array primitif kontigu untuk menghindari tekanan Garbage Collector saat melakukan jutaan traversal per detik.

> [!WARNING]
> **Jebakan:** `ArrayList<Integer>` menyimpan referensi dan dapat memerlukan wrapper objects (selain nilai yang mungkin berasal dari cache `Integer`). Biaya byte per edge bergantung pada runtime dan pola data; CSR `int[]` cocok dipertimbangkan untuk graf statis besar, bukan aturan universal bagi graf yang sering berubah.

---

## Implementasi & kompleksitas

Implementasi tersedia di [CsrGraph.java](kode/src/main/java/com/handbook/dsa/graph/CsrGraph.java) dan diuji pada [CsrGraphTest.java](kode/src/test/java/com/handbook/dsa/graph/CsrGraphTest.java).

```powershell
Set-Location kode
.\mvnw.cmd -B test
```

---

## Ringkasan

- CSR memungkinkan iterasi tetangga melalui rentang indeks `[edgeStart(u), edgeEnd(u))` tanpa alokasi per simpul.
- BFS menjamin panjang lintasan terpendek tak-berbobot dalam $\Theta(V + E)$.
- Back edge pada DFS White-Gray-Black menandakan keberadaan siklus berarah.

---

## Bukti dan analisis

**Mengapa BFS memberi jarak minimum.** Misalkan `d[v]` adalah jarak yang disimpan saat simpul `v` pertama kali ditemukan. Antrean FIFO memproses simpul menurut lapisan jarak yang tidak menurun. Simpul sumber memiliki jarak 0; jika semua simpul pada lapisan `k` telah diproses sebelum lapisan `k+1`, setiap tetangga baru dari lapisan `k` memiliki lintasan panjang `k+1`. Setiap lintasan lebih pendek ke tetangga itu akan berasal dari lapisan lebih kecil yang sudah diproses, sehingga tetangga telah ditemukan sebelumnya. Maka jarak pertama yang dicatat adalah jarak minimum. Setiap simpul dan sisi diproses konstan kali, yakni Θ(V+E).

**Analisis representasi.** Pada CSR, `offsets[v]..offsets[v+1]` adalah rentang tetangga `v`. Satu traversal menyentuh V offset dan E target, sehingga waktunya Θ(V+E) dan penyimpanan Θ(V+E). Sebaliknya, matriks memerlukan Θ(V²) ruang dan pencarian semua tetangga memerlukan Θ(V) per simpul. Klaim footprint objek bergantung pada VM/arsitektur; lihat [Java Object Layout API (JOL)](https://openjdk.org/projects/code-tools/jol/) untuk mengukurnya, bukan menganggap ukuran header tertentu universal.

## Latihan

Graf tak berarah memiliki sisi `(0,1), (0,2), (1,3), (2,3), (3,4)`. Mulai BFS dari 0. Tuliskan jarak, satu kemungkinan parent untuk tiap simpul, lalu nyatakan banyak pemindaian sisi pada CSR. Apa yang berubah jika sisi `(3,4)` dihapus?

**Latihan praktik:** buat CSR untuk graf tersebut, validasi bahwa setiap rentang offset monoton dan `offsets[V] = E`, lalu bandingkan jarak BFS terhadap BFS sederhana berbasis adjacency matrix. Pastikan uji juga graf kosong dan simpul terisolasi.

**Rujukan Java:** Semantik antrean dapat dilihat pada [`ArrayDeque`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/ArrayDeque.html); ukuran objek bukan bagian dari kontrak bahasa Java.

Solusi lengkap dan penelusuran ada di [solusi modul 25](solusi/README.md).

---

← [24 · Meet-in-the-Middle & optimasi Divide-and-Conquer DP](../../bagian-4-paradigma-algoritma/24-meet-in-the-middle-dan-dp-optimization/README.md) · [Bagian V](../README.md) · [Silabus](../../../SILABUS.md) · [26 · Topological sort, SCC (Kosaraju/Tarjan) & articulation points](../26-topological-sort-dan-scc/README.md) →
