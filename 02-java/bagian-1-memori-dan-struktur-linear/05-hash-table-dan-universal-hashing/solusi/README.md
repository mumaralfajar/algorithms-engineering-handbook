# Pembahasan latihan · Modul 05

## 1. Peluang bucket berisi tepat delapan key

Dengan pendekatan Poisson berparameter $\lambda=0{,}75$:
$P(X=8)=e^{-0.75}0.75^8/8! \approx 1{,}17 \cdot 10^{-6}$, atau sekitar $0{,}000117\%$ untuk bucket tertentu. Ini adalah aproksimasi pada model hashing acak, bukan jaminan adversarial untuk hash table tertentu.

## 2. Peta primitif `int` ke `long`

Gunakan `int[] keys`, `long[] values`, `int[] dib`, serta `byte[] state` terpisah untuk menandai slot kosong/terisi (agar setiap nilai `int` tetap dapat disimpan). Probe Robin Hood menyimpan jarak dari home bucket; jika jarak entri yang datang melampaui jarak entri di slot, tukar key, value, dan jarak, lalu lanjutkan probing. Saat menghapus, geser entri berikutnya ke belakang selama slot berikutnya terisi dan DIB-nya positif, kurangi DIB satu, lalu kosongkan slot terakhir. Resize mengalokasikan tabel baru dan memasukkan ulang entri. Rata-rata operasi $O(1)$ pada load factor terkontrol; worst-case $O(n)$, dan ruang tabel $O(n)$.

## 3. Verifikasi

Bandingkan hasil 5.000 operasi put/get/remove acak dengan `HashMap<Integer, Long>`. Sertakan key negatif, nilai `Long.MIN_VALUE`, collision, resize, dan penghapusan beruntun.
