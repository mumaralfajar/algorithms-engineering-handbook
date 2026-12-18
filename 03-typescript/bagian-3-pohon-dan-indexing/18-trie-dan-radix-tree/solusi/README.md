# Pembahasan latihan — Modul 18

## 1. Kompresi prefix

Trie standar memiliki 20 node karakter berurutan untuk prefix bersama sebelum titik percabangan (root tidak dihitung). Radix Tree menggabungkan rangkaian tersebut menjadi satu label edge menuju node percabangan. Jadi penghematan pada prefix bersama itu `20 − 1 = 19` node internal; node suffix dan cabang setelah percabangan tidak berubah menurut asumsi soal. Jika prefix yang sama berakhir sebagai istilah sekaligus menjadi prefix istilah lain, node terminal harus tetap dipertahankan dan hitungan perlu disesuaikan.

Untuk kunci sepanjang `L`, pencarian masih membandingkan hingga $O(L)$ karakter, tetapi representasi path unary membutuhkan lebih sedikit node/pointer.

## 2. Top-K autocomplete berbobot

Simpan frekuensi/score pada terminal key dan metadata `maxScore` pada tiap subtree. Mulai dari node prefix, gunakan max-heap prioritas subtree berdasarkan `maxScore`; keluarkan subtree tertinggi, perluas anak-anaknya, dan kumpulkan terminal. Berhenti setelah memperoleh `K` hasil ketika batas skor kandidat berikutnya tidak melebihi skor hasil ke-K. Tanpa metadata batas, enumerasi seluruh kecocokan tetap benar tetapi bisa mahal.

Jika `V` node dikunjungi dan heap menampung paling banyak `V` kandidat, waktu worst-case $O(V\log V)$; pencarian prefix menambah $O(L)$. Memelihara `maxScore` setelah perubahan frekuensi perlu memperbarui jalur akar-ke-daun dalam $O(L)$.
