# Modul 05 · Hash table: chaining, open addressing & universal hashing

> **Track:** Java (Java 25 / Maven) · **Bagian I:** Memori & struktur data linear · **Estimasi:** ±4 jam · **Prasyarat:** F05 · Probabilitas diskrit & M01 · Model memori runtime.

`HashMap<K, V>` di Java adalah struktur lookup $O(1)$ ekspektasi yang sangat matang, lengkap dengan treeification ke Red-Black Tree untuk menangkis serangan HashDoS. Modul ini membuktikan jaminan Universal Hashing, mengimplementasikan Separate Chaining serta **Robin Hood Open Addressing** dari nol, dan membedah internal `HashMap` Java 25.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan batas kolisi $\Pr\{h(x) = h(y)\} \le 1/m$ pada Carter-Wegman Universal Hashing.
2. Mengimplementasikan Separate Chaining dan Open Addressing Robin Hood (dengan backward-shift deletion).
3. Menjelaskan mekanisme treeification Red-Black Tree pada `java.util.HashMap` saat bucket padat.

---

## 1. Analisis matematis Universal Hashing & Treeification Java

Dengan memilih fungsi hash acak dari keluarga universal $\mathcal{H}$, $\Pr_{h \in \mathcal{H}}\{h(x) = h(y)\} \le 1/m$, sehingga ekspektasi panjang rantai per bucket adalah:

$$
E[N_x] \le \frac{n}{m} = \alpha
$$

Untuk integer 32-bit penuh pada `long` 64-bit tanpa overflow, kita memecah kunci menjadi dua bagian 16-bit $(lo, hi)$ lalu menghitung $((a_1 \cdot lo + a_2 \cdot hi + b) \bmod (2^{31}-1)) \bmod m$.

**Bagaimana `HashMap` Java 25 mencegah serangan HashDoS?**
Jika sebuah bucket di `HashMap` menerima $\ge 8$ entri (`TREEIFY_THRESHOLD = 8`) dan total kapasitas tabel $\ge 64$, `HashMap` otomatis mengubah linked list bucket tersebut menjadi **Red-Black Tree** (bila key mengimplementasikan `Comparable`), sehingga lookup worst-case turun dari $O(n)$ menjadi $O(\log n)$!

---

## 2. Visualisasi Robin Hood Probing

```mermaid
flowchart LR
    K["Insert (key, DIB=0)"] --> C{"occupied[idx]?"}
    C -- "false" --> W["Tulis di slot idx"]
    C -- "true" --> D{"dibs[idx] < DIB baru?"}
    D -- "true" --> S["Swap dengan entri di slot, lanjut probe"]
    D -- "false" --> N["idx = (idx + 1) % cap, DIB++"]
```

---

## 3. Implementasi & verifikasi

Project Maven mandiri tersedia di [kode/pom.xml](kode/pom.xml):
- [UniversalHasher.java](kode/src/main/java/com/handbook/dsa/m05/UniversalHasher.java), [ChainingHashTable.java](kode/src/main/java/com/handbook/dsa/m05/ChainingHashTable.java), dan [RobinHoodHashTable.java](kode/src/main/java/com/handbook/dsa/m05/RobinHoodHashTable.java).
- [HashTableTest.java](kode/src/test/java/com/handbook/dsa/m05/HashTableTest.java): fuzz 4.000 operasi melawan `HashMap<Integer, Integer>` dan uji `maxProbeDistance() < 32` pada $n=6000$.

> [!IMPORTANT]
> **Di dunia nyata:** Pada `HashMap` ber-kunci primitif besar di Java, `HashMap<Integer, Long>` tetap melakukan boxing pada setiap `put`/`get`. Untuk graf/cache berskala jutaan entri, gunakan open addressing primitive array seperti `RobinHoodHashTable` (memakai `int[]` dan `long[]` tanpa boxing).

> [!WARNING]
> **Jebakan:** Menggunakan objek mutable sebagai key `HashMap` lalu mengubah field yang memengaruhi `hashCode()` setelah objek dimasukkan ke map—entri akan "hilang" selamanya karena berada di bucket hash lama!

---

## Latihan

1. **Teori:** Berapa probabilitas sebuah bucket pada `HashMap` acak mencapai panjang $8$ dengan $\alpha = 0{,}75$ menurut distribusi Poisson ($e^{-0.75} 0.75^8 / 8!$)?
2. **Implementasi:** Ubah `RobinHoodHashTable` menjadi spesialisasi primitif `IntLongRobinHoodMap` (tanpa boxing `Integer`/`Long`) dan uji dengan 5.000 operasi.
3. **Verifikasi:** Jalankan `.\mvnw.cmd -B test` di folder `kode/`.

---

## Ringkasan

- Universal Hashing memberi ekspektasi panjang rantai $O(1+\alpha)$ terhadap input adversial.
- Robin Hood Hashing menekan variansi DIB dan menghapus entri lewat backward-shift tanpa tombstone.
- `HashMap` Java 25 memakai treeification ke Red-Black Tree pada bucket $\ge 8$ entri untuk melindungi worst-case $O(\log n)$.

---

← [04 · Stack, queue, circular deque & monotonic structures](../04-stack-queue-deque-dan-monotonic/README.md) · [Bagian I](../README.md) · [Silabus](../../../SILABUS.md) · [06 · Cache locality, memory pooling & constant factor](../06-cache-locality-dan-constant-factor/README.md) →
