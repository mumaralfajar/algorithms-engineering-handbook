# Solusi latihan — Modul 39

## Vertex Cover dan FPTAS

Pilih edge `bc`; algoritma memasukkan `{b,c}`. Kedua edge `ab` dan `cd` sekarang tertutup, sehingga cover berukuran 2. Optimum juga 2: satu vertex tidak dapat menutup kedua edge `ab` dan `cd` sekaligus; `{b,c}` mencapai batas itu. Bound umum 2-approx dibuktikan dari matching edge yang dipilih, bukan dari contoh ini saja.

Knapsack kapasitas 5: item pertama dan kedua memiliki bobot `2+3=5` dan nilai `6+7=13`. Item ketiga saja bernilai 9; item pertama+ketiga melebihi kapasitas. Jadi optimum 13. Untuk ε=0.2, jaminan FPTAS setidaknya `(1−ε)OPT=10.4`; karena nilai hasil bilangan bulat, minimal 11. Hasil tetap harus feasible dan tak lebih dari optimum.
