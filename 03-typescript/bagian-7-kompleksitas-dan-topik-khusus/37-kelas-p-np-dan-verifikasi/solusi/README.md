# Solusi latihan — Modul 37

[← Kembali ke modul](../README.md)

### Latihan 1 — Siklus Hamiltonian
Witness adalah urutan n vertex. Verifier mengecek setiap vertex valid dan unik (misalnya bitmap `O(n)`), lalu mengecek n sisi termasuk sisi penutup lewat adjacency matrix, total `O(n)` pemeriksaan setelah membaca witness (atau `O(n²)` bila input matriks harus dipindai/validasi penuh).

### Latihan 2 — Verifikasi versus pencarian
Definisi NP hanya menjamin bahwa kandidat yang diberikan dapat diverifikasi polynomial. Ruang kandidat dapat berukuran eksponensial; mencoba semuanya tidak menjadi polynomial dari fakta bahwa satu kandidat cepat diperiksa.

### Latihan 3 — Indeks ganda
Mengizinkan satu elemen dipakai berkali-kali mengubah masalah menjadi unbounded subset sum dan dapat menerima sertifikat palsu, misalnya angka 3 dipakai dua kali untuk target 6 walau input hanya memiliki satu angka 3. Bitmap `used` harus menolak duplikasi.
