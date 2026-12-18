# Solusi latihan — Modul 40

## Ski rental dan LRU

Dengan B=10 dan strategi menyewa sampai 10 hari:

| Durasi D | Biaya online | Optimum |
|---:|---:|---:|
| 4 | 4 | 4 |
| 10 | 10 | 10 |
| 13 | 20 (10 sewa + 10 beli) | 10 |

Rasio maksimum pada tabel 2. Secara umum D≤B memberi biaya D=optimum; D>B memberi 2B dan optimum B, jadi ≤2.

LRU kapasitas dua untuk `A,B,A,C`: miss pada A dan B; A berikutnya hit dan menjadi MRU; C miss, mengusir B. Total 3 miss. Algoritma optimum clairvoyant juga mendapat setidaknya tiga: A dan B pertama kali harus dimuat, lalu C yang berbeda harus dimuat.
