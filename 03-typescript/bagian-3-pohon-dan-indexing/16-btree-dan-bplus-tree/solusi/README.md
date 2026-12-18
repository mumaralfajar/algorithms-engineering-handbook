# Pembahasan latihan — Modul 16

## 1. Estimasi tinggi B+Tree

Halaman 4 KiB menampung kira-kira `4096 / (8-byte key + 8-byte pointer) = 256` pasangan, dengan mengabaikan header dan separator tambahan. Jika halaman terisi separuh, fan-out efektif internal sekitar 128 dan leaf memuat sekitar 128 key. Untuk pohon dengan akar bercabang minimal dua, kapasitas pada tinggi `h` edge kira-kira `2 × 128^(h-1) × 128`; pada `h=3` hanya sekitar 4,2 juta key, sedangkan `h=4` sudah lebih dari 500 juta. Maka batas konservatif berdasarkan asumsi itu adalah sekitar 4 edge (5 tingkat halaman) untuk $10^8$ key.

Angka nyata tergantung ukuran record pointer, separator, header, fill factor, dan apakah tinggi dihitung sebagai edge atau tingkat. Fan-out maksimum 256 memberi batas lebih dangkal; estimasi minimum occupancy dipakai untuk "tinggi maksimal".

## 2. Menghitung utilisasi leaf

Tambahkan penghitung `leafKeyCount` dan `leafCapacity` pada leaf. Rasio utilisasi leaf adalah `leafKeyCount / leafCapacity`; untuk seluruh indeks, jumlahkan key dan kapasitas leaf yang dikunjungi agar rasio global tertimbang, bukan merata-ratakan persentase tiap halaman. Saat split, distribusikan key sesuai aturan minimum occupancy; setelah delete, update penghitung setelah borrow/merge.

Perhitungan agregat penuh memerlukan $O(L)$ untuk `L` leaf kecuali metrik dipelihara saat mutasi; pemeliharaan counter global memberi query $O(1)$ dengan update $O(1)$ tambahan per perubahan leaf. `deleteRange` lebih rumit karena sibling redistribution dan parent separator harus tetap valid.
