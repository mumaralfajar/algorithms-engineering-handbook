# Pembahasan — Greedy dan matroid

## 1. Deadline sebagai matroid

Untuk pekerjaan unit-waktu, himpunan $A$ feasible tepat ketika setiap prefix deadline $t$ berisi paling banyak $t$ pekerjaan dengan deadline $\le t$. Heredity langsung: menghapus pekerjaan tidak dapat melanggar batas. Untuk augmentation, andaikan feasible $A,B$ dengan $|A|<|B|$ tetapi tidak ada elemen $e\in B\\setminus A$ yang dapat ditambahkan ke $A$. Setiap elemen tersebut lalu berada dalam suatu prefix $J_t=\{j:d_j\le t\}$ yang tight pada $A$ (memuat tepat $t$ pekerjaan). Prefix-prefix deadline saling nested; gabungkan tight prefix maksimal yang memblokir elemen-elemen itu. Pada setiap prefix gabungan, feasibility $B$ membatasi jumlah elemennya sebesar kapasitas yang sudah dipenuhi $A$, sehingga jumlah pekerjaan $B\\setminus A$ di gabungan tidak melebihi pekerjaan $A\\setminus B$ di sana. Di luar gabungan tidak ada elemen $B\\setminus A$ (semuanya terblokir), sehingga $|B\\setminus A|\le|A\\setminus B|$, bertentangan dengan $|B|>|A|$. Maka augmentation berlaku dan keluarga feasible adalah matroid. Batas prefix juga memberi uji feasibility dalam $O(n\log n)$ setelah mengurutkan deadline.

## 2. Counterexample 0/1 knapsack

Kapasitas 50; item `(weight,value)` adalah `(10,60)`, `(20,100)`, `(30,120)`. Rasio greedy memilih item pertama (6), lalu item kedua (5), total nilai 160 dengan berat 30; item ketiga tidak muat. Optimum memilih item kedua dan ketiga, berat 50 dan nilai 220. Jadi aturan rasio fractional knapsack tidak optimal untuk item tak terbagi.

## 3. Batas klaim greedy

Matroid menjamin greedy untuk pemilihan independent set berbobot dengan operasi urut bobot yang sesuai. Untuk masalah tanpa exchange property, greedy-choice property harus dibuktikan terpisah; counterexample di atas menggugurkan klaim rasio untuk 0/1 knapsack.
