# Solusi latihan — Modul 36

[← Kembali ke modul](../README.md)

### Latihan 1 — Dua versi
Versi 0 berjumlah 10. Versi 1 mewakili `[1,9,3,4]` dan berjumlah 17; query versi lama tetap 10 karena path baru saja yang disalin.

### Latihan 2 — Node baru
Pohon dengan 8 daun memiliki tinggi 3 edge. Path-copying membuat paling banyak satu node per level termasuk leaf, yaitu `3+1=4` node baru.

### Latihan 3 — Immutability
Jika leaf/index dan ancestor diperbarui pada tempat yang sama, root versi lama masih menunjuk node-node yang berubah; hasil query versi lama menjadi nilai terbaru. Menyalin jalur terlebih dahulu mempertahankan root lama dan berbagi hanya node yang tidak berubah.
