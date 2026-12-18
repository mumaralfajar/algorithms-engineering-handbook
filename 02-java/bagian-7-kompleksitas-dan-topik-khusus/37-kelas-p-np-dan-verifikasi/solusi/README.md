# Solusi latihan — Modul 37

## Soundness dan completeness verifier Hamiltonian Cycle

Verifier menolak jika sertifikat bukan panjang V, simpul di luar `[0,V)`, ada duplikat, atau edge berurutan/penutup tidak ada. Jika sertifikat diterima, V entri berbeda dari himpunan V simpul berarti setiap simpul muncul tepat sekali; pemeriksaan edge membentuk cycle, jadi sound. Jika graph memiliki Hamiltonian cycle, tulis simpul-simpul cycle itu sebagai sertifikat; semua pemeriksaan lolos, jadi complete.

Sertifikat menyimpan V indeks, masing-masing `⌈log₂V⌉` bit, total `O(V log V)` bit, polynomial terhadap encoding adjacency matrix. Dengan matriks, lookup edge O(1), maka verifier Θ(V) waktu. Dengan edge list, encoding dan biaya membership lookup mengubah kompleksitas. Subset Sum harus menjumlahkan dengan overflow check; penjumlahan wrap dapat membuat sertifikat salah diterima.
