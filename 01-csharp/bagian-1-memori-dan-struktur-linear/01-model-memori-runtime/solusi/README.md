# Pembahasan — Model memori runtime

## 1. Estimasi cache miss

Dengan asumsi soal, `Point3D[]` memerlukan kira-kira dua line untuk tiga elemen. Batas atas model ini adalah
$\lceil 10^6/3\rceil \times 2 = 666.668$ line fetch. Untuk `Point3DClass[]`, asumsi satu miss untuk setiap pointer dereference memberi $10^6$ miss. Ini batas model, bukan prediksi hardware: objek berdekatan, prefetcher, cache yang sudah hangat, dan ukuran header dapat mengubah hasil.

## 2. `ReverseInPlace<T>`

Pasangkan indeks `left = 0` dan `right = span.Length - 1`; selama `left < right`, tukar kedua nilai lalu naikkan `left` dan turunkan `right`. Loop invariant: sebelum setiap iterasi, prefix sebelum `left` dan suffix setelah `right` sudah berisi elemen terbalik pada posisi akhir; bagian di antara keduanya belum diproses. Pertukaran menjaga invariant, dan ketika indeks bertemu/bersilangan seluruh span benar. Waktu $O(n)$, ruang tambahan $O(1)$; memakai `Span<T>` dan swap langsung tidak membuat array atau string baru.

## 3. Verifikasi alokasi nol

Ukur `GC.GetAllocatedBytesForCurrentThread()` tepat sebelum dan sesudah pemanggilan setelah pemanasan JIT, dengan input dan buffer yang sudah dibuat di luar pengukuran. Hasil nol menunjukkan jalur pemrosesan tidak mengalokasikan objek terkelola pada thread tersebut; jangan sertakan pembuatan input, interpolasi string, atau assertion yang mengalokasikan di dalam rentang ukur. Waktu pemindaian tetap $O(n)$.
