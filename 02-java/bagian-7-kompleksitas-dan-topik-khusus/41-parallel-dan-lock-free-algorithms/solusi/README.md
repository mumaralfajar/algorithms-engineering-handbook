# Solusi latihan — Modul 41

## Work-span dan ABA

Ada 16 operasi independen dan satu rantai 4 operasi, sehingga `T₁=20`, `T∞=4`. Untuk P=4, batas bawah `T₄≥max(20/4,4)=5`. Bound Brent memberi jadwal dengan `T₄≤20/4+4=9` (hingga asumsi unit work dan faktor rounding). Span membatasi speedup maksimum menjadi `T₁/T∞=5`.

Contoh ABA: thread 1 membaca head A dan successor B lalu terhenti. Thread 2 pop A, memodifikasi stack, lalu push kembali node A; head bernilai A lagi. Thread 1 CAS head dari A ke B berhasil, walau struktur di antaranya berubah dan B mungkin tak lagi successor A. CAS melihat nilai pointer sama, bukan riwayat. Tag versi membuat nilai head berbeda; reclamation scheme mencegah reuse berbahaya.
