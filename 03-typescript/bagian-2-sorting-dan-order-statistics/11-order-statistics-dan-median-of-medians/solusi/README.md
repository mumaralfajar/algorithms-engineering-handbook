# Pembahasan latihan — Modul 11

## 1. Grup tujuh

Bagi elemen menjadi grup berukuran tujuh, urutkan tiap grup, lalu ambil median grup. Rekursi pemilihan pivot bekerja pada sekitar `n/7` median. Setidaknya separuh median berada pada atau di sisi tertentu dari median-of-medians; tiap grup penuh yang median-nya berada di sisi itu menyumbang setidaknya tiga elemen (atau empat jika median dihitung). Maka setidaknya sekitar `3n/14` elemen dapat dibuang pada satu sisi, dan sisi partisi yang lebih besar berukuran paling banyak `11n/14 + O(1)`. Rekurensinya:

`T(n) <= T(n/7) + T(11n/14 + O(1)) + cn`.

Jumlah koefisien rekursif `1/7 + 11/14 = 13/14 < 1`, maka dengan substitusi/recursion tree biaya linear `T(n)=O(n)`. Konstanta lebih besar daripada varian praktis Quickselect.

## 2. Introselect

Median-of-three dan partition cepat memiliki overhead kecil pada input umum, sehingga biasanya lebih cepat daripada mengurutkan grup dan memilih pivot BFPRT pada setiap iterasi. Introselect memantau progres (misalnya kedalaman atau penyusutan rentang); ketika partisi buruk berulang, ia beralih ke pivot deterministik untuk memulihkan jaminan worst-case. Kompleksitas tipikal tetap expected/empiris linear dengan fallback worst-case linear; implementasi spesifik perlu memastikan fallback menjaga batas tersebut.
