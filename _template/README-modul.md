# Modul XX · Judul Modul

> **Track:** C# / Java / TypeScript · **Bagian I:** ... · **Estimasi:** ±X jam · **Prasyarat:** ...

Ringkasan singkat satu paragraf tentang masalah komputasi yang dibahas dan mengapa struktur data atau algoritma ini penting.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Merumuskan masalah secara matematis beserta batas asimtotiknya.
2. Membuktikan kebenaran algoritma menggunakan loop invariant atau induksi.
3. Mengimplementasikan struktur data/algoritma dari nol dan memverifikasi invariant-nya lewat unit test serta benchmark empiris.

---

## 1. Intuisi & formulasi masalah

- **Input:** ...
- **Output:** ...
- **Kendala & model komputasi:** Word-RAM, ukuran input $n$, batasan memori.

---

## 2. Analisis matematis & pembuktian formal

### Pembuktian kebenaran (Loop Invariant / Induksi)

- **Initialization:** ...
- **Maintenance:** ...
- **Termination:** ...

### Analisis kompleksitas waktu & ruang

$$
T(n) = \dots
$$

- **Worst case:** $O(\dots)$
- **Average / Expected:** $\Theta(\dots)$
- **Space complexity:** $O(\dots)$

---

## 3. Visualisasi

```mermaid
flowchart LR
    A["Input n elemen"] --> B["Proses inti"]
    B --> C["Verifikasi invariant & kompleksitas"]
```

---

## 4. Implementasi & verifikasi

Penjelasan keputusan desain struktur data dan cara menjalankan project mandiri di folder `kode/`:

- **Unit test:** memverifikasi kasus normal, edge case kosong/duplikat, dan batas ukuran.
- **Invariant test:** memverifikasi properti struktural tetap terjaga setelah operasi acak.
- **Empirical complexity check:** memverifikasi rasio pertumbuhan waktu saat $n$ digandakan.

> [!IMPORTANT]
> **Di dunia nyata:** Jelaskan di mana algoritma/struktur data ini dipakai pada sistem produksi (database index, compiler, network router, cache engine) serta kapan standard library lebih disarankan.

> [!WARNING]
> **Jebakan:** Jelaskan kesalahan klasik yang merusak kompleksitas asimtotik atau memicu bug tersembunyi (integer overflow pada midpoint, hash collision attack, atau rekursi terlalu dalam yang memicu stack overflow).

---

## Latihan

1. **Teori & pembuktian:** ...
2. **Implementasi (solusi/latihan-1):** ...
3. **Optimasi & benchmark (solusi/latihan-2):** ...

---

## Ringkasan

- Poin 1 ...
- Poin 2 ...
- Poin 3 ...

---

← [Modul Sebelumnya](../XX-sebelumnya/README.md) · [Bagian X](../README.md) · [Silabus](../../../SILABUS.md) · [Modul Berikutnya](../XX-berikutnya/README.md) →
