# Solusi latihan — Modul 29

[← Kembali ke modul](../README.md)

### Latihan 1 — Floyd–Warshall
Nilai awal `d[0,2]=9`. Pada fase k=1, kandidat `d[0,1]+d[1,2]=2+3=5`; pembaruan memilih 5.

### Latihan 2 — Telescoping potensial
Untuk path `v0=s,…,vr=t`, jumlah reweighted ialah `Σ(w_i+h(v_i)-h(v_{i+1})) = Σw_i+h(s)-h(t)`. Semua path s→t mendapat koreksi sama, sehingga argmin tidak berubah.

### Latihan 3 — Pilih Floyd–Warshall
Untuk graf padat, implementasi sederhana dan matriks jarak hasilnya berguna; Floyd juga langsung menerima sisi negatif selama tak ada siklus negatif. Johnson lebih menarik pada graf sparse dengan banyak simpul, jika sisi negatif ada tetapi tidak ada siklus negatif.
