# Solusi latihan P08

## 1. Batas kompleksitas

Untuk $n=200.000$, pendekatan kuadratik melakukan
$n^2=40.000.000.000$ pasangan, sedangkan
$n\log_2 n\approx200.000\cdot17.61\approx3.52$ juta langkah skala
perbandingan. Karena itu sort $O(n\log n)$ layak sebagai kandidat dan
kuadratik biasanya terlalu mahal dalam batas waktu kompetitif. Estimasi
konstan waktu; runtime aktual tetap bergantung mesin dan operasi.

## 2. Comparator menurun aman

C# dapat memakai `Array.Sort(values, (a, b) => b.CompareTo(a))` untuk
array `int[]`; Java dapat memakai `Integer[]` beserta
`Arrays.sort(values, Comparator.reverseOrder())`. `int[]` Java hanya
menerima urutan naik melalui `Arrays.sort(int[])`; alternatif tanpa boxing
adalah sort naik lalu membalik array secara in-place. Jangan mengurangkan
nilai karena `Int32.MaxValue - Int32.MinValue` overflow pada `int`.
Sorting memerlukan $O(n\log n)$ waktu; pembalikan setelahnya $O(n)$ waktu
dan $O(1)$ ruang tambahan. Comparator berbasis `CompareTo` membandingkan
secara langsung tanpa overflow.
