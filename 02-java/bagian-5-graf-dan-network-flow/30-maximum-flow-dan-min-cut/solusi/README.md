# Solusi latihan — Modul 30

## Aliran dan cut

Salah satu urutan augmentasi:

1. `s→a→t`: kirim 2 (edge `a→t` jenuh).
2. `s→b→t`: kirim 2 (edge `s→b` menyisakan 0).
3. `s→a→b→t`: kirim 1 (edge `a→b` dan kapasitas sisa `b→t` masing-masing 1).

Total flow `2+2+1=5`. Setelah augmentasi, kedua edge keluar dari s jenuh, sehingga residual reachability dari s adalah `S={s}`. Cut keluar dari S berkapasitas `c(s,a)+c(s,b)=3+2=5`, sama dengan flow; ini sertifikat optimalitas min-cut/max-flow. Konservasi: a menerima 3 dan mengirim 2+1; b menerima 2+1 dan mengirim 3; t menerima 5.
