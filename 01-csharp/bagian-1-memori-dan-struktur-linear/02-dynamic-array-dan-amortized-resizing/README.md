# Modul 02 · Dynamic array & bukti amortized resizing

> **Track:** C# (C# 14 / .NET 10) · **Bagian I:** Memori & struktur data linear · **Estimasi:** ±3 jam · **Prasyarat:** F06 · Amortized analysis & M01 · Model memori runtime.

Dynamic array (`List<T>` di .NET) adalah struktur data paling sering dipakai di seluruh industri perangkat lunak. Ia memadukan keunggulan cache locality dari array kontigu ($O(1)$ random access) dengan fleksibilitas ukuran yang tumbuh dan menyusut secara dinamis. Modul ini membedah implementasinya dari nol dan membuktikan secara formal bahwa `PushBack` maupun `PopBack` berjalan dalam $O(1)$ amortized.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan batas amortized $O(1)$ untuk `PushBack` dan `PopBack` menggunakan Potential Method.
2. Menjelaskan mengapa penyusutan harus dilakukan di threshold $1/4$ (bukan $1/2$) untuk mencegah thrashing.
3. Mengimplementasikan `DynamicArray<T>` dengan `AssertInvariants()` serta memverifikasinya melawan `List<T>`.

---

## 1. Analisis matematis & Potential Method

Misalkan kapasitas awal $C_0 = 4$ dan saat penuh ($num = cap$), kapasitas digandakan menjadi $2 \cdot cap$. Saat `PopBack` membuat $num \le cap / 4$ (dan $cap > 4$), kapasitas dipotong menjadi $cap / 2$.

Mengacu pada F06, dengan fungsi potensial:

$$
\Phi(D_i) = \begin{cases} 2 \cdot num_i - cap_i & \text{jika } num_i \ge cap_i / 2 \\ \frac{cap_i}{2} - num_i & \text{jika } num_i < cap_i / 2 \end{cases}
$$

- Setiap `PushBack` yang tidak memicu resize: $c_i = 1$ dan $\Delta \Phi \le 2$, sehingga $\hat{c}_i \le 3$.
- Saat resize ekspansi ($num_{i-1} = cap_{i-1} = m$): $c_i = m + 1$, $\Phi(D_{i-1}) = m$, $\Phi(D_i) = 2(m+1) - 2m = 2$, maka:

$$
\hat{c}_i = (m + 1) + 2 - m = 3 = O(1)
$$

- Jika penyusutan dilakukan di $1/4$, maka pada titik transisi $num = cap/2$, pola `PopBack` lalu `PushBack` berulang memiliki potensial $0$ dan **nol resize** (diuji eksplisit pada unit test `AlternatingPushPopAtHalfCapacity_ShouldNotThrash`).

---

## 2. Visualisasi siklus ekspansi dan penyusutan

```mermaid
flowchart LR
    A["Count == Capacity (100%)"] --> B["Resize 2x (Copy n elemen)"]
    B --> C["Zona Stabil: 25% < Load <= 100%"]
    C --> D["Count <= Capacity / 4 (25%)"]
    D --> E["Resize 0.5x (Copy n elemen)"]
    E --> C
```

---

## 3. Implementasi & perbandingan dengan `List<T>`

Project mandiri tersedia di [kode/DynamicArrayLab.slnx](kode/DynamicArrayLab.slnx):
- [DynamicArray.cs](kode/src/DynamicArrayLab/DynamicArray.cs): implementasi `PushBack`, `PopBack`, `InsertAt`, `RemoveAt`, `TrimExcess`, penghitung `TotalElementCopies`, dan `AssertInvariants()`.
- [DynamicArrayTests.cs](kode/tests/DynamicArrayLab.Tests/DynamicArrayTests.cs): menguji 5.000 operasi acak melawan oracle `List<int>`, menegaskan `TotalElementCopies <= 2n`, dan menguji anti-thrashing pada batas 50%.

**Perbedaan dengan `List<T>` bawaan .NET 10:** `List<T>` memakai faktor ekspansi $2\times$ (mulai dari 4 elemen pada item pertama), tetapi **tidak pernah melakukan auto-shrinking** saat `RemoveAt` agar tidak mengejutkan user dengan alokasi array baru—penyusutan hanya terjadi jika Anda memanggil `TrimExcess()`.

> [!IMPORTANT]
> **Di dunia nyata:** Bila jumlah elemen perkiraan sudah diketahui (misalnya membaca 10.000 baris hasil query database), selalu inisialisasi `new List<T>(expectedCount)` untuk menghilangkan seluruh $\approx \log_2(10000) \approx 14$ kali alokasi dan penyalinan array sementara.

> [!WARNING]
> **Jebakan:** Menggunakan `InsertAt(0, item)` atau `RemoveAt(0)` pada `DynamicArray`/`List<T>` di dalam loop—setiap pemanggilan memakan $\Theta(n)$ pergeseran elemen sehingga loop $n$ kali berubah diam-diam menjadi $\Theta(n^2)$! Gunakan `CircularDeque` (Modul M04) untuk operasi di kedua ujung.

---

## Latihan

[Pembahasan dan solusi bekerja](solusi/README.md).

1. **Teori:** Hitung total exact `TotalElementCopies` setelah melakukan $n = 1025$ kali `PushBack` mulai dari `initialCapacity = 4`.
2. **Implementasi:** Tambahkan metode `EnsureCapacity(int minCapacity)` pada `DynamicArray<T>` dengan aturan pertumbuhan minimum `Math.Max(Capacity * 2, minCapacity)` lalu uji batas amortized-nya.
3. **Verifikasi:** Jalankan `dotnet test -c Release` di folder `kode/` dan amati hasil uji anti-thrashing.

---

## Ringkasan

- `DynamicArray<T>` mencapai $O(1)$ amortized untuk `PushBack` dan `PopBack` dengan menjaga kapasitas di antara $25\%$ dan $100\%$.
- Quarter-shrinking di $1/4$ mencegah thrashing $\Theta(n)$ saat terjadi osilasi di sekitar batas $50\%$.
- `InsertAt` dan `RemoveAt` di awal/tengah tetap $\Theta(n)$ karena pergeseran memori kontigu.

---

← [01 · Model memori runtime & representasi data](../01-model-memori-runtime/README.md) · [Bagian I](../README.md) · [Silabus](../../../SILABUS.md) · [03 · Linked list & probabilistic skip list](../03-linked-list-dan-skip-list/README.md) →
