# Pembahasan — Red-Black Tree

## 1. Batas ukuran subtree

Induksi pada black-height `bh(x)`. Basis `bh(x)=0`: subtree kosong memiliki nol node dan $0\ge2^0-1$. Untuk node internal, kedua anak memiliki black-height sekurangnya `bh(x)-1`; hipotesis induksi memberi masing-masing sedikitnya $2^{bh(x)-1}-1$ node internal. Maka
$|T_x|\ge1+2(2^{bh(x)-1}-1)=2^{bh(x)}-1$.
Jika node merah, tinggi black-only tetap sama pada anak; bila hitungan memasukkan warna `x`, definisi black-height harus konsisten pada kedua sisi. Pertidaksamaan ini menyiratkan `bh(x) <= log2(|T_x|+1)`.

## 2. Hapus root beranak tunggal

Jika root hitam memiliki satu anak, properti black-height mengharuskan anak tersebut merah (subtree nonkosong hitam tambahan tidak dapat hanya ada pada satu jalur). Ganti root dengan anak itu dan warnai anak/root baru hitam; urutan BST tetap terjaga, root hitam, dan jalur memperoleh jumlah node hitam yang sama. Implementasi sentinel/NIL mungkin mewakili kasus ini melalui delete-fixup, jadi uji juga root dengan anak NIL sesuai representasinya. Insert/delete/search tetap $O(\log n)$.

## 3. Pemeriksaan

Verifier berjalan dari root: root hitam, tidak ada merah-merah, semua jalur ke NIL memiliki black-height sama, serta urutan BST benar. Kompleksitas verifier $O(n)$; jangan memanggilnya pada setiap operasi benchmark.
