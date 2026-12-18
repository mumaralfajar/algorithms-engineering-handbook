# Pembahasan — Lower bound dan linear-time sorting

## 1. Decision tree

Ada $5!=120$ kemungkinan urutan input yang berbeda dan tiap daun harus membedakan satu permutasi. Pohon biner dengan tinggi $h$ memiliki paling banyak $2^h$ daun, maka $h\ge\lceil\log_2 120\rceil=\lceil6{,}906\dots\rceil=7$ perbandingan pada kasus terburuk.

## 2. Radix sort `double`

Ambil representasi IEEE-754 64-bit sebagai `ulong`. Untuk membuat urutan bit unsigned selaras dengan urutan numerik, ubah kunci: bila sign bit 1 (angka negatif), gunakan `~bits`; bila sign bit 0, gunakan `bits ^ 0x8000_0000_0000_0000`. Kemudian jalankan LSD radix sort delapan pass byte (atau dua belas/lebih sesuai radix yang dipilih), stabil pada tiap pass. Transformasi ini mengurutkan finite value termasuk nilai negatif dan signed zero secara konsisten; tentukan kebijakan eksplisit untuk NaN (IEEE total order atau kelompokkan), sebab operator numerik biasa tidak memberi urutan total pada NaN. Waktu $O(8n)$, ruang buffer $O(n)$.

## 3. Uji

Bandingkan terhadap comparator yang menetapkan kebijakan NaN yang sama; cakup nilai ekstrem, `-0`, `+0`, infinities, duplikat, dan angka negatif. Untuk kunci `double`, jangan mengubah endian byte saat membentuk nilai 64-bit; digit radix diambil dari bit numerik yang sama pada semua platform.
