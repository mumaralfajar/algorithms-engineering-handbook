# Pembahasan latihan · Modul 22

## 1. Mengukur rasio pruning untuk $n=22$

Tidak ada rasio hasil tetap: ia bergantung pada item, kapasitas, urutan pencarian, serta incumbent awal. Catat `visitedNodes` dan `prunedNodes` selama pencarian; laporkan `prunedNodes / 2^22` dengan $2^{22}=4.194.304$, dan sebutkan apakah node internal maupun daun dihitung. Untuk mengisolasi efek bound, gunakan instance dan urutan item yang sama pada semua eksperimen. Rasio bukan kompleksitas worst-case; kasus terburuk masih dapat mengunjungi $\Theta(2^n)$ node.

## 2. Menghitung semua solusi Sudoku

Gunakan bitmask kandidat untuk setiap baris, kolom, dan kotak 3x3; pilih sel kosong dengan MRV, coba setiap bit kandidat, rekursif, lalu undo bit dan isi sel. Untuk menghitung semua solusi, jangan berhenti pada solusi pertama dan gunakan penghitung `long` (atau `BigInteger` bila perlu). Ketepatan dijaga karena kandidat adalah tepat digit yang tidak melanggar constraint lokal; pencabangan mencoba seluruh kandidat legal. Kompleksitas eksponensial dalam jumlah sel kosong dan ruang rekursi $O(E)$, sehingga papan hampir kosong dapat memiliki ruang solusi sangat besar; uji pada puzzle dengan banyak solusi tetapi bukan papan kosong secara naif.
