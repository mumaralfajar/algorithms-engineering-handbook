# Pembahasan — Two pointers dan binary search

## 1. Elemen negatif membatalkan monotonicity

Ambil `nums = [4, -5, 2]`, batas `K=2`. Algoritma jendela positif saja melihat jumlah 4 melebihi K lalu menggeser `left` melewati indeks 0. Setelah itu jendela `[−5,2]` valid dengan panjang 2, tetapi subarray `[4,−5,2]` yang jumlahnya 1 dan panjang 3 sudah tidak dapat ditemukan. Menambah elemen negatif dapat menurunkan jumlah, sehingga alasan untuk membuang prefix berdasarkan jumlah terlalu besar tidak sah. Untuk array umum dengan negatif, gunakan prefix sum + struktur data/order statistic atau algoritma khusus, bukan window monotone biasa.

## 2. Membagi menjadi K subarray

Untuk array nonnegatif, cari nilai maksimum segmen $X$ dalam rentang `[max(nums), sum(nums)]`. Predicate feasible: scan kiri-ke-kanan dan mulai segmen baru ketika penambahan elemen akan melebihi $X$; hitung jumlah segmen. Feasible bila jumlahnya $\le K$. Jika $X$ feasible, setiap nilai lebih besar juga feasible, jadi binary search atas jawaban berlaku. Biaya satu pengecekan $O(n)$, total $O(n\log(\sum nums-\max nums))$; gunakan `long` agar jumlah tidak overflow. Bila jumlah segmen kurang dari K, segmen dapat dipecah selama ada cukup elemen; asumsi pembagian tepat K biasanya memerlukan $K\le n$.

## 3. Uji batas

Cakup nilai nol, `K=1`, `K=n`, satu elemen, dan jumlah yang mendekati batas integer. Predicate harus monoton nondecreasing terhadap batas maksimum yang diuji.
