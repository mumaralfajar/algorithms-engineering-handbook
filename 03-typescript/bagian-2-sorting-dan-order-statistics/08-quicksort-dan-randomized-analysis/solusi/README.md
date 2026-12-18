# Pembahasan latihan — Modul 08

## 1. Tiga-arah partition

Dengan pivot acak yang dipilih dari elemen, partisi tiga-arah mengelompokkan semua nilai `< pivot`, `= pivot`, dan `> pivot`; kelompok sama tidak diproses kembali. Untuk `k` nilai berbeda, biaya partisi per tingkat adalah linear dan analisis indikator/entropy memberi ekspektasi $O(n(1 + H(p)))$, dengan `H(p) <= log₂ k`; jadi waktu yang diharapkan $O(n \log k)$. Jika semua nilai sama (`k=1`), cukup satu pemindaian $\Theta(n)$. Bound ini adalah expected-time dengan asumsi randomisasi pivot yang sesuai, bukan jaminan worst-case untuk pivot deterministik buruk.

## 2. IntroSort pada data duplikat

Ganti partisi dua-arah dengan Dutch National Flag: pertahankan batas `<`, belum diperiksa, dan `>`; jangan rekursi pada blok `=`. Ukur comparator-call count pada dataset sama, urutan input dan seed sama, dengan 90% nilai berulang. Kelompok besar duplikat terselesaikan dalam satu partisi sehingga perbandingan biasanya turun dibanding partisi yang terus membagi duplikat di kedua sisi. Median aktual bergantung pada data dan pivot, jadi catat pengukuran, bukan mengklaim rasio tetap. Fallback heap sort pada kedalaman batas tetap menjaga worst case $O(n\log n)$; stack terkelola dapat dijaga $O(\log n)$ dengan memproses partisi lebih kecil dahulu.
