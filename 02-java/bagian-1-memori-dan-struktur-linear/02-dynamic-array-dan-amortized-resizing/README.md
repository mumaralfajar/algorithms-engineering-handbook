# Modul 02 · Dynamic array & bukti amortized resizing

> **Track:** Java (Java 25 / Maven) · **Bagian I:** Memori & struktur data linear · **Estimasi:** ±3 jam · **Prasyarat:** F06 · Amortized analysis & M01 · Model memori runtime.

`ArrayList<E>` di Java mengizinkan akses acak $O(1)$ dan penambahan di ujung dalam $O(1)$ amortized. Modul ini membuktikan batas amortized tersebut lewat Potential Method pada faktor $2\times$ + quarter-shrinking $1/4$, sekaligus membandingkannya dengan strategi pertumbuhan $1{,}5\times$ di internal `java.util.ArrayList`.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan batas $O(1)$ amortized `pushBack` dan `popBack` menggunakan Potential Method.
2. Menjelaskan perbandingan faktor ekspansi $2\times$ vs $1{,}5\times$ (`oldCapacity + (oldCapacity >> 1)`) pada `ArrayList` Java 25.
3. Mengimplementasikan `DynamicArray<E>` bebas memory loitering (`buffer[size] = null`) dengan `assertInvariants()`.

---

## 1. Analisis matematis & perbandingan faktor pertumbuhan

Dengan aturan doubling ($2\times$) saat penuh dan quarter-shrinking ($0{,}5\times$) saat $size \le cap / 4$, fungsi potensial:

$$
\Phi(D_i) = \begin{cases} 2 \cdot num_i - cap_i & \text{jika } num_i \ge cap_i / 2 \\ \frac{cap_i}{2} - num_i & \text{jika } num_i < cap_i / 2 \end{cases}
$$

menjamin $\hat{c}_i \le 3 = O(1)$ untuk setiap operasi.

**Mengapa `java.util.ArrayList` memilih $1{,}5\times$ bukan $2\times$?**
Pertumbuhan $1{,}5\times$ tetap memberikan $O(1)$ amortized (karena masih deret geometri dengan rasio $r = 1{,}5 > 1$), namun menyisakan rata-rata ruang kosong lebih kecil (~25% vs ~33%) dan memungkinkan memory allocator memakai kembali blok-blok array lama setelah beberapa kali resize.

---

## 2. Visualisasi siklus resize

```mermaid
flowchart LR
    F["size == capacity (100%)"] --> G["Resize 2x (Arrays.copyOf)"]
    G --> S["Zona Stabil (25% < load <= 100%)"]
    S --> Q["size <= capacity / 4 (25%)"]
    Q --> H["Shrink 0.5x"]
    H --> S
```

---

## 3. Implementasi & verifikasi

Project Maven mandiri tersedia di [kode/pom.xml](kode/pom.xml):
- [DynamicArray.java](kode/src/main/java/com/handbook/dsa/m02/DynamicArray.java): `pushBack`, `popBack`, `insertAt`, `removeAt`, `trimToSize`, dan `assertInvariants()`.
- [DynamicArrayTest.java](kode/src/test/java/com/handbook/dsa/m02/DynamicArrayTest.java): uji batas salinan $\le 2n$, fuzz 5.000 operasi melawan `ArrayList<Integer>`, dan uji anti-thrashing.

> [!IMPORTANT]
> **Di dunia nyata:** Ketika menyimpan jutaan bilangan bulat di array dinamis Java, pertimbangkan primitive buffer (`int[]` manual atau library ter-spesialisasi) daripada `ArrayList<Integer>` agar terhindar dari boxing 5× lipat (Modul M01).

> [!WARNING]
> **Jebakan:** Lupa mengisi `buffer[size] = null` saat `popBack()` atau `removeAt()`—objek yang sudah dikeluarkan tetap terjangkau oleh GC root melalui backing array hingga slot tersebut tertimpa nanti (memory loitering).

---

## Latihan

1. **Teori:** Hitung batas atas total salinan elemen setelah $n$ kali `pushBack` jika faktor ekspansi adalah $1{,}5\times$ (deret geometri $\sum (1/1.5)^k$).
2. **Implementasi:** Tambahkan `ensureCapacity(int minCapacity)` dan verifikasi perilaku growth saat `minCapacity` jauh lebih besar dari `2 * capacity`.
3. **Verifikasi:** Jalankan `.\mvnw.cmd -B test` di folder `kode/`.

---

## Ringkasan

**Solusi latihan:** [Lihat pembahasan](solusi/README.md).

- Pertumbuhan geometris ($2\times$ atau $1{,}5\times$) menjamin `pushBack` berjalan dalam $O(1)$ amortized.
- Quarter-shrinking di $25\%$ menjaga struktur bebas thrashing saat osilasi di sekitar $50\%$.
- Membersihkan slot array ke `null` saat menghapus adalah wajib di runtime berbasis GC.

---

← [01 · Model memori runtime & representasi data](../01-model-memori-runtime/README.md) · [Bagian I](../README.md) · [Silabus](../../../SILABUS.md) · [03 · Linked list & probabilistic skip list](../03-linked-list-dan-skip-list/README.md) →
