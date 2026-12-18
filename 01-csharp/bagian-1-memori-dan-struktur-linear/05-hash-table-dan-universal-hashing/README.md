# Modul 05 · Hash table: chaining, open addressing & universal hashing

> **Track:** C# (C# 14 / .NET 10) · **Bagian I:** Memori & struktur data linear · **Estimasi:** ±4 jam · **Prasyarat:** F05 · Probabilitas diskrit & M01 · Model memori runtime.

Hash table dapat memberi lookup, insert, dan delete dalam $O(1)$ ekspektasi pada asumsi distribusi hash yang sesuai, tetapi kinerja riilnya juga bergantung pada **strategi resolusi kolisi** (Separate Chaining vs Open Addressing dengan Robin Hood hashing). Universal hashing membatasi ekspektasi kolisi untuk himpunan kunci tetap yang dipilih independen dari fungsi acak; ia tidak menghapus worst-case collision dan bukan jaminan umum terhadap adversary adaptif yang dapat mempelajari fungsi hash. Modul ini membandingkannya dengan `Dictionary<TKey, TValue>` .NET.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan batas kolisi pasangan kunci tetap yang independen dari pilihan hash pada Carter-Wegman Universal Hashing dan ekspektasi panjang rantai $O(1 + \alpha)$.
2. Mengimplementasikan Separate Chaining serta Open Addressing **Robin Hood Hashing** dengan backward-shift deletion.
3. Menjelaskan arsitektur internal `Dictionary<TKey, TValue>` di .NET 10 dan bahaya HashDoS.

---

## 1. Analisis matematis Universal Hashing

Jika fungsi hash bersifat tetap dan deterministik, penyerang dapat mengirim $n$ kunci yang semuanya jatuh ke bucket yang sama sehingga lookup merosot menjadi $\Theta(n)$. Solusinya adalah memilih fungsi hash secara acak saat startup dari keluarga $\mathcal{H}$ yang **universal**:

$$
\forall x \neq y \in U, \quad \Pr_{h \in \mathcal{H}}\{h(x) = h(y)\} \le \frac{1}{m}
$$

Probabilitas di atas mengambil acak atas pemilihan $h$; pasangan $x,y$ dianggap sudah tetap sebelum $h$ dipilih, dan distribusi kunci tidak boleh bergantung pada hasil pilihan tersebut. Untuk Carter–Wegman modular, domain kunci juga harus dipetakan ke residu yang berbeda modulo $p$. Jaminan ini adalah ekspektasi pasangan, bukan jaminan bahwa collision tidak terjadi atau bahwa setiap input memiliki rantai pendek: untuk setiap seed/fungsi tertentu tetap mungkin ada $n$ kunci yang bertabrakan dan biaya worst-case lookup mencapai $\Theta(n)$. Jika adversary dapat mengamati atau mengadaptasi kunci terhadap hash/seed yang dipakai, asumsi independensi gugur; universal hashing sendiri tidak memberi jaminan umum terhadap adversary adaptif.

Dengan **Indicator Random Variable** $X_y = I\{h(y) = h(x)\}$ dan Linearity of Expectation (F05), untuk himpunan $n$ kunci tetap yang independen dari $h$ serta load factor $\alpha = n/m$, ekspektasi jumlah kunci lain di bucket yang sama dengan $x$ adalah:

$$
E[N_x] = \sum_{y \neq x} \Pr\{h(y) = h(x)\} \le \sum_{y \neq x} \frac{1}{m} \le \frac{n}{m} = \alpha
$$

Dengan memilih $p = 2^{61} - 1$ (prima Mersenne) dan $a \in \{1, \dots, p-1\}, b \in \{0, \dots, p-1\}$ acak:

$$
h_{a,b}(k) = ((a \cdot k + b) \bmod p) \bmod m
$$

---

## 2. Visualisasi Robin Hood Hashing & Backward-Shift Deletion

```mermaid
flowchart LR
    K["Insert (key, DIB=0)"] --> C{"Slot[idx] terisi?"}
    C -- "Tidak" --> W["Simpan langsung di Slot[idx]"]
    C -- "Ya" --> D{"Slot.DIB < DIB baru?"}
    D -- "Ya (Robin Hood Swap)" --> S["Tukar entri, lanjut probe entri lama"]
    D -- "Tidak" --> N["idx = (idx + 1) % cap, DIB++"]
```

Berbeda dari linear probing biasa yang menumpuk cluster panjang dan meninggalkan tombstone saat menghapus, Robin Hood menukar entri yang jaraknya dari bucket asal (**DIB — Distance from Initial Bucket**) lebih kecil, sehingga variansi panjang probe menyusut drastis (memungkinkan early-exit saat `Slot.DIB < dib`).

---

## 3. Implementasi & perbandingan dengan `Dictionary<TKey, TValue>`

Project mandiri tersedia di [kode/HashTableLab.slnx](kode/HashTableLab.slnx):
- [UniversalHasher.cs](kode/src/HashTableLab/UniversalHasher.cs): implementasi Carter-Wegman memakai `UInt128` tanpa overflow.
- [ChainingHashTable.cs](kode/src/HashTableLab/ChainingHashTable.cs) & [RobinHoodHashTable.cs](kode/src/HashTableLab/RobinHoodHashTable.cs): masing-masing lengkap dengan `AssertInvariants()`.
- [HashTableTests.cs](kode/tests/HashTableLab.Tests/HashTableTests.cs): fuzz test 4.000 operasi melawan `Dictionary<int, int>` serta verifikasi `MaxProbeDistance` tetap bounded pada load factor $0.75$.

**Internal `Dictionary<TKey, TValue>` .NET 10:** Memakai array `int[] _buckets` + array kontigu `Entry[] _entries` (separate chaining berbasis indeks array, bukan linked list objek di heap—sehingga cache-friendly!) dan me-resize ke bilangan prima berikutnya saat penuh.

> [!IMPORTANT]
> **Di dunia nyata:** Implementasi `string.GetHashCode()` dan hash koleksi merupakan detail runtime; dokumentasi .NET menyatakan hash code tidak boleh dipakai sebagai nilai stabil lintas proses/versi ([`String.GetHashCode`](https://learn.microsoft.com/dotnet/api/system.string.gethashcode?view=net-10.0)). Jangan menganggap randomisasi runtime sebagai kontrak keamanan terhadap semua adversary. Untuk key custom, implementasikan `GetHashCode()` konsisten dengan `Equals`; `HashCode.Combine(...)` membantu menggabungkan komponen, tetapi tidak dengan sendirinya membuktikan collision-resistance.

> [!WARNING]
> **Jebakan:** Menggunakan Open Addressing dengan tombstone tanpa pernah membersihkan atau me-rehash saat jumlah tombstone tinggi—meski `Count` kecil, pencarian miss tetap harus menelusuri seluruh rantai tombstone hingga $\Theta(m)$! Backward-shift deletion pada Robin Hood mencegah masalah ini sepenuhnya.

---

## Latihan

[Pembahasan dan solusi bekerja](solusi/README.md).

1. **Teori:** Buktikan bahwa untuk setiap pasangan $x \neq y \in \{0, \dots, p-1\}$, terdapat tepat satu pasangan $(a, b)$ yang memetakan keduanya ke residu $(r, s) \pmod p$ dengan $r \neq s$, dan hitung $\Pr\{h_{a,b}(x) = h_{a,b}(y)\}$.
2. **Implementasi:** Tambahkan auto-shrinking (quarter-shrinking) pada `RobinHoodHashTable` saat `Count <= Capacity / 4` dan uji tidak merusak invariant.
3. **Verifikasi:** Jalankan `dotnet test -c Release` di folder `kode/` dan amati nilai `MaxProbeDistance()` pada $n = 6.000$.

---

## Ringkasan

- Universal Hashing memberi ekspektasi panjang rantai $O(1 + \alpha)$ untuk kunci tetap yang independen dari pemilihan hash; worst-case untuk satu fungsi tetap masih dapat $\Theta(n)$.
- Robin Hood Hashing memperkecil variansi DIB dan mendukung early-exit lookup serta backward-shift deletion tanpa tombstone.
- `Dictionary<TKey, TValue>` .NET menggabungkan chaining dengan array kontigu `Entry[]` untuk menjaga cache locality.

---

← [04 · Stack, queue, circular deque & monotonic structures](../04-stack-queue-deque-dan-monotonic/README.md) · [Bagian I](../README.md) · [Silabus](../../../SILABUS.md) · [06 · Cache locality, memory pooling & constant factor](../06-cache-locality-dan-constant-factor/README.md) →
