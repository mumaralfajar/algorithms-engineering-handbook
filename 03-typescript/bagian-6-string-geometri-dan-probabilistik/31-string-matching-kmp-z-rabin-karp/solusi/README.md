# Solusi latihan — Modul 31

[← Kembali ke modul](../README.md)

### Latihan 1 — Prefix function
Untuk `ababaca`, hasil `π` adalah `[0,0,1,2,3,0,1]`. Pada indeks 4 (`b`), border `aba` panjang 3; karakter `c` mematahkan kandidat itu lalu fallback ke `π[1]=0`, dan `c` tidak cocok dengan awal pattern.

### Latihan 2 — Fallback KMP
Setelah mismatch, set panjang prefix cocok menjadi `π[4]` untuk prefix yang sebelumnya cocok sepanjang lima karakter. Suffix dari teks yang sudah dibaca tetap menjadi prefix pattern, sehingga pointer teks tetap pada karakter mismatch; hanya pointer pattern yang mundur.

### Latihan 3 — Collision
Hash bukan fungsi injektif untuk semua substring: dua potongan berbeda dapat menghasilkan nilai sama. Verifikasi exact membuat hash match sebagai filter kandidat dan menjaga kebenaran hasil.
