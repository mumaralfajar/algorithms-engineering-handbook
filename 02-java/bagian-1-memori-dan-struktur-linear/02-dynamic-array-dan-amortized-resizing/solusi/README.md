# Pembahasan latihan · Modul 02

## 1. Salinan pada ekspansi $1{,}5\times$

Jika kapasitas berturut-turut adalah $C_0, 1{,}5C_0, \ldots, C_k$, jumlah elemen yang disalin adalah
$C_0 + \cdots + C_{k-1} < C_k/(1-1/1{,}5)=3C_k$.
Karena kapasitas terakhir kurang dari $1{,}5n$ setelah `n` elemen dimasukkan, jumlah salinan dibatasi kurang dari $4{,}5n$ (ditambah konstanta kapasitas awal). Maka total salinan $\Theta(n)$ dan biaya amortized per `pushBack` adalah $O(1)$.

## 2. `ensureCapacity(minCapacity)`

Jika kapasitas sudah cukup, jangan mengubah array. Jika tidak, mulai dari kapasitas saat ini (atau kapasitas minimum legal) dan gandakan sampai cukup, tetapi jika penggandaan berisiko overflow atau tetap di bawah permintaan, pilih langsung `minCapacity`. Salin tepat `size` elemen ke buffer baru lalu ganti referensi buffer; jangan mengubah `size`. Invariant yang diuji: semua elemen lama tetap pada indeks yang sama, `size` tetap, dan kapasitas baru $\ge$ permintaan. Satu pemanggilan menyalin $O(size)$ elemen; rangkaian append tetap $O(1)$ amortized ketika pertumbuhan geometris dipakai.

## 3. Verifikasi

Jalankan test Maven modul, termasuk kasus kapasitas awal nol, permintaan yang melampaui beberapa doubling, dan kapasitas yang sudah mencukupi.
