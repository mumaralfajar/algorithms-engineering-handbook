# Pembahasan latihan · Modul 10

## 1. Ruang LSD Radix Sort

Dengan radix $R=2^r$ dan buffer stabil berukuran $n$, ruang tambahan adalah $\Theta(n+R)$: satu array bantu elemen dan penghitung/bucket sebanyak $R$. Jumlah pass $\lceil b/r\rceil$, sehingga waktu $\Theta((n+R)\lceil b/r\rceil)$ untuk implementasi counting per digit. Jika $R$ dipilih konstan, ini menjadi $\Theta(n\lceil b/r\rceil)$.

## 2. `radixSortLong64`

Lakukan delapan pass byte-per-byte, mulai dari byte paling rendah. Untuk signed `long`, urutkan secara unsigned dengan mengubah sign bit pada byte paling signifikan: transformasi key `x ^ Long.MIN_VALUE` memetakan urutan signed ke urutan unsigned. Pada pass terakhir, hitung bucket dari byte tinggi key yang ditransformasi. Setiap pass menghitung frekuensi 256 bucket, prefix sum posisi, lalu menyalin stabil ke buffer alternatif. Kompleksitas $8(n+256)=\Theta(n)$ waktu dan $O(n+256)$ ruang. Stabilitas diperlukan agar pass berikutnya mempertahankan urutan byte yang sudah diproses.

## 3. Verifikasi

Uji nilai batas `Long.MIN_VALUE`, `Long.MAX_VALUE`, nol, angka negatif/positif, duplikat, dan array kosong terhadap `Arrays.sort`.
