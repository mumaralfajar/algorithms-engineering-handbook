# Modul 05 · Hash table: chaining, open addressing & universal hashing

> **Track:** Java (Java 25 / Maven) · **Bagian I:** Memori & struktur data linear · **Estimasi:** ±4 jam · **Prasyarat:** F05 · Probabilitas diskrit & M01 · Model memori runtime.

`HashMap<K, V>` di Java memberi lookup ber-waktu konstan ekspektasian bila hash menyebarkan key dengan baik. Modul ini membuktikan jaminan Universal Hashing untuk key yang tetap dan dipilih independen dari fungsi hash acak, mengimplementasikan Separate Chaining serta **Robin Hood Open Addressing** dari nol, dan membedah detail implementasi `HashMap` pada Java 25. Universal hashing membatasi ekspektasi kolisi untuk model tersebut; ia tidak menghapus worst case dan tidak dengan sendirinya melindungi dari adversary adaptif yang dapat memilih key setelah mengamati hash.

---

## Tujuan pembelajaran

Setelah menyelesaikan modul ini, Anda mampu:
1. Membuktikan batas kolisi $\Pr\{h(x) = h(y)\} \le 1/m$ pada Carter-Wegman Universal Hashing.
2. Mengimplementasikan Separate Chaining dan Open Addressing Robin Hood (dengan backward-shift deletion).
3. Menjelaskan mekanisme treeification Red-Black Tree pada `java.util.HashMap` saat bucket padat.

---

## 1. Analisis matematis Universal Hashing & Treeification Java

Untuk dua key tetap berbeda yang dipilih tanpa mengetahui pilihan acak `h`, keluarga universal memenuhi $\Pr_{h \in \mathcal{H}}\{h(x) = h(y)\} \le 1/m$. Untuk himpunan key tetap yang independen dari `h`, linearitas ekspektasi memberi ekspektasi kolisi berpasangan yang dibatasi dan ekspektasi panjang bucket `O(1+α)` (untuk chaining). Pernyataan probabilistik ini bukan jaminan terhadap setiap pilihan `h`: worst-case suatu fungsi tetap dapat menaruh semua key di satu bucket. Jaminan juga tidak otomatis berlaku jika attacker dapat mengamati `h` lalu memilih key secara adaptif.

$$
E[X_x] \le \frac{n-1}{m}
$$

Di sini $X_x$ adalah jumlah key lain dalam bucket yang sama dengan key tetap $x$; bucket load yang mencakup $x$ sendiri memiliki ekspektasi paling banyak $1+(n-1)/m$.

Untuk integer 32-bit penuh pada `long` 64-bit tanpa overflow, implementasi memecah kunci menjadi dua bagian 16-bit $(lo, hi)$ lalu menghitung $((a_1 \cdot lo + a_2 \cdot hi + b) \bmod (2^{31}-1)) \bmod m$.

**Apa mitigasi collision pada `HashMap` Java 25?**
Implementasi OpenJDK 25 menggunakan tree bin pada bucket padat; source menetapkan threshold treeification 8 dan kapasitas minimum 64. Ini adalah detail implementasi, bukan kontrak bahwa semua pola collision/adversary memiliki lookup worst-case `O(log n)`: perilaku tree bin juga bergantung pada hash dan kemampuan membandingkan key. Lihat [Java 25 `HashMap` API](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/HashMap.html) dan [source OpenJDK 25](https://github.com/openjdk/jdk/blob/jdk-25-ga/src/java.base/share/classes/java/util/HashMap.java). Jangan menyamakan mitigasi ini dengan bukti universal-hashing terhadap key adaptif.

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
> **Model serangan:** Batas universal berlaku atas pemilihan hash acak untuk key-key yang tetap/independen. Jika hash seed diketahui, fungsi hash dapat diserang dengan input yang disesuaikan; randomization bukan bukti bahwa worst-case telah hilang. Selain itu, `HashMap<Integer, Long>` melakukan boxing; gunakan struktur primitif bila representasi datanya memang primitif.

> [!WARNING]
> **Jebakan:** Menggunakan objek mutable sebagai key `HashMap` lalu mengubah field yang memengaruhi `hashCode()` setelah objek dimasukkan ke map—entri akan "hilang" selamanya karena berada di bucket hash lama!

---

## Latihan

1. **Teori:** Berapa probabilitas sebuah bucket pada `HashMap` acak mencapai panjang $8$ dengan $\alpha = 0{,}75$ menurut distribusi Poisson ($e^{-0.75} 0.75^8 / 8!$)?
2. **Implementasi:** Ubah `RobinHoodHashTable` menjadi spesialisasi primitif `IntLongRobinHoodMap` (tanpa boxing `Integer`/`Long`) dan uji dengan 5.000 operasi.
3. **Verifikasi:** Jalankan `.\mvnw.cmd -B test` di folder `kode/`.

---

## Ringkasan

**Solusi latihan:** [Lihat pembahasan](solusi/README.md).

- Universal hashing memberi ekspektasi panjang rantai $O(1+\alpha)$ untuk himpunan key tetap yang independen dari fungsi hash acak; bukan jaminan worst-case/adaptif.
- Robin Hood Hashing menekan variansi DIB dan menghapus entri lewat backward-shift tanpa tombstone.
- Source OpenJDK 25 memakai treeification pada bucket padat (threshold detail implementasi); jangan menganggap ini sebagai jaminan API untuk melawan semua collision atau key adaptif.

---

← [04 · Stack, queue, circular deque & monotonic structures](../04-stack-queue-deque-dan-monotonic/README.md) · [Bagian I](../README.md) · [Silabus](../../../SILABUS.md) · [06 · Cache locality, memory pooling & constant factor](../06-cache-locality-dan-constant-factor/README.md) →
