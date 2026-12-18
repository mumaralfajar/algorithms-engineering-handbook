# Solusi latihan — Modul 39

[← Kembali ke modul](../README.md)

### Latihan 1 — Star
Jika edge pertama memilih pusat dan satu leaf, edge tersisa telah tertutup oleh pusat, sehingga hasil berisi dua endpoint dan OPT hanya pusat (ukuran 1). Rasio 2, sesuai batas worst-case.

### Latihan 2 — Matching
Cover harus menyentuh setiap edge. Karena tiga edge saling lepas, vertex yang menutupi satu edge tidak dapat menutupi edge matching lain; maka `OPT≥3`.

### Latihan 3 — ε separuh
Batas kualitas membaik dari `(1−ε)OPT` menjadi `(1−ε/2)OPT`. Ukuran state DP berbasis nilai skala berbanding `1/ε`, jadi menurunkan ε separuh kira-kira menggandakan rentang/state dan waktu DP, tetap polynomial terhadap input dan `1/ε`.
