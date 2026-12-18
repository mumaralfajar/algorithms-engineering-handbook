# F06 · Amortized analysis (Aggregate, Accounting & Potential Method)

> **Bagian:** 00 · Fondasi matematika & kompleksitas · **Estimasi:** ±4 jam · **Prasyarat:** F03 · Notasi asimtotik.

Ketika sebuah dynamic array penuh lalu menggandakan kapasitasnya dari $n$ menjadi $2n$, satu operasi `push` tersebut memang memakan biaya $\Theta(n)$. Namun, operasi mahal itu tidak mungkin terjadi pada setiap pemanggilan `push`. **Amortized analysis** membuktikan batas atas biaya rata-rata per operasi di atas *urutan operasi terburuk sekalipun*—sepenuhnya deterministik tanpa asumsi probabilitas.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membedakan amortized analysis (deterministik di atas sekuens operasi) dengan average-case analysis (probabilistik).
2. Membuktikan kompleksitas amortized $O(1)$ pada Multipop Stack dan Binary Counter menggunakan Aggregate, Accounting, dan Potential Method.
3. Membuktikan mengapa Dynamic Table membutuhkan quarter-shrinking ($1/4$) alih-alih half-shrinking ($1/2$) agar tetap $O(1)$ amortized.

---

## 1. Tiga metode formal Amortized Analysis

Misalkan serangkaian $n$ operasi menghasilkan biaya aktual berturut-turut $c_1, c_2, \dots, c_n$:

1. **Aggregate Method:** Hitung batas atas total biaya $T(n) = \sum_{i=1}^n c_i$ untuk urutan terburuk, lalu bagi dengan $n$: biaya amortized per operasi adalah $T(n)/n$.
   *Contoh Binary Counter $k$-bit (mulai dari 0):* Selama $n$ kali `INCREMENT`, bit ke-0 berubah setiap langkah ($\le n$), bit ke-1 setiap 2 langkah ($\le \lfloor n/2 \rfloor$), dan bit ke-$j$ maksimal $\lfloor n/2^j \rfloor$ kali. Total bit flip:

$$
\sum_{j=0}^{k-1} \left\lfloor \frac{n}{2^j} \right\rfloor < n \sum_{j=0}^{\infty} \frac{1}{2^j} = 2n \implies \text{Amortized } O(1) \text{ per increment.}
$$

2. **Accounting Method:** Tetapkan tarif amortized $\hat{c}_i$ untuk setiap jenis operasi. Kelebihan $(\hat{c}_i - c_i)$ disimpan sebagai kredit pada elemen struktur data untuk membayar operasi mahal di masa depan, dengan syarat **saldo kredit tidak pernah negatif**: $\sum_{i=1}^n \hat{c}_i \ge \sum_{i=1}^n c_i$.

3. **Potential Method (Metode Fisika):** Definisikan fungsi potensial $\Phi(D_i)$ yang memetakan keadaan struktur data $D_i$ ke bilangan riil. Biaya amortized operasi ke-$i$ didefinisikan sebagai:

$$
\hat{c}_i = c_i + \Phi(D_i) - \Phi(D_{i-1})
$$

Menjumlahkan seluruh $n$ operasi membentuk deret teleskopik:

$$
\sum_{i=1}^{n} \hat{c}_i = \sum_{i=1}^{n} c_i + \Phi(D_n) - \Phi(D_0)
$$

Selama $\Phi(D_0) = 0$ dan $\Phi(D_i) \ge 0$ untuk semua $i$, maka $\sum \hat{c}_i \ge \sum c_i$ selalu terjamin!

---

## 2. Studi kasus: Dynamic Table (Doubling + Quarter-Shrinking)

```mermaid
flowchart LR
    E["Load Factor = 1.0 -> Double Capacity (2x)"] --> M["Load Factor ~ 0.5, Potensial = 0"]
    M --> S["Load Factor = 0.25 -> Halve Capacity (0.5x)"]
    S --> M
```

Mengapa kita tidak langsung menyusutkan tabel saat jumlah elemen turun di bawah $50\%$ ($1/2$)? Karena jika tabel baru saja berlipat ganda pada kapasitas $N$ (dengan $N/2 + 1$ elemen), lalu terjadi urutan `pop, push, pop, push` berulang di sekitar batas $N/2$, tabel akan terus-menerus membesar dan menyusut pada setiap operasi—memicu biaya $\Theta(N)$ per operasi (thrashing)!

Solusinya: gandakan kapasitas ($2\times$) saat penuh ($\alpha = 1$), tetapi **potong kapasitas setengahnya ($0.5\times$) hanya ketika load factor turun ke $\alpha < 1/4$**.

**Bukti Potential Method:** Misalkan $num_i$ jumlah elemen dan $size_i$ kapasitas tabel ($num_0 = size_0 = 0$). Definisikan load factor $\alpha_i = num_i / size_i$ dan fungsi potensial:

$$
\Phi(T_i) = \begin{cases} 2 \cdot num_i - size_i & \text{jika } \alpha_i \ge \frac{1}{2} \\ \frac{size_i}{2} - num_i & \text{jika } \alpha_i < \frac{1}{2} \end{cases}
$$

Perhatikan bahwa $\Phi(T_0) = 0$, $\Phi(T_i) \ge 0$ selalu terpenuhi, dan pada saat ekspansi ($\alpha_{i-1} = 1$, $num_{i-1} = size_{i-1} = m$) maupun penyusutan ($\alpha_{i-1} = 1/4$, $num_{i-1} = size_{i-1}/4$):
- Tepat sebelum ekspansi, $\Phi(T_{i-1}) = 2m - m = m$. Setelah insert dan resize ke $2m$, $num_i = m + 1$, $size_i = 2m$, $\alpha_i > 1/2$, sehingga $\Phi(T_i) = 2(m+1) - 2m = 2$. Biaya aktual $c_i = m + 1$, maka:
  $\hat{c}_i = (m + 1) + 2 - m = 3 = O(1)$!
- Tepat sebelum penyusutan ($\alpha_{i-1} = 1/4$, $num_{i-1} = m/4$, $size_{i-1} = m$), $\Phi(T_{i-1}) = m/2 - m/4 = m/4$. Setelah delete dan shrink ke $m/2$, $num_i = m/4 - 1$, $size_i = m/2$, sehingga $\Phi(T_i) = m/4 - (m/4 - 1) = 1$. Biaya aktual $c_i = m/4 + 1$ (bisa disederhanakan ke $O(1)$ konstan): seluruh biaya penyalinan terbayar oleh penurunan potensial!

## Implementasi: pencatatan kredit pada dynamic array

Saat `push` biasa, biaya aktual satu penulisan; saat kapasitas penuh, salin $m$ elemen dan tulis elemen baru. Dengan kapasitas berlipat dua, jumlah elemen yang pernah disalin dalam $n$ push paling banyak $1+2+4+\cdots+2^k < 2n$, sehingga total kerja kurang dari $3n$ dan biaya amortized kurang dari $3$ per push. Verifikasi implementasi dengan menghitung jumlah salinan, bukan hanya waktu: pada ukuran berlipat dua, rasio total kerja terhadap jumlah push tetap terbatas.

> [!IMPORTANT]
> **Di dunia nyata:** Meskipun `List<T>`, `ArrayList`, dan `Vec` memberikan `Add`/`push` sebesar $O(1)$ amortized, pada sistem real-time berlatency sangat ketat (audio engine, HFT, game loop), satu jeda resize $\Theta(n)$ tetap terasa sebagai latency spike—karena itu pre-alokasi kapasitas awal (`new List<T>(capacity)`) tetap wajib bila ukuran mendekati diketahui.

> [!WARNING]
> **Jebakan:** Mengira koleksi `ArrayList` atau `List<T>` otomatis menyusut saat item dihapus—pada implementasi standar .NET dan Java, `Remove` **tidak** mengecilkan backing array agar tidak memicu overhead realokasi kecuali Anda memanggil `TrimExcess()` / `trimToSize()` secara manual.

---

## Latihan

1. Buktikan dengan Accounting Method bahwa urutan $n$ operasi `PUSH`, `POP`, dan `MULTIPOP(k)` pada sebuah stack memakan biaya amortized $O(1)$ per operasi.
2. Apa yang terjadi pada biaya amortized `push` jika kita menggunakan faktor ekspansi aditif konstan (menambah $+100$ slot setiap penuh) alih-alih faktor multiplikatif $2\times$? Buktikan!
3. Verifikasi langkah transisi $\alpha_i < 1/2$ tanpa resize untuk operasi `INSERT` dan `DELETE` pada bukti Dynamic Table di atas.

Solusi dengan pembukuan kredit dan analisis resize: [solusi F06](solusi/solusi.md).

---

## Ringkasan

- Amortized analysis menjamin total biaya sekuens operasi terburuk tanpa asumsi probabilistik.
- Aggregate, Accounting, dan Potential Method selalu menghasilkan kesimpulan asimtotik yang konsisten; Potential Method paling kuat untuk struktur data kompleks seperti Splay Tree dan Fibonacci Heap.
- Ekspansi multiplikatif ($2\times$) dan penyusutan ber-histeresis ($1/4 \to 1/2$) menjaga Dynamic Table tetap $O(1)$ amortized.

---

← [F05 · Probabilitas diskrit, variabel acak & analisis algoritma acak](../F05-probabilitas-diskrit-dan-algoritma-acak/README.md) · [Fondasi](../README.md) · [Silabus](../../SILABUS.md) · [F07 · Model komputasi RAM, hierarki memori & algoritma cache-oblivious](../F07-model-ram-dan-hierarki-memori/README.md) →
