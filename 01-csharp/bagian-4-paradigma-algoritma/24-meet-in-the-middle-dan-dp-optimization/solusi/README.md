# Pembahasan — Meet-in-the-middle dan optimasi DP

## 1. Quadrangle inequality

Definisikan $X=\sum_{i=l}^{j-1}a_i$, $Y=\sum_{i=j}^{k-1}a_i$, dan $Z=\sum_{i=k}^{r-1}a_i$. Maka
$C(l,k)+C(j,r)=(X+Y)^2+(Y+Z)^2$ dan
$C(l,r)+C(j,k)=(X+Y+Z)^2+Y^2$.
Selisih ruas kanan dikurangi ruas kiri adalah $2XZ$. Jika semua $a_i\ge0$, maka $X,Z\ge0$ dan selisih nonnegatif: berlaku $C(l,k)+C(j,r)\le C(l,r)+C(j,k)$. Dengan asumsi DP standar dan tie-breaking konsisten, kondisi Monge ini memberi argmin split monoton; bila elemen negatif, $XZ$ dapat negatif dan bukti gagal. Jadi prasyarat nonnegativitas harus dinyatakan sebelum menerapkan divide-and-conquer optimization.

## 2. Li Chao Tree

Simpan satu garis pada tiap node segmen domain koordinat. Saat menambahkan garis baru, bandingkan kedua garis di titik tengah; simpan yang lebih baik pada node, lalu rekursi ke sisi tempat garis yang kalah mungkin menjadi lebih baik (garis berpotongan paling banyak sekali). Query pada `x` mengevaluasi garis di sepanjang satu jalur dan mengambil minimum. Insert/query $O(\log C)$, ruang $O(C)$ untuk domain integer berukuran $C$ atau $O(q\log C)$ node pada implementasi sparse dengan $q$ insert. Gunakan perkalian/penjumlahan tipe lebar agar evaluasi garis tidak overflow.

## 3. Meet-in-the-middle

Bagi $n$ item menjadi dua bagian, enumerasi setiap subset dan jumlahnya ($O(2^{n/2})$ per sisi), urutkan satu daftar, lalu untuk setiap subset sisi lain cari pasangan terbaik dengan binary search atau sweep. Ini menukar ruang eksponensial penuh $O(2^n)$ menjadi sekitar $O(2^{n/2})$, dengan biaya pengurutan tambahan. Validasi kombinasi kosong dan jumlah yang dapat overflow.
