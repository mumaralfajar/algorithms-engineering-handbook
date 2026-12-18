# Pembahasan — Trie dan radix tree

## 1. Penghematan node

Jumlah pastinya tidak dapat dihitung hanya dari informasi “1.000 URL berbagi prefix”; dibutuhkan panjang URL dan panjang cabang suffix masing-masing. Jika semua URL berbagi prefix sepanjang $P$ karakter, StandardTrie membangun kira-kira $P$ node prefix bersama sekali, lalu node untuk setiap karakter suffix yang berbeda. RadixTree memadatkan setiap jalur satu-anak: satu edge dapat mewakili seluruh prefix bersama, sehingga jumlah node internal kira-kira jumlah titik percabangan dan terminal, bukan satu node per karakter. Estimasikan dengan mendaftarkan seluruh prefix unik dan membandingkannya dengan jumlah titik branching/terminal; kompleksitas total pembangunan tetap $O(\sum L_i)$.

## 2. `LongestCommonPrefix`

Mulai dari akar dan posisi query 0. Pilih edge yang label pertamanya cocok, lalu bandingkan karakter label dengan query sampai mismatch atau salah satu habis. Tambahkan hanya karakter yang benar-benar cocok. Jika query berakhir di tengah label, kembalikan prefix yang cocok itu; jangan menyatakan key lengkap ditemukan kecuali node/posisi tersebut ditandai terminal. Waktu $O(L)$ dengan pencarian anak $O(1)$ rata-rata atau $O(\log \sigma)$ pada map terurut; ruang tambahan $O(1)$.

## 3. Validasi

Uji prefix yang berhenti pada node, di tengah edge, tepat pada akhir key, dan yang mismatch sebelum/di tengah edge. Bandingkan dengan pemindaian semua key pada dataset kecil.
