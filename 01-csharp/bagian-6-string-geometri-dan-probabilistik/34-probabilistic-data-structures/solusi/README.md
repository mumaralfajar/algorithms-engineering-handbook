# Solusi Modul 34

## Pembahasan latihan

1. Item tersimpan pasti memiliki semua bit set. Key berbeda yang berbagi seluruh indeks juga lolos (false-positive); satu bit nol cukup menolak query.
2. Estimasi 15≥12; collision dapat menambah hitungan. Mengambil minimum antar-row mengurangi overestimate, tetapi hasil tetap tidak kurang dari nilai sebenarnya.
