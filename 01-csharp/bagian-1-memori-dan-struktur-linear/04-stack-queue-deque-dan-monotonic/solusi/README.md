# Pembahasan — Stack, queue, deque, dan monotonic structure

## 1. Aggregate analysis histogram

Setiap indeks didorong ke stack tepat satu kali dan dikeluarkan paling banyak satu kali. Walaupun satu iterasi dapat menjalankan `while` panjang, total seluruh iterasi `while` paling banyak $n$ pop; jumlah push juga $n$. Maka total operasi stack paling banyak $2n$ (ditambah sentinel/flush linear), sehingga waktu $O(n)$ dan ruang $O(n)$. Ini adalah bukti aggregate yang tidak menghitung nested loop seolah-olah masing-masing $O(n)$ berulang.

## 2. Daily Temperatures

Simpan indeks yang suhunya belum menemukan hari lebih hangat. Untuk indeks `i`, selama suhu di puncak lebih kecil dari `temperatures[i]`, pop indeks `j` dan isi jawaban `i-j`; lalu push `i`. Indeks di stack selalu meningkat dan suhunya menurun ketat. Setiap indeks masuk/keluar sekali, jadi $O(n)$ waktu dan $O(n)$ ruang. Suhu sama tidak menyelesaikan hari sebelumnya, sehingga syaratnya `<`, bukan `<=`.

## 3. Differential tests

Bandingkan hasil terhadap implementasi brute force $O(n^2)$ pada array kecil acak, termasuk nilai sama, urutan naik/turun, panjang nol/satu, dan seluruh histogram dengan tinggi sama. Oracle brute force lebih lambat tetapi mudah dipercaya; ia bukan kode produksi. Kedua implementasi harus sama untuk setiap kasus.
