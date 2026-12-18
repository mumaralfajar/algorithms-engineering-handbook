# Pembahasan latihan · Modul 24

## 1. Quadrangle inequality untuk biaya kuadrat

Untuk partisi prefix berbobot nonnegatif, definisikan $S(i,j)=P_j-P_i$ dan $C(i,j)=S(i,j)^2$. Untuk $a\le b\le c\le d$ dengan jumlah segmen terkait nonnegatif, selisih silang
$C(a,c)+C(b,d)-C(a,d)-C(b,c)=-2S(a,b)S(c,d)\le0$.
Jadi biaya memenuhi quadrangle inequality/Monge dalam orientasi ini. Jika bobot dapat negatif, tanda hasil kali tidak lagi dijamin dan sifat tersebut dapat gagal; syarat domain harus dicantumkan sebelum mengandalkan monotonisitas optima.

## 2. Li Chao Tree

Untuk domain `x` terurut, simpan satu garis pada setiap node interval. Saat memasukkan garis baru, bandingkan garis baru dan garis tersimpan di titik tengah; simpan garis yang lebih baik pada titik tengah, lalu rekursifkan garis yang kalah hanya ke sisi tempat ia mungkin lebih baik. Query pada `x` menelusuri jalur akar-ke-daun dan mengambil minimum dari garis yang tersimpan di jalur. Dengan domain diskret berukuran `X`, insert dan query masing-masing $O(\log X)$, ruang $O(Q\log X)$ pada implementasi sparse setelah `Q` insert. Perbandingan evaluasi perlu overflow-safe (misalnya `BigInteger` sesuai batas input); struktur menangani slope tidak monoton tetapi mengasumsikan garis dan domain query yang terdefinisi jelas.
