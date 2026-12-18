# Solusi latihan P06

## 1. Batas delapan worker

Hukum Brent memberi
$T_8\le T_1/8+T_\infty=10^9/8+10^6=126.000.000$ unit kerja (batas atas
tersebut bukan prediksi waktu absolut). Batas bawah dari work dan span ialah
$T_8\ge\max(125.000.000,1.000.000)=125.000.000$. Selisih sempit ini
menunjukkan span kecil dibanding work dan delapan worker dapat dimanfaatkan
secara ideal. Perhitungan aritmetika $O(1)$.

## 2. Biaya salin worker

Jika tiap worker menerima salinan penuh, total data yang dipindahkan untuk
empat worker adalah $4n$ elemen, bukan $n$; alokasi dan serialisasi bisa
mendominasi kerja tiap partisi serta menambah tekanan GC. Gunakan irisan
disjoint atau `SharedArrayBuffer` dengan rentang indeks, dan kirim subtotal
kecil kembali. Penjumlahan tetap $O(n)$ work; transfer salinan penuh menambah
$O(pn)$ byte untuk $p$ worker, sedangkan partisi zero-copy sekitar $O(n)$
data dibaca sekali. Startup worker adalah biaya tetap yang juga harus
diukur.
