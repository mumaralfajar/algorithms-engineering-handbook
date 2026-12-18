# Solusi latihan — Modul 34

[← Kembali ke modul](../README.md)

### Latihan 1 — k optimal
`k≈(1000/100)·ln 2≈6.93`; pilih 7 fungsi hash (atau pembulatan terdekat yang implementasi dukung).

### Latihan 2 — Delete
Satu bit dapat ditandai oleh banyak item. Menghapus satu item dengan mematikan bit dapat menghapus bukti bagi item lain dan menghasilkan false negative. Counting Bloom filter menyimpan counter per posisi, dengan biaya memori lebih tinggi dan risiko counter overflow.

### Latihan 3 — Register HLL
Menggandakan m menurunkan galat relatif sekitar faktor `1/√2`, tetapi menggandakan memori register (dan biaya pemrosesan/merge). Tidak mengurangi error hingga separuh; untuk itu m perlu dikali empat.
