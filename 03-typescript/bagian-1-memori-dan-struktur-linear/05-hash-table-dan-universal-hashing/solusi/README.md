# Pembahasan latihan — Modul 05

## 1. Terminasi dini Robin Hood

Dalam probe sequence linear, `currentPsl` adalah jarak pencarian key dari slot hash asalnya. Saat pencarian mencapai slot berisi elemen dengan `psl < currentPsl`, elemen itu telah menempuh jarak lebih pendek daripada key yang dicari. Jika key target ada di posisi berikutnya, aturan Robin Hood saat penyisipan seharusnya sudah menukar elemen yang jaraknya lebih kecil dengan pendatang yang lebih jauh. Karena invariant itu, key target tidak mungkin berada melewati slot tersebut, jadi pencarian dapat berhenti.

Argumen mengasumsikan tabel tidak memiliki tombstone yang mematahkan rangkaian probe, atau mekanisme delete telah menjaga invariant dengan benar. `get` tetap $O(1)$ rata-rata, tetapi worst case $O(n)$.

## 2. Shrinking

Saat load factor turun di bawah `0.25`, bangun ulang tabel dengan kapasitas setidaknya dua kali jumlah entri agar faktor muat kembali moderat. Reinsert setiap entri aktif menggunakan fungsi hash dan aturan Robin Hood; jangan menyalin indeks slot lama karena kapasitas dan posisi hash berubah. Jangan shrink di bawah kapasitas minimum.

Fuzz test dapat menginterleaving `set`, `get`, dan `delete`, lalu membandingkan hasilnya dengan `Map` referensi setelah tiap operasi. Resize menelan $O(n)$ sekali-sekala, sementara hysteresis antara threshold grow dan shrink mencegah resize berulang saat ukuran berfluktuasi; operasi tetap $O(1)$ amortisasi (expected untuk hashing).
