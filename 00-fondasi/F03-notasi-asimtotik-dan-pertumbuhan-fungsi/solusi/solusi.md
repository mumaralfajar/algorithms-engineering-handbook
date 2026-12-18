# Solusi latihan F03

## 1. Batas ketat kuadrat

Untuk setiap $n\ge1$, $10n\le10n^2$ dan $5\le5n^2$. Maka
$3n^2\le3n^2+10n+5\le18n^2$. Pilih $c_1=3$, $c_2=18$, dan $n_0=1$
dalam definisi $\Theta$; dengan demikian fungsi tersebut berada di
$\Theta(n^2)$. Verifikasi ketaksamaan hanya memerlukan $O(1)$ operasi.

## 2. Perbandingan laju

Ambil $x=\log_2 n$. Logaritma basis 2 dari $n^{\log_2 n}$ adalah $x^2$,
sedangkan dari $2^{\sqrt{\log_2 n}}$ adalah $\sqrt{x}$. Karena
$x^2/\sqrt{x}=x^{3/2}\to\infty$, fungsi pertama tumbuh lebih cepat.

Untuk pasangan kedua, pakai logaritma natural:
$\ln((\ln n)^{\log n})=\Theta(\ln n\ln\ln n)$ (pilihan basis tetap hanya
mengubah konstanta), sedangkan
$\ln(n/\log n)=\ln n-\Theta(\ln\ln n)=\Theta(\ln n)$.
Karena faktor $\ln\ln n$ tak terbatas, $(\log n)^{\log n}$ tumbuh lebih
cepat. Kedua perbandingan memerlukan waktu konstan dalam model aritmetika
simbolik, bukan waktu untuk menghitung angka besar secara eksplisit.

## 3. Jumlah logaritma

Untuk batas atas, tiap suku tidak melebihi $\log_2 n$, jadi jumlah paling
besar $n\log_2 n$. Untuk batas bawah, ambil indeks
$k=\lceil n/2\rceil,\ldots,n$. Ada setidaknya $n/2$ suku, dan tiap suku
setidaknya $\log_2(n/2)=\log_2 n-1$. Untuk $n\ge4$, nilai ini setidaknya
$\frac12\log_2 n$, sehingga jumlah setidaknya
$\frac n4\log_2 n$. Kedua batas memberi $\Theta(n\log n)$; kerja menghitung
batas menggunakan $O(1)$ aljabar.
