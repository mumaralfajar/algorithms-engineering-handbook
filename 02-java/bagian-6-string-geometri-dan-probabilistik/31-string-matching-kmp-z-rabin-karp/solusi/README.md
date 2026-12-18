# Solusi latihan — Modul 31

## KMP

Untuk `ababaca`, prefix function adalah `[0,0,1,2,3,0,1]`: `aba` memiliki border `a`, `abab` border `ab`, `ababa` border `aba`; sesudah `c`, tidak ada suffix nonkosong yang menjadi prefix pattern.

Dalam text `zzabababaca`, match mulai indeks 4 (indeks nol). Ketika karakter tidak cocok, KMP mempertahankan bagian suffix yang juga prefix pattern melalui nilai prefix function, tanpa mengulang pemindaian text. Worst-case preprocessing O(m) dan pemindaian O(n), total O(n+m). Rabin–Karp harus memverifikasi substring saat hash sama karena collision dapat memberi kandidat palsu; hash berbeda aman menolak kandidat.
