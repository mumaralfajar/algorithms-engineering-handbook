# Solusi latihan — Modul 35

[← Kembali ke modul](../README.md)

### Latihan 1 — Migrasi ring
Key tetap ditugaskan ke successor pertama searah jarum jam. Node baru hanya menjadi successor untuk key pada arc dari predecessor lama ke posisi node baru; key di arc lain memiliki successor sama.

### Latihan 2 — Tombstone
`get(k)` harus menghasilkan nilai “tidak ada”. Tombstone yang lebih baru menutupi nilai A pada SST lama; jika diabaikan, pembacaan lama dapat menghidupkan kembali data terhapus. Tombstone baru dibuang hanya setelah compaction memastikan semua nilai lama yang tertutupi juga dieliminasi.

### Latihan 3 — Threshold
Threshold lebih besar mengurangi frekuensi flush dan dapat mengurangi jumlah run sementara (read amplification), tetapi memtable memakai lebih banyak memori dan flush menghasilkan batch/pekerjaan lebih besar; konfigurasi compaction tetap menentukan write amplification.
