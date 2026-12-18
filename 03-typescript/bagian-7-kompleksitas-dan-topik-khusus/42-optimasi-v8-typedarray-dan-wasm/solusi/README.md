# Solusi latihan — Modul 42

[← Kembali ke modul](../README.md)

### Latihan 1 — Rasio doubling
Jika `T(n)=cn`, rasio ideal `T(2n)/T(n)=2`. Jika `T(n)=cn²`, rasionya `4`; overhead tetap `a+cn` membuat rasio terukur `(a+2cn)/(a+cn)`, yang mendekati 1 saat overhead dominan dan mendekati 2 saat n besar.

### Latihan 2 — AoS vs SoA
Untuk n kecil, biaya membuat/mengisi TypedArray dan konversi dapat lebih besar daripada loop AoS; selain itu, V8 mungkin sudah mengoptimalkan objek monomorphic dan data masih muat cache, sehingga keuntungan locality SoA belum terbayar.

### Latihan 3 — Parser reproducible
Buat input CSV dan expected sum sebelum timer; warm-up implementasi; ukur hanya pemanggilan parser pada string yang sama; bandingkan hasil numerik exact terhadap `split(',').reduce(...)` di correctness phase di luar timer. Jalankan pada beberapa ukuran dua kali lipat dan simpan semua sampel serta versi runtime.
