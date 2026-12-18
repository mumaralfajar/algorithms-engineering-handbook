# Pembahasan latihan · Modul 06

## 1. Pengurangan object header

`ParticleRecord[100_000]` berisi 100.000 record terpisah, sehingga ada 100.000 object header record (selain header array). `ParticleSoA` tidak membuat objek partikel per elemen; ia membuat satu objek pemilik dan lima array primitif. Jadi jumlah header objek per-partikel berkurang dari 100.000 menjadi nol; tetap ada header untuk lima array dan pemilik. Ini perbandingan jumlah objek, bukan ukuran total byte, dan tidak mengasumsikan objek pembungkus tambahan.

## 2. Perkalian matriks blocked `i-k-j`

Untuk setiap tile baris `i` dan dimensi dalam `k`, baca `a[i*n+k]` sekali, lalu iterasikan `j` dalam blok untuk memperbarui `c[i*n+j] += aik * b[k*n+j]`. Batasi setiap tile dengan `min(start + blockSize, n)` agar ukuran yang tidak habis dibagi blok tetap benar; inisialisasi `c` ke nol. Tiga loop tetap melakukan $\Theta(n^3)$ operasi aritmetika dan memakai ruang tambahan $O(1)$ di luar matriks. Urutan `j` berurutan memanfaatkan cache line pada `b` dan `c`; nilai `blockSize` perlu diukur pada hardware target.

## 3. Verifikasi

Bandingkan hasil untuk matriks kecil dengan perkalian sederhana, termasuk ukuran ganjil dan blok yang lebih besar daripada dimensi matriks.
