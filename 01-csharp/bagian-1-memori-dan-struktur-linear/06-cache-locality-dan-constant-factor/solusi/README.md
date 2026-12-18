# Pembahasan — Cache locality

## 1. Utilisasi AoS

Field yang dibaca berjumlah $4+8=12$ byte dari struct 40 byte, sehingga byte berguna per elemen adalah $12/40=0{,}30=30\%$. Artinya 70% payload struct tidak dipakai operasi tersebut. Persentase ini ukuran pemanfaatan data, bukan jaminan bahwa tepat 30% dari setiap cache line miss; alignment, padding, dan jumlah elemen per line juga berpengaruh.

## 2. Transpose cache-oblivious

Untuk submatriks persegi berukuran lebih dari 16, bagi sisi pada titik tengah menjadi empat kuadran. Transpose dua kuadran diagonal secara rekursif; untuk dua kuadran off-diagonal, tukar setiap pasangan `A[i,j]`/`A[j,i]` yang bersesuaian dan transpose blok secara rekursif. Untuk daun kecil, tukar `A[i,j]` dengan `A[j,i]` hanya untuk `i<j`. Cara ini memproses seluruh pasangan off-diagonal sekali dan membiarkan diagonal tetap, sehingga hasil sama dengan transpose matematis. Kompleksitas waktu $O(n^2)$, stack rekursi $O(\log n)$ (di luar array). Untuk panjang tak habis dibagi dua, rentang kuadran menggunakan batas tengah integer sehingga tidak melewatkan indeks; uji `n=97` termasuk ukuran ganjil.

## 3. Pengukuran

Bandingkan hasil dengan transpose referensi pada matriks persegi kecil/ganjil. Benchmark locality harus memakai data lebih besar dari cache dan memisahkan biaya alokasi dari kernel; satu run kecil tidak cukup untuk menyimpulkan peningkatan cache.
