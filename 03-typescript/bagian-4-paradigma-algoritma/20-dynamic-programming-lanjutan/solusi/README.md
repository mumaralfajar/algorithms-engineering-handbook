# Pembahasan latihan — Modul 20

## 1. Rerooting

Gunakan `distSum[v] = distSum[u] - subtreeSize[v] + (n - subtreeSize[v])`. Dengan `n=5`, `subtreeSize[v]=2`, dan `distSum[u]=8`, hasilnya `8 - 2 + 3 = 9`. Ketika akar berpindah satu sisi ke `v`, dua simpul di subtree `v` menjadi satu langkah lebih dekat (kurangi 2), sedangkan tiga simpul di luar subtree menjadi satu langkah lebih jauh (tambah 3). Setiap edge diproses konstan kali setelah subtree size dihitung postorder, jadi waktu $\Theta(n)$ dan ruang $\Theta(n)$.

## 2. Held-Karp

Tabel datar yang dialokasikan berukuran `numMasks × n = 2⁴ × 4 = 64` entri, walaupun separuh slot tidak valid karena endpoint harus berada dalam mask. Ada 32 kombinasi `(mask,u)` valid secara kasar (setiap simpul `u` ada di setengah dari 16 mask). Batas longgar `n²2ⁿ` memberi `4²×16=256` kandidat operasi. Dengan hanya transisi valid dari endpoint dalam mask ke simpul di luar, jumlahnya tepat `n(n−1)2^(n−2) = 48` untuk n=4 (mengabaikan syarat start tertentu).

Memori dan waktu tumbuh eksponensial terhadap `n`; kenaikan satu simpul menggandakan jumlah mask, sehingga Held-Karp layak hanya untuk jumlah simpul kecil (misalnya sekitar 20, bergantung memori/runtime). Ruang tabel penuh $O(n2^n)$.
