# Solusi latihan P02

## 1. Antrean BFS

Pada C#, gunakan `Queue<int>` dengan `Enqueue`/`Dequeue`; pada Java gunakan
`ArrayDeque<Integer>` dengan `addLast`/`removeFirst`; TypeScript gunakan
ring buffer atau array ditambah indeks `head` yang maju, bukan `shift()`.
Setiap dequeue memiliki biaya $O(1)$ amortized (ring buffer/array dinamis
sesuai implementasi). Menjalankan BFS atas graf memerlukan $O(V+E)$ waktu dan
$O(V)$ ruang antrean serta status kunjungan.

## 2. Sort angka TypeScript

Default `sort()` membandingkan representasi string; karena itu angka `10`
diurutkan sebelum `2` dan input `[10, 2]` tetap tampak `[10, 2]`. Comparator
numerik adalah `arr.sort((a, b) => a - b)`. Untuk $n=100.000$, sort
komparatif umumnya $O(n\log n)$ waktu; ruang bergantung implementasi sort.
