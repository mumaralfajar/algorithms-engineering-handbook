# Pembahasan latihan · Modul 03

## 1. Jumlah node Skip List yang diharapkan

Semua dari $n$ elemen muncul di level dasar. Peluang sebuah elemen dipromosikan ke setiap level tambahan adalah $p=1/2$, sehingga banyak node seluruh level memiliki ekspektasi
$n(1+p+p^2+\cdots)=n/(1-p)=2n$.
Ini menghitung satu node per level per elemen dan mengabaikan sentinel; batas level maksimum yang dibatasi implementasi hanya dapat menurunkan nilai tersebut.

## 2. `floorKey`

Mulai dari head di level teratas. Selama `next` ada dan `next.key <= key`, maju; jika tidak, turun satu level. Setelah level nol habis, node predecessor terakhir adalah jawaban (atau kosong bila masih head). Perbandingan `<=` penting agar key yang sama dikembalikan. Tiap level hanya melintasi jarak geometrik yang diharapkan konstan, sehingga waktu ekspektasian $O(\log n)$ dan ruang tambahan $O(1)$.

## 3. Verifikasi

Bandingkan hasil `floorKey` pada input acak dengan `TreeMap.floorKey`, termasuk key di bawah minimum, tepat sama, di antara key, dan di atas maksimum.
