# Solusi latihan P01

## 1. Estimasi payload

Untuk 250.000 nilai, array `int[]` memerlukan
$250.000\cdot4=1.000.000$ byte (sekitar 1 MB). Dengan asumsi array referensi
4 byte dan satu wrapper 16 byte per elemen, payload referensi berukuran
1.000.000 byte dan wrapper 4.000.000 byte, total sekitar 5 MB sebelum header,
alignment, dan metadata koleksi. Jadi estimasi boxed lima kali payload
primitif. Pembuatan/penulisan semua elemen memerlukan $\Theta(N)$ waktu;
memori keduanya $\Theta(N)$.

## 2. Perbedaan generic representation

`List<int>` pada .NET menggunakan generic value type dan menyimpan elemen
`int` secara inline di backing array; tidak ada satu objek boxing per item
dalam operasi generik biasa. Java `List<Integer>` memakai reference bertipe
`Integer`; setiap elemen yang tidak memakai cache wrapper menunjuk objek
boxed, sehingga ada biaya referensi dan objek. Secara asimtotik keduanya
$O(N)$ ruang, tetapi constant factor, locality, dan alokasi berbeda. Ukuran
real runtime harus diukur; iterasi atas $N$ elemen tetap $\Theta(N)$.
