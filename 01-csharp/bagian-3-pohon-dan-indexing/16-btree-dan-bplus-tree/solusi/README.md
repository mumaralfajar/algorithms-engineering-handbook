# Pembahasan — B-Tree dan B+Tree

## 1. Tinggi dengan halaman 4 KiB

Dengan kunci dan pointer 8 byte, node internal dapat memiliki sekitar 256 pointer anak (256 pointer dan 255 separator memakai 4.088 byte sebelum header). Jika leaf menyimpan pasangan kunci-nilai berupa kunci 8 byte dan pointer nilai 8 byte, kapasitasnya sekitar 256 entri juga. Maka $10^8$ entri memerlukan sekitar 390.625 leaf; level di atasnya sekitar 1.526 node, lalu 6 node, lalu 1 root. Itu empat level node, atau tinggi tiga edge dari root ke leaf. Ini hitungan maksimum ideal tanpa header, slot array, sibling pointer, atau ruang cadangan; implementasi nyata memiliki fanout lebih kecil dan karenanya dapat lebih tinggi.

## 2. Prefix compression

Urutkan key pada leaf dan simpan prefix bersama sekali, lalu tiap suffix relatif terhadap key sebelumnya (misalnya prefix length + suffix bytes). Lookup binary-search harus membandingkan key logis hasil rekonstruksi, bukan offset byte mentah. Split leaf perlu membangun ulang encoding pada kedua halaman karena prefix awal berubah; ukur byte terpakai, bukan hanya jumlah kunci. Kompresi mengurangi I/O bila mengurangi jumlah halaman; biaya encode/decode sebanding dengan byte key yang diproses.

## 3. Kebenaran dan biaya

Setiap entry tetap harus bisa dibandingkan dan dipulihkan persis; split/merge mempertahankan urutan serta tautan leaf. Pencarian mengunjungi $O(\log_f n)$ halaman internal dan scan rentang menambah halaman hasil secara sekuensial.
