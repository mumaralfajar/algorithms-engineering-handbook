# Solusi Modul 35

## Pembahasan latihan

1. Key 65 menuju node 70. Penambahan node 60 mengambil interval `(40,60]` dari node 70; bagian lain tidak berubah.
2. Periksa memtable dahulu; tombstone menghasilkan not-found dan menghentikan pencarian. Tanpanya, cari run terbaru ke terlama. Compaction membuang tombstone hanya jika tak ada nilai lebih tua yang bisa terungkap.
