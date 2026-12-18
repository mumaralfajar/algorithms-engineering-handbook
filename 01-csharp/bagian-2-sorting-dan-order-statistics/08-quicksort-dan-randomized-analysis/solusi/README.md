# Pembahasan — Quicksort dan analisis acak

## 1. Hoare dibanding Lomuto

Partisi Hoare memindai dari kedua ujung dan menukar hanya pasangan yang terbukti berada di sisi yang salah; setelah pointer berpapasan, sebagian besar nilai sudah berada di sisi benar. Lomuto biasanya memindai sekali dan menukar setiap elemen yang memenuhi syarat ke batas depan, termasuk banyak pertukaran dengan dirinya sendiri, lalu menempatkan pivot. Pada data acak tertentu ini dapat menghasilkan sekitar sepertiga swap, tetapi faktor $3$ bukan jaminan: hasil tergantung pivot, nilai duplikat, dan implementasi.

## 2. `IntroSort<T>`

Gunakan `Comparison<T>` pada perbandingan pivot, insertion-sort untuk partisi kecil, dan heapsort ketika kedalaman rekursi melewati $2\lfloor\log_2 n\rfloor$. Teruskan comparator ke semua helper; jangan memakai cast ke `IComparable<T>`. Heapsort fallback memberi batas worst-case $O(n\log n)$, sementara ruang stack terbatasi dengan memproses partisi lebih kecil secara rekursif. Uji struct yang tidak mengimplementasikan `IComparable<T>` untuk memastikan comparator benar-benar dipakai.

## 3. Uji

Validasi hasil terurut dan multiset tetap sama untuk data acak, terurut, terbalik, duplikat, dan panjang kecil. Seed acak tetap memudahkan reproduksi; analisis randomized average tidak menggantikan fallback worst-case.
