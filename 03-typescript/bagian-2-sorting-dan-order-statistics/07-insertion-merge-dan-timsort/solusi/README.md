# Pembahasan latihan — Modul 07

## 1. Strictly decreasing run dan stabilitas

Membalik run yang strictly menurun membalik urutan elemen bernilai sama jika run itu non-increasing. Contoh: dua record `(kunci=5, id=A)` lalu `(kunci=5, id=B)` memenuhi non-increasing; membaliknya menghasilkan `B` sebelum `A`, melanggar stabilitas. Run menurun ketat tidak memiliki kunci sama, sehingga pembalikan tidak mengubah urutan relatif elemen setara.

## 2. Cutoff insertion sort

Misalkan rekursi berhenti pada subarray berukuran konstan `c = 16`, lalu mengurutkannya dengan insertion sort. Biaya dasar semua leaf subarray berjumlah $O(nc)=O(n)$ karena `c` tetap. Bagian merge sort di atasnya tetap memiliki $\Theta(\log(n/c))$ level dan memproses $\Theta(n)$ elemen per level; totalnya $\Theta(n\log n)$. Jumlah daun/pemanggilan pada kedalaman di bawah cutoff berkurang dibanding membelah sampai elemen tunggal, sementara kerja kecil lokal dilakukan oleh insertion sort.

**Ruang:** merge sort rekursif memerlukan stack $O(\log n)$ dan buffer merge sesuai implementasi.
