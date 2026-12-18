# Pembahasan — External sorting

## 1. Jumlah pass merge

Run awal sebanyak $\lceil1\text{ TB}/8\text{ GB}\rceil=128$ (rasio tetap 128 bila satuan biner dipakai konsisten). Dengan fan-in kira-kira 8.000, seluruh 128 run dapat digabung dalam satu pass merge. Jadi jawabannya **1 pass merge**, selain pass pembentukan run yang membaca/menulis data awal. Nyatakan satuan dan cadangan buffer output dalam implementasi nyata; fan-in efektif harus tetap setidaknya 128.

## 2. Replacement selection

Isi min-heap dengan paling banyak $M$ record dari input. Keluarkan minimum ke run aktif; record input berikutnya masuk heap aktif jika nilainya tidak lebih kecil dari record yang baru dikeluarkan, selain itu tandai “beku” untuk run berikut. Saat heap aktif habis, tutup run, aktifkan kembali record beku, lalu mulai run berikutnya. Heap memberi biaya $O(\log M)$ per record dan ruang $O(M)$. Untuk input kontinu acak, panjang run rata-rata mendekati $2M$; ini ekspektasi distribusi, bukan jaminan setiap run. Jika run awal rata-rata $2M$, jumlah run kira-kira $N/(2M)$.

## 3. Verifikasi

Uji dengan input terurut, terbalik, duplikat, dan acak; setiap run harus terurut, concatenation setelah merge harus sama multiset dengan input. Gunakan seed tetap untuk pengukuran rata-rata dan jangan menuntut setiap trial tepat $2M$.
