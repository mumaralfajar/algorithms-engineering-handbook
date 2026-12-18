# Modul 29 · All-pairs shortest paths: Floyd-Warshall & Johnson

> **Track:** Java (Java 25 / Maven) · **Bagian V:** Algoritma graf & network flow · **Estimasi:** ±3 jam · **Status:** Selesai
> **Prasyarat:** M28 (relaksasi shortest path dan bobot negatif), dynamic programming M19.

Untuk menghitung lintasan terpendek bagi setiap pasang simpul $(u, v)$, Floyd-Warshall memakai DP $\Theta(V^3)$ yang optimal untuk graf padat, sedangkan algoritma Johnson melakukan reweighting berbasis potensial $h(v)$ agar Dijkstra dapat dijalankan dari seluruh simpul dalam $O(VE + V(V + E)\log V)$ untuk graf sparse.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Mengimplementasikan Floyd-Warshall $\Theta(V^3)$ beserta matriks `next` untuk rekonstruksi jalur.
2. Membuktikan bagaimana reweighting Johnson $w'(u, v) = w(u, v) + h(u) - h(v)$ mempertahankan lintasan terpendek sambil menyingkirkan bobot negatif.
3. Mendeteksi siklus negatif pada kedua algoritma.

---

## Floyd-Warshall vs Johnson

| Algoritma | Kompleksitas Waktu | Kompleksitas Ruang | Paling Cocok Untuk |
|---|---|---|---|
| Floyd-Warshall | $\Theta(V^3)$ | $\Theta(V^2)$ | Graf padat atau $V \le 400$ |
| Johnson | $O(VE + V(V + E)\log V)$ | $\Theta(V + E)$ + matriks hasil | Graf sparse dengan $V$ besar |

```mermaid
flowchart TD
    D{"Apakah graf padat (E mendekati V^2)?"}
    D -- "Ya" --> FW["Floyd-Warshall O(V^3)"]
    D -- "Tidak" --> NEG{"Apakah graf memiliki bobot negatif?"}
    NEG -- "Ya" --> JH["Johnson: Bellman-Ford super-source + V kali Dijkstra"]
    NEG -- "Tidak" --> DJ["Jalankan Dijkstra dari setiap simpul"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Perhitungan matriks jarak antar-gudang untuk optimasi logistik dan analisis closeness centrality pada jaringan sosial berskala besar menggunakan pendekatan Johnson atau Floyd-Warshall.

> [!WARNING]
> **Jebakan:** Loop `k` (simpul perantara) pada Floyd-Warshall wajib berada di posisi paling luar (`for k ... for i ... for j`). Menempatkan `k` di dalam menyebabkan hasil jarak tidak valid.

---

## Implementasi & kompleksitas

Implementasi tersedia di [AllPairsAlgorithms.java](kode/src/main/java/com/handbook/dsa/apsp/AllPairsAlgorithms.java) dan diuji pada [AllPairsAlgorithmsTest.java](kode/src/test/java/com/handbook/dsa/apsp/AllPairsAlgorithmsTest.java).

```powershell
Set-Location kode
.\mvnw.cmd -B test
```

---

## Ringkasan

- `dist[i][i] < 0` pada Floyd-Warshall menandakan adanya siklus negatif.
- Reweighting Johnson menjamin seluruh bobot baru $w'(u, v) \ge 0$ berkat pertidaksamaan segitiga $h(v) \le h(u) + w(u, v)$.

---

## Bukti dan analisis

**Invariant Floyd–Warshall.** Setelah fase `k`, `dist[i][j]` adalah jarak terpendek dengan simpul internal hanya dari `{0,…,k}`. Lintasan optimal tidak melewati `k` (nilai lama) atau terurai menjadi `i→k` dan `k→j`, sehingga recurrence `min(dist[i][j], dist[i][k]+dist[k][j])` tepat. Inisialisasi diagonal nol dan edge langsung adalah basis induksi. Tiga loop memberi `Θ(V³)` waktu, matriks `Θ(V²)` ruang; diagonal negatif mengungkap siklus negatif.

## Latihan

Untuk `A→B=3, B→C=2, A→C=9, C→A=8`, isi jarak awal, lalu jelaskan perubahan `dist[A][C]` saat simpul internal `B` diizinkan. Hitung juga bobot siklus `A→B→C→A`. Mengapa Johnson cocok untuk graf sparse tetapi tidak menghasilkan jarak minimum finite pada siklus negatif?

**Praktik:** bandingkan Floyd–Warshall dengan Johnson pada graf kecil tanpa siklus negatif untuk semua pasangan; lindungi penjumlahan sentinel infinity dari overflow.

**Rujukan Java:** [`Math.addExact(long,long)`](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Math.html#addExact(long,long)) mendeteksi overflow `long`.

Solusi lengkap: [solusi modul 29](solusi/README.md).

---

← [28 · Single-source shortest paths: Bellman-Ford, Dijkstra & A*](../28-single-source-shortest-paths/README.md) · [Bagian V](../README.md) · [Silabus](../../../SILABUS.md) · [30 · Maximum flow & min-cut: Ford-Fulkerson, Edmonds-Karp & Dinic](../30-maximum-flow-dan-min-cut/README.md) →
