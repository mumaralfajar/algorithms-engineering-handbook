# Solusi latihan — Modul 33

## Orientasi dan convex hull

Dengan `cross((b−a),(c−a))`, titik-titik sudut berurutan `(0,0),(2,0),(2,2),(0,2)` menghasilkan cross positif pada setiap belokan. Titik `(1,1)` berada di interior persegi: ia bukan extreme point, jadi tidak masuk hull. Hull adalah empat sudut persegi. Monotone chain standar yang menghapus cross `<=0` membuang titik kolinear di tengah sisi; bila semua titik pada garis, hanya dua ujung yang tersisa. Kebijakan mempertahankan semua titik boundary perlu mengubah kondisi penghapusan dan deduplikasi.

Koordinat dekat batas `long` bisa membuat hasil perkalian/selisih overflow sebelum tanda ditentukan. Hitung cross dengan `BigInteger` atau buktikan batas nilai koordinat sehingga hasil intermediate muat.
