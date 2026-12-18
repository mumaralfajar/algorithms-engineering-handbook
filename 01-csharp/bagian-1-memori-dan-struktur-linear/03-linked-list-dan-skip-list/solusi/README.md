# Pembahasan — Linked list dan skip list

## 1. Jumlah pointer forward

Jika setiap node selalu memiliki level dasar dan tambahan level dipromosikan independen dengan peluang $p$, jumlah slot `Forward` per node berdistribusi geometrik dengan ekspektasi $1+p+p^2+\dots=1/(1-p)$. Jadi ekspektasi total untuk $n$ node adalah $4n/3$ pada $p=1/4$, dan $2n$ pada $p=1/2$ (abaikan sentinel dan batas level maksimum).

## 2. `CountLessThan` dengan span

Simpan pada tiap link level $i$ jumlah node level-0 yang dilewati. Saat mencari, turun dari level tertinggi; selama key tujuan masih `< key`, tambahkan span link ke peringkat berjalan lalu maju. Hasilnya adalah banyak key yang lebih kecil. Saat insert/delete, perbarui span link yang disentuh menggunakan peringkat predecessor pada tiap level; semua operasi harus menjaga bahwa span antarnode sama dengan jarak pada level dasar. Kompleksitas pencarian dan update $O(\log n)$ ekspektasi, ruang $O(n/(1-p))$ ekspektasi.

## 3. Uji distribusi

Seed acak yang tetap membuat tes dapat direproduksi. Catat jumlah langkah pencarian pada beberapa query untuk $n=4096$, lalu bandingkan rerata dan ekor distribusi, bukan menuntut satu jumlah langkah deterministik. Skip list memberi batas ekspektasi logaritmik, bukan batas worst-case; kasus terburuk tetap $O(n)$.
