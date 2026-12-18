# Pembahasan latihan · Modul 01

## 1. Ukuran `long[1000]` dan `Long[1000]`

Dengan asumsi compressed references 4 byte, header array 16 byte, header objek 12 byte, dan alignment objek ke 8 byte:

- `long[1000]`: $16 + 1000 \cdot 8 = 8.016$ byte; hasilnya sudah kelipatan 8.
- `Long[1000]`: array referensi $16 + 1000 \cdot 4 = 4.016$ byte, ditambah 1.000 objek `Long`. Satu objek berisi header 12 byte dan nilai 8 byte, dibulatkan menjadi 24 byte setelah alignment; total sekitar $4.016 + 24.000 = 28.016$ byte.

Perhitungan `Long[]` mengasumsikan nilai-nilai tidak memakai objek cache yang sama. Layout aktual bergantung pada JVM, konfigurasi heap, dan penggunaan cache; JOL dapat memverifikasi ukuran runtime.

## 2. Meratakan `Point3D[]`

Alokasikan `double[3 * points.length]`; untuk titik `i`, simpan `x`, `y`, `z` pada indeks `3*i`, `3*i+1`, `3*i+2`. Operasi balik membuat satu `Point3D` per triplet. Round-trip mempertahankan nilai `double` karena tidak ada konversi numerik selain penyalinan. Waktu dan ruang tambahan keduanya $\Theta(n)$.

## 3. Verifikasi

Perintah Maven pada modul menjalankan unit test yang ada; keberhasilan test bukan pengganti pengukuran ukuran objek di JVM target.
