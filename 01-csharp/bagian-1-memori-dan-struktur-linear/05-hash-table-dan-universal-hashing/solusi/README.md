# Pembahasan — Hash table dan universal hashing

## 1. Pemetaan pasangan dan collision

Untuk $x\ne y$ modulo prima $p$, persamaan $ax+b=r$ dan $ay+b=s$ memiliki solusi tunggal:
$a=(s-r)(y-x)^{-1}\pmod p$, lalu $b=r-ax\pmod p$. Karena $r\ne s$, maka $a\ne0$. Jadi setiap pasangan residu terurut berbeda muncul tepat sekali saat $(a,b)$ dipilih seragam dengan $a\in\{1,\ldots,p-1\}$, $b\in\{0,\ldots,p-1\}$.

Residunya berbeda modulo $p$, tetapi setelah reduksi `% m` keduanya masih dapat bertabrakan. Jika ukuran kelas residu pada tiap bucket adalah $q_j$, probabilitas tepatnya adalah $\sum_j q_j(q_j-1)/(p(p-1))$; untuk pembagian merata dengan $m\mid p$, nilainya $(p-m)/(m(p-1))<1/m$. Maka klaim universal adalah batas peluang, bukan peluang nol. Kunci harus berbeda modulo $p$ seperti prasyarat modul.

## 2. Quarter-shrinking

Sesudah penghapusan, bila `Count <= Capacity / 4`, bangun tabel dengan kapasitas sekitar separuh kapasitas lama (namun tidak di bawah kapasitas minimum), lalu reinsert semua pasangan yang masih ada. Jangan memindahkan slot begitu saja: indeks hash dan jarak probe bergantung pada kapasitas/seed. Shrink hanya sesudah penghapusan selesai agar invariant Robin Hood tetap valid. Biaya satu shrink $O(n)$, tetapi jarak ambang seperempat dan kapasitas setengah mencegah resize berulang; amortized update tetap $O(1)$ ekspektasi, dengan worst-case collision $O(n)$.

## 3. Probe distance

`MaxProbeDistance()` adalah pengukuran empiris yang bergantung pada seed dan workload. Validasi nilai dengan seed tetap dan pastikan lookup tetap menemukan semua kunci setelah banyak insert/remove; jangan menganggap satu ambang maksimum deterministik sebagai teorema universal hashing.
