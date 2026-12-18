# Pembahasan — Order statistics dan BFPRT

## 1. Substitution untuk BFPRT

Untuk ukuran di atas ambang, pengelompokan lima memberi recurrence standar
$T(n)\le T(\lceil n/5\rceil)+T(7n/10+O(1))+an$.
Dengan hipotesis $T(k)\le ck$ untuk submasalah lebih kecil, bagian rekursif paling banyak $(1/5+7/10)cn+O(c)=0{,}9cn+O(c)$. Suku linear kerja partisi menambah $an$. Pilih $c$ cukup besar agar $0{,}1cn$ menyerap $an$ dan konstanta lantai untuk $n\ge140$; akibatnya $T(n)\le cn$. Basis hingga 140 diserap dengan memperbesar $c$. Maka waktu worst-case $O(n)$.

## 2. K-smallest dari stream

Pertahankan max-heap paling banyak $k$ nilai terkecil sejauh ini. Isi hingga $k$; setelah penuh, abaikan nilai yang tidak lebih kecil dari root, selain itu ganti root dan sift-down. Setelah stream selesai, root adalah nilai ke-$k$ terkecil (untuk duplikat, definisikan urutan statistik berdasarkan multiplicity). Waktu $O(n\log k)$, ruang $O(k)$. Validasi $1\le k\le n$; untuk `k=0` atau stream lebih pendek dari $k$, kontrak harus menyatakan error/hasil kosong.

## 3. Uji

Bandingkan hasil terhadap pengurutan seluruh input untuk array kecil dan stream acak, termasuk nilai duplikat serta $k=1$ dan $k=n$. BFPRT/QuickSelect in-place memiliki ruang dan mutasi berbeda dari varian heap stream.
