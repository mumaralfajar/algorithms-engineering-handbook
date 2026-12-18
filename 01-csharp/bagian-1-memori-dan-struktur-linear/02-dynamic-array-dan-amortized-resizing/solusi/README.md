# Pembahasan — Dynamic array

## 1. Total salinan

Mulai dengan kapasitas 4; setiap resize menggandakan kapasitas dan menyalin seluruh elemen yang sudah ada. Saat 1.025 elemen ditambahkan, resize terjadi pada batas 4, 8, 16, 32, 64, 128, 256, 512, dan 1.024. Maka
$\text{TotalElementCopies}=4+8+\dots+1024=4(2^9-1)=2.044$.
Resize terakhir menghasilkan kapasitas 2.048. Operasi yang tidak resize menyalin nol elemen.

## 2. `EnsureCapacity`

Jika `minCapacity <= Capacity`, tidak perlu tindakan. Jika tidak, pilih `newCapacity = Math.Max(Capacity * 2, minCapacity)`, alokasikan buffer baru, salin `Count` elemen, lalu ganti buffer. Periksa overflow sebelum menghitung `Capacity * 2` dan tangani batas maksimum array. Resize individual berbiaya $O(n)$, tetapi dengan pertumbuhan geometrik total biaya salinan untuk $n$ append adalah $O(n)$, sehingga biaya amortized per append $O(1)$.

## 3. Batas amortized

Untuk doubling dari kapasitas tetap, jumlah salinan paling banyak deret geometrik di bawah $2n$ (ditambah konstanta awal), bukan $n$ salinan pada setiap append. Uji batas kapasitas yang tepat sebelum/sesudah resize dan pastikan penghapusan tidak memicu resize berulang di sekitar ambang; penyusutan lazimnya hanya saat okupansi turun ke seperempat kapasitas. Tes Release memeriksa implementasi, sedangkan angka salinan di atas berlaku untuk urutan append yang ditentukan.
