# Solusi latihan F07

## 1. Cache line

Array menyimpan $1000\cdot4=4000$ byte; dengan line 64 byte memerlukan
$\lceil4000/64\rceil=63$ line. Node yang ukurannya 32 byte berjumlah 32.000
byte, atau 500 line jika rapat dan sejajar. Pada heap yang tersebar, satu
node dapat menyentuh line sendiri, jadi hingga 1.000 line (bahkan dapat
lebih bila melintasi batas line). Angka ini mengasumsikan ukuran 8+8+16
byte yang diberikan soal; layout runtime nyata dapat berbeda. Menghitung
kapasitas memakai $O(1)$ operasi.

## 2. Binary Search dan Eytzinger

Binary Search pada array terurut melakukan akses berjarak makin jauh saat
memperkecil interval; setelah beberapa langkah, tiap probe kemungkinan
mendarat di cache line/page berbeda. Jumlah probe tetap $O(\log n)$, tetapi
locality spasial antarpobanya rendah. Eytzinger menempatkan node tree dalam
urutan breadth-first: anak suatu node berada di indeks $2i+1$ dan $2i+2$.
Layout ini memungkinkan prefetch beberapa node anak berdekatan dan
mempersiapkan jalur berikut, tetapi tidak mengubah jumlah perbandingan
asimtotik. Waktu pencarian tetap $O(\log n)$ dan penyimpanan $O(n)$.

## 3. B+Tree

Dengan fanout efektif 256, tinggi dalam page-read adalah
$\lceil\log_{256}(10^9)\rceil=\lceil3.737\ldots\rceil=4$, sebab
$256^3<10^9<256^4$. Jadi model soal memberi maksimum empat page read untuk
satu pencarian. Implementasi yang menghitung root ter-cache atau page daun
secara terpisah dapat mengubah hitungan aktual satu page, tetapi tidak batas
model $\Theta(\log_BN)$. Menghitung tinggi memakai $O(1)$ operasi logaritma.
