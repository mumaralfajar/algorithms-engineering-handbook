# Pembahasan latihan · Modul 13

## 1. Kebenaran `rank`

Invarian saat menelusuri node `x` adalah penghitung berisi semua key yang sudah diketahui lebih kecil dari target. Bila `key <= x.key`, seluruh kanan `x` dan `x` sendiri bukan key yang lebih kecil, jadi lanjut ke kiri. Bila `key > x.key`, semua `size(x.left)` key di kiri ditambah `x.key` lebih kecil dari target; tambahkan `size(left)+1` lalu lanjut ke kanan. Saat mencapai null, tepat semua key yang lebih kecil telah dihitung, termasuk ketika target tidak ada. Waktu $O(h)$, ruang $O(1)$ iteratif.

## 2. `rangeCount(low, high)`

Dengan key unik dan rentang inklusif, gunakan
`rank(high) - rank(low) + (contains(high) ? 1 : 0)`.
`rank(low)` menghitung key `< low`; `rank(high)` menghitung key `< high`. Tambahan satu memasukkan `high` bila benar ada. Jika `low > high`, kembalikan nol. Dua pencarian memerlukan $O(h)$ waktu total dan $O(1)$ ruang. Alternatif yang lebih eksplisit adalah `countLE(high)-countLT(low)`.
