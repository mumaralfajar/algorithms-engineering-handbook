# Solusi latihan P03

## 1. Transfer scan

Data berukuran $1.000.000\cdot4=4.000.000$ byte. Dengan cache line 64 byte,
scan berurutan memerlukan $4.000.000/64=62.500$ line fetch (abaikan alignment
awal dan efek prefetch). Ini $\Theta(n)$ waktu dan ruang input $\Theta(n)$;
perhitungan line dilakukan konstan waktu.

## 2. AoS dan SoA

AoS menyimpan titik sebagai objek/struct dengan `x,y,z`; membaca hanya `x`
tetap membawa cache line berisi field yang tidak dipakai, dan layout objek
terpisah menambah pointer chasing. SoA menyimpan `xs`, `ys`, `zs` pada array
terpisah sehingga loop `x` membaca rentang kontigu tanpa memuat komponen lain.
Keduanya melakukan $\Theta(n)$ waktu dan $\Theta(n)$ ruang. SoA mengurangi
bytes yang dibaca bila komponen lain tak diperlukan; AoS dapat lebih cocok
bila tiap operasi memakai semua koordinat. Ukuran elemen dan hasil cache
aktual perlu diukur pada runtime target.
