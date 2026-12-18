# Solusi latihan — Modul 35

## Hash ring dan tombstone

Dengan aturan successor clockwise, hash 35 dimiliki B (token 40), 45 dimiliki C (80), dan 90 dimiliki A (wrap ke 10). Menambahkan token D=42 tidak memindahkan key hash 35, 45, atau 90. Rentang `(40,42]` yang kini dimiliki D sebelumnya dilayani B; misalnya key hash 41 berpindah dari B ke D.

Lookup tombstone berhenti saat key ditemukan di MemTable: tombstone berarti key dihapus, jadi jangan terus ke SSTable lama yang menyimpan nilai. Bila tidak ada di MemTable, periksa SSTable dari yang terbaru ke terlama; Bloom negative dapat melewati file, Bloom positive harus diikuti pencarian sebenarnya. `containsKey` membedakan key bertombstone bernilai null dari key yang tidak ada.
