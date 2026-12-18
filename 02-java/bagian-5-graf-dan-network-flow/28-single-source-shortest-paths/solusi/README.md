# Solusi latihan — Modul 28

## Dijkstra dan Bellman–Ford

Ekstraksi Dijkstra:

1. `s`: final 0; relaksasi memberi `a=4,b=1`.
2. `b`: final 1; `a` membaik menjadi 3, `t=8`.
3. `a`: final 3; `t` membaik menjadi 4.
4. `t`: final 4. Lintasan `s→b→a→t`, bobot 4.

Setelah `b→a` menjadi −3, jarak matematis ialah `b=1,a=−2,t=−1`. Pada urutan edge ini implementasi Dijkstra yang mengizinkan pembaruan sebelum ekstraksi `a` mungkin kebetulan menemukan hasil tersebut; itu tidak memulihkan jaminan algoritma, karena asumsi nonnegatif dilanggar. Contoh kegagalan langsung: `s→a=2,s→b=5,b→a=−4,a→t=2`; Dijkstra menetapkan a=2 dan dapat mengekstrak/menutupnya sebelum b, padahal jarak benar a=1. Bellman–Ford berulang merelaksasi edge sampai stabil dan mendeteksi siklus negatif lewat pass tambahan.
