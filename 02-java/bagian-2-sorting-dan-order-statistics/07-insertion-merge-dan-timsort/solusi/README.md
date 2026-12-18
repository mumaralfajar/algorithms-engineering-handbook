# Pembahasan latihan · Modul 07

## 1. Invariant run Timsort

Timsort mempertahankan invariant stack panjang run sehingga panjang run yang lebih tua tumbuh setidaknya seperti deret Fibonacci. Dengan aturan stronger $A > B+C$ (dan aturan terkait untuk tiga run teratas), susun ulang memberi $A > B+C \ge 2C$ ketika $B \ge C$; maka satu run lama setidaknya menggandakan skala relatif terhadap beberapa run baru. Secara rekursif batas bawah memenuhi relasi Fibonacci, sehingga untuk total panjang $n$ jumlah run pada stack adalah $O(\log n)$. Implementasi dan spesifikasi konkret perlu diperiksa terhadap versi Timsort yang dipakai, karena aturan merge invariants telah berubah antarimplementasi.

## 2. Binary insertion sort

Untuk setiap `i` dari 1 hingga akhir, simpan elemen `a[i]`, cari dengan binary search posisi penyisipan pada prefix terurut `[0,i)`, lalu geser suffix satu posisi ke kanan. Gunakan pencarian upper-bound (elemen yang sama tetap sebelum item baru) agar stabil. Perbandingan turun menjadi $O(n\log n)$, tetapi perpindahan elemen tetap $O(n^2)$; ruang tambahan $O(1)$. Ini berguna bila comparator mahal dan run kecil.

## 3. Verifikasi

Uji stabilitas dengan objek yang memiliki key sama dan urutan identitas berbeda; bandingkan hasil dengan `Arrays.sort(Object[])`.
