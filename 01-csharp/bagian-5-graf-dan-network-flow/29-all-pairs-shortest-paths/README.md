# Modul 29 · All-pairs shortest paths: Floyd-Warshall & Johnson

> **Track:** C# (C# 14 / .NET 10) · **Bagian V:** Algoritma graf & network flow · **Estimasi:** ±3 jam · **Status:** Selesai

Untuk menghitung jarak terpendek antara setiap pasang simpul $(u, v)$, Floyd-Warshall menggunakan pemrograman dinamis $\Theta(V^3)$ yang sangat ringkas untuk graf padat, sedangkan algoritma Johnson memanfaatkan reweighting potensial $h(v)$ agar dapat menjalankan Dijkstra sebanyak $V$ kali pada graf sparse dalam $O(V^2 \log V + VE)$.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:

1. Memahami relasi DP Floyd-Warshall $d_{ij}^{(k)} = \min(d_{ij}^{(k-1)}, d_{ik}^{(k-1)} + d_{kj}^{(k-1)})$ serta matriks `Next` untuk rekonstruksi jalur.
2. Membuktikan mengapa reweighting Johnson $w'(u, v) = w(u, v) + h(u) - h(v)$ menjaga jarak relatif antar-lintasan sekaligus membuat semua bobot non-negatif.
3. Mendeteksi siklus negatif pada kedua algoritma.

---

## Floyd-Warshall vs Johnson

| Algoritma | Kompleksitas Waktu | Kompleksitas Ruang | Paling Cocok Untuk |
|---|---|---|---|
| Floyd-Warshall | $\Theta(V^3)$ | $\Theta(V^2)$ | Graf padat ($E \approx V^2$) atau $V \le 400$ |
| Johnson | $O(VE + V(V + E)\log V)$ | $\Theta(V + E)$ + output $V^2$ | Graf sparse dengan $V$ besar dan bobot negatif |

```mermaid
flowchart TD
    D{"Apakah graf tergolong padat (E mendekati V^2)?"}
    D -- "Ya" --> FW["Floyd-Warshall O(V^3) pada matriks 2D"]
    D -- "Tidak" --> NEG{"Apakah graf memiliki bobot negatif?"}
    NEG -- "Ya" --> JH["Johnson: Bellman-Ford super-source + V kali Dijkstra"]
    NEG -- "Tidak" --> DJ["Jalankan Dijkstra dari setiap simpul tanpa Bellman-Ford"]
```

> [!IMPORTANT]
> **Di dunia nyata:** Matriks jarak antar-simpul pada optimasi rute armada (VRP), analisis sentralitas graf (closeness centrality), dan komputasi transitive closure pada basis data graf menggunakan Floyd-Warshall atau Johnson.

> [!WARNING]
> **Jebakan:** Pada Floyd-Warshall, urutan loop wajib menempatkan `k` (simpul perantara) di loop terluar (`for k ... for i ... for j`). Menukar `k` ke loop terdalam akan menghasilkan jarak yang salah karena submasalah belum dievaluasi lengkap hingga tingkat perantara `k - 1`.

---

## Implementasi & kompleksitas

Implementasi tersedia di [kode/src/AllPairsLab/AllPairsAlgorithms.cs](kode/src/AllPairsLab/AllPairsAlgorithms.cs) dan diuji pada [kode/tests/AllPairsLab.Tests/AllPairsTests.cs](kode/tests/AllPairsLab.Tests/AllPairsTests.cs).

```powershell
Set-Location kode
dotnet test -c Release
```

---

## Ringkasan

- Siklus negatif pada Floyd-Warshall terdeteksi langsung ketika terdapat elemen diagonal `dist[i, i] < 0`.
- Potensial $h(v)$ pada algoritma Johnson diperoleh dari satu kali Bellman-Ford dengan menambahkan simpul sumber buatan $s$ ber-edge $0$ ke seluruh simpul.

---

← [28 · Single-source shortest paths: Bellman-Ford, Dijkstra & A*](../28-single-source-shortest-paths/README.md) · [Bagian V](../README.md) · [Silabus](../../../SILABUS.md) · [30 · Maximum flow & min-cut: Ford-Fulkerson, Edmonds-Karp & Dinic](../30-maximum-flow-dan-min-cut/README.md) →
