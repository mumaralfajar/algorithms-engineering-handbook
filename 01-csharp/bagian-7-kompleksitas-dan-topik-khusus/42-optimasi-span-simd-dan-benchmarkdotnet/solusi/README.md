# Solusi Modul 42

## Pembahasan latihan

1. Gunakan data deterministik sama; pastikan hasil numerik setara dengan toleransi floating-point dan hasil tidak dibuang. Ukur beberapa sampel setelah warm-up dan bandingkan median/rasio tanpa hard threshold.
2. Pool mengurangi alokasi buffer sementara berulang. Kembalikan dalam `finally`, jangan gunakan setelah return, dan pertimbangkan clear untuk data sensitif; ukuran buffer bisa melebihi permintaan.
