# Pembahasan latihan — Modul 01

## 1. Ukuran representasi titik 3D

`Float64Array` memerlukan `10^6 × 3 × 8 = 24.000.000` byte (sekitar 24 MB desimal). Dengan model sederhana pada soal, tiap objek titik memiliki header 12 byte dan tiga slot angka 8 byte, yaitu 36 byte. Array yang mengacu ke sejuta objek menambah sekitar 4.000.000 byte pointer terkompresi, sehingga totalnya sekitar 40.000.000 byte. Dibanding buffer kontigu, representasi objek memerlukan kira-kira 16 MB tambahan (sekitar 12 MB jika hanya membandingkan objek-objek tanpa array referensi).

Ini estimasi, bukan ukuran heap V8 yang dijamin: alignment, tagging, inline properties, dan implementasi engine dapat mengubah angka. Kedua representasi sama-sama memuat sejuta nilai `x`, `y`, dan `z`; selisih datang dari header/pointer objek.

## 2. Shape objek yang seragam

Bangun setiap titik dengan urutan dan himpunan properti yang sama, misalnya `{ x, y, z, tag: undefined }`, sejak konstruksi awal. Jangan menambah `tag` belakangan hanya pada beberapa objek. `Object.keys` kemudian menghasilkan `["x", "y", "z", "tag"]` untuk semuanya. Ini mengurangi variasi hidden class dan membantu inline cache pada akses properti; kesamaan `Object.keys` sendiri merupakan pemeriksaan struktur yang terlihat, bukan bukti langsung bahwa optimasi JIT tertentu terjadi.

**Biaya:** konstruksi dan pemindaian tetap $\Theta(n)$; field `tag` juga menambah ruang per objek.
