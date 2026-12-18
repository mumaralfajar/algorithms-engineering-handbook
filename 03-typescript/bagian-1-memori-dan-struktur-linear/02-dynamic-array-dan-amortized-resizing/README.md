# Modul 02 · Dynamic array & bukti amortized resizing

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian I:** Memori & struktur data linear · **Estimasi:** ±3 jam
> **Prasyarat:** M01 (model memori runtime dan representasi array).

Penambahan elemen ke ujung array dinamis sesekali memicu realokasi dan penyalinan seluruh buffer lama ke buffer baru berukuran dua kali lipat. Meskipun satu operasi `push` terburuk berbiaya $\Theta(n)$, biaya rata-rata jangka panjang per operasi tetap $O(1)$. Modul ini membuktikan batas amortized tersebut dengan tiga metode formal sekaligus membedah cara V8 melacak jenis elemen di dalam `Array`.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan biaya amortized $O(1)$ pada strategi doubling $2\times$ menggunakan Aggregate Method, Accounting Method, dan Potential Method.
2. Mencegah fenomena thrashing pada batas kapasitas menggunakan quarter-shrinking ($\text{size} \le \text{capacity} / 4$).
3. Menjelaskan transisi elements-kind internal V8 (`PACKED_SMI_ELEMENTS` ke `PACKED_DOUBLE_ELEMENTS` hingga `HOLEY_*`).

---

## 1. Pembuktian amortized $O(1)$ untuk doubling & quarter-shrinking

Misalkan kapasitas awal $c_0 = 1$ dan setiap kali array penuh ($n = c$), kapasitas digandakan menjadi $2c$ dengan menyalin $n$ elemen lama.

### Aggregate method
Untuk $n$ operasi `push` berurutan dari array kosong, biaya total penyisipan dan penyalinan adalah:

$$
T(n) = n + \sum_{k=0}^{\lfloor \log_2 n \rfloor} 2^k < n + 2n = 3n \implies \frac{T(n)}{n} < 3 = O(1)
$$

### Potential method (ekspansi & penyusutan)
Agar mendukung `push` dan `pop` tanpa thrashing, kita menyusutkan kapasitas menjadi $\text{cap}/2$ hanya ketika $\text{size} \le \text{cap}/4$. Definisikan fungsi potensial:

$$
\Phi(D_i) =
\begin{cases}
2 \cdot \text{size}_i - \text{cap}_i & \text{jika } \text{size}_i \ge \text{cap}_i / 2 \\
\frac{\text{cap}_i}{2} - \text{size}_i & \text{jika } \text{size}_i < \text{cap}_i / 2
\end{cases}
$$

Perhatikan bahwa $\Phi(D_i) \ge 0$ untuk seluruh keadaan valid, dan tepat sebelum resize (baik doubling di $\text{size} = \text{cap}$ maupun halving di $\text{size} = \text{cap}/4$), potensial bernilai $\Phi = \text{size}$ yang cukup untuk membayar seluruh biaya penyalinan $\text{size}$, sehingga biaya amortized setiap operasi `push` maupun `pop` dibatasi $\hat{c}_i \le 3 = O(1)$.

```mermaid
flowchart LR
    OP["Operasi push / pop"] --> CHK{"size = cap saat push?"}
    CHK -- "Ya" --> DBL["Alokasi 2 * cap + salin size elemen"]
    CHK -- "Tidak" --> SHR{"cap > 4 dan size <= cap / 4?"}
    SHR -- "Ya" --> HLV["Alokasi cap / 2 + salin size elemen"]
    SHR -- "Tidak" --> NOR["Tulis / hapus di slot O(1)"]
```

---

## 2. Pertumbuhan `Array` di V8 (elements kinds)

Array standar JavaScript di V8 bukan sekadar `Object[]` statis, melainkan melacak **Elements Kind** secara spesifik:

1. `PACKED_SMI_ELEMENTS`: seluruh elemen adalah integer 31-bit dan tidak ada lubang indeks.
2. `PACKED_DOUBLE_ELEMENTS`: array berisi `float64` murni tanpa boxing `HeapNumber`.
3. `PACKED_ELEMENTS`: array menyimpan pointer campuran objek/string/angka.
4. `HOLEY_*`: terbentuk begitu ada celah indeks (misalnya `new Array(1000)` atau `delete arr[i]`), memaksa V8 melakukan pemeriksaan prototype chain saat membaca slot kosong.

Transisi Elements Kind bersifat **satu arah (monotonic lattice)**: sekali array turun ke `HOLEY_ELEMENTS`, array tidak pernah kembali ke `PACKED_SMI_ELEMENTS` meski lubang diisi ulang.

---

## Implementasi & verifikasi

Implementasi tersedia pada project mandiri [kode/package.json](kode/package.json):
- [kode/src/dynamicArray.ts](kode/src/dynamicArray.ts): kelas `DynamicArray<T>` dengan doubling $2\times$, quarter-shrinking, pencatatan `copyCount`, dan `assertInvariants()`.
- [kode/tests/dynamicArray.test.ts](kode/tests/dynamicArray.test.ts): verifikasi batas total salinan $\le 2n$, uji ketahanan terhadap thrashing di batas $2^k$, dan 5.000 operasi fuzz differential oracle terhadap `Array` standar.

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

> [!IMPORTANT]
> **Di dunia nyata:** Saat ukuran akhir array diketahui di muka (misalnya hasil query atau transformasi buffer), pre-alokasi dengan `new Float64Array(n)` atau `Buffer.allocUnsafe(n)` menghindari seluruh siklus realokasi serta menjaga Elements Kind tetap packed sejak awal.

> [!WARNING]
> **Jebakan:** Menyusutkan kapasitas pada $\text{size} = \text{cap}/2$ (bukan $\text{cap}/4$) menyebabkan thrashing: pola `push, pop, push, pop` di batas kapasitas $2^k$ akan memicu resize $\Theta(n)$ pada setiap operasi sehingga kompleksitas runtuh menjadi $\Theta(n^2)$ untuk $n$ operasi.

---

## Latihan

> Pembahasan lengkap: [solusi latihan](solusi/README.md).

1. Buktikan dengan Accounting Method bahwa membebankan 3 kredit pada setiap `push` (1 untuk penulisan elemen baru, 2 untuk tabungan penyalinan diri sendiri dan satu elemen lama) selalu menjaga saldo kredit non-negatif.
2. Jelaskan mengapa menginisialisasi `const a = [];` lalu mengisi secara berurutan `a.push(x)` menghasilkan representasi V8 yang lebih cepat dibanding `const a = new Array(n);` yang diisi dari indeks acak.

---

## Ringkasan

- Doubling membuat total penyalinan selama $n$ `push` menjadi deret geometri, sehingga biaya amortisasi per operasi tetap $O(1)$.
- Shrinking dengan ambang terpisah dari ambang pertumbuhan mencegah kapasitas berosilasi pada setiap operasi.
- Urutan append yang konsisten memberi runtime kesempatan mempertahankan elements kind yang padat, tetapi detail representasi V8 bukan jaminan API.

← [01 · Model memori runtime & representasi data](../01-model-memori-runtime/README.md) · [Bagian I](../README.md) · [Silabus](../../../SILABUS.md) · [03 · Linked list & probabilistic skip list](../03-linked-list-dan-skip-list/README.md) →
