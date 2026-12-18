# Modul 05 · Hash table: chaining, open addressing & universal hashing

> **Track:** TypeScript (TypeScript 7 / Node.js 24) · **Bagian I:** Memori & struktur data linear · **Estimasi:** ±4 jam
> **Prasyarat:** M01 (objek/array) dan konsep kesetaraan kunci.

Dengan load factor yang dibatasi, hash table dapat memberi biaya operasi $O(1)$ ekspektasi atas pemilihan fungsi hash untuk suatu himpunan kunci tetap yang dipilih independen dari fungsi tersebut. Itu bukan jaminan worst-case: tabrakan tetap dapat membuat satu operasi berbiaya $\Theta(n)$, dan batas universal tidak umumnya melindungi dari adversary adaptif yang memilih kunci setelah mengetahui fungsi hash. Modul ini membahas **Universal Hashing**, **Separate Chaining**, **Robin Hood Hashing** dengan backward-shift deletion, serta `Map`/`Set` pada V8.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan batas ekspektasi tabrakan $1/m$ pada keluarga fungsi hash universal Carter-Wegman.
2. Mengimplementasikan Separate Chaining serta Open Addressing Robin Hood Hashing dengan backward-shift deletion tanpa tombstone.
3. Menjelaskan cara kerja `Map` dan `Set` di V8 yang mempertahankan urutan penyisipan secara deterministik.

---

## 1. Universal hashing & batas tabrakan

Keluarga fungsi hash $\mathcal{H}$ disebut **universal** jika untuk setiap pasangan kunci berbeda $x \neq y$, ketika $h$ dipilih seragam acak dari $\mathcal{H}$:

$$
\Pr_{h \in \mathcal{H}}[h(x) = h(y)] \le \frac{1}{m}
$$

Ekspektasi di sini diambil atas pilihan acak `h`, untuk kunci tetap yang pemilihannya independen dari `h`. Untuk himpunan tetap berisi `n` kunci, ekspektasi jumlah kunci lain yang bertabrakan dengan satu kunci tertentu paling banyak $(n-1)/m$; ini memberi batas ekspektasi panjang rantai, bukan batas maksimum. Himpunan kunci tertentu masih dapat bertabrakan semua, dan jaminan tersebut tidak berlaku umum bila penyerang dapat mengadaptasi kunci setelah mengamati fungsi hash.

Untuk bilangan prima besar $p = 2^{31} - 1$ dan parameter acak $a \in \{1, \dots, p-1\}, b \in \{0, \dots, p-1\}$:

$$
h_{a,b}(x) = ((ax + b) \bmod p) \bmod m
$$

Di JavaScript/TypeScript, perkalian $a \cdot x$ ketika $a, x \approx 2^{31}$ dapat mencapai $2^{62}$, melampaui batas integer aman IEEE-754 ($2^{53} - 1$). Oleh karena itu, perhitungan modular wajib memakai `BigInt` sebelum dikonversi kembali ke indeks `number`.

---

## 2. Separate chaining vs Robin Hood hashing

Pada **Robin Hood Hashing**, setiap entri melacak Probe Sequence Length (PSL) — jaraknya dari slot asal (`home`). Saat menyisipkan entri baru yang memiliki PSL lebih besar daripada entri yang sedang menempati slot, keduanya bertukar posisi ("mengambil dari yang kaya, memberi kepada yang miskin"). Strategi ini menekan varians PSL secara drastis dan membatasi panjang probe maksimum menjadi $O(\log \log n)$ secara ekspektasi.

Untuk penghapusan tanpa meninggalkan tombstone, **Backward-Shift Deletion** menarik mundur entri-entri sesudahnya yang memiliki `psl > 0` hingga bertemu slot kosong atau entri dengan `psl === 0`.

```mermaid
flowchart TD
    INS["Probe slot i dengan PSL"] --> EMP{"Slot i kosong?"}
    EMP -- "Ya" --> PUT["Taruh entri di slot i"]
    EMP -- "Tidak" --> CMP{"PSL baru > PSL penghuni?"}
    CMP -- "Ya" --> SWP["Tukar entri baru dengan penghuni, lanjut i+1"]
    CMP -- "Tidak" --> NXT["Lanjut ke slot (i + 1) mod cap dengan PSL + 1"]
```

---

## 3. Perbandingan `Map` & `Set` V8

Di V8, `Map` dan `Set` menggunakan tabel hash deterministik (Deterministic Hash Table / OrderedHashTable) yang memisahkan tabel indeks hash dan array entri padat. Desain ini menjamin:
- Iterasi selalu mengikuti **urutan penyisipan** (insertion order) sesuai spesifikasi ECMAScript.
- Penghapusan hanya menandai slot array sebagai deleted dan memicu compaction ketika rasio ruang kosong melewati ambang batas, tanpa mengacak urutan elemen tersisa.

---

## Implementasi & verifikasi

Implementasi tersedia pada project mandiri [kode/package.json](kode/package.json):
- [kode/src/universalHasher.ts](kode/src/universalHasher.ts): `UniversalHasher` berbasis `BigInt` mod $2^{31} - 1$.
- [kode/src/chainingHashTable.ts](kode/src/chainingHashTable.ts): `ChainingHashTable<V>` dengan rehash otomatis pada load factor $0.75$.
- [kode/src/robinHoodHashTable.ts](kode/src/robinHoodHashTable.ts): `RobinHoodHashTable<V>` dengan Robin Hood swapping, backward-shift deletion, `maxProbeDistance()`, dan `assertInvariants()`.
- [kode/tests/hashTable.test.ts](kode/tests/hashTable.test.ts): uji presisi `BigInt`, 4.000 operasi fuzz oracle vs `Map`, serta verifikasi `maxProbeDistance() < 32` pada $n = 6.000$.

```powershell
Set-Location kode
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm test
```

> [!IMPORTANT]
> **Di dunia nyata:** Implementasi kamus modern seperti `HashMap` di Rust dan SwissTable/Abseil memprioritaskan open addressing ber-load-factor tinggi karena seluruh probing berada di array kontigu yang ramah CPU cache dibanding linked-list pointer chasing pada separate chaining.

> [!WARNING]
> **Jebakan:** Menggunakan objek polos `{}` sebagai hash map untuk kunci dinamis dari input pengguna rentan terhadap prototype pollution (`"__proto__"`, `"constructor"`) dan memaksa transisi Hidden Class ke dictionary mode. Selalu gunakan `Map` atau struktur hash table khusus.

---

## Latihan

> Pembahasan lengkap: [solusi latihan](solusi/README.md).

1. Buktikan bahwa pada `RobinHoodHashTable`, jika saat pencarian `get(key)` kita menemukan slot dengan `psl < currentPsl`, maka `key` dipastikan tidak ada di dalam tabel sehingga pencarian dapat berhenti dini.
2. Tambahkan dukungan shrinking pada `RobinHoodHashTable` ketika load factor turun di bawah $0.25$ dan verifikasi lewat fuzz test.

---

## Ringkasan

- Hashing universal membatasi peluang tabrakan rata-rata atas pemilihan hash acak, bukan menghilangkan kemungkinan tabrakan.
- Chaining dan open addressing memiliki trade-off berbeda; Robin Hood hashing meratakan probe sequence dan memungkinkan terminasi pencarian dini.
- Resize/shrink harus mempertahankan invariant tabel dan diuji dengan urutan operasi acak serta kunci yang bertabrakan.

← [04 · Stack, queue, circular deque & monotonic structures](../04-stack-queue-deque-dan-monotonic/README.md) · [Bagian I](../README.md) · [Silabus](../../../SILABUS.md) · [06 · Cache locality, memory pooling & constant factor](../06-cache-locality-dan-constant-factor/README.md) →
