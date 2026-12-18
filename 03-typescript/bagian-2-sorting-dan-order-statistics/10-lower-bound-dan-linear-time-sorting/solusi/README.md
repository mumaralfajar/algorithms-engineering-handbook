# Pembahasan latihan — Modul 10

## 1. Mengapa pass LSD harus stabil?

Ambil input `[11, 21]`. Pass satuan menghasilkan urutan yang sama karena kedua digit satuan sama-sama 1. Pada pass puluhan, keduanya juga berada di bucket digit 1; pass yang tidak stabil boleh membaliknya menjadi `[21, 11]`, yang bukan urutan menaik. Pass stabil mempertahankan urutan yang telah ditetapkan digit-digit lebih rendah. Karena itu setiap pass baru wajib mempertahankan tie-order yang sudah dibangun agar urutan akhir benar.

## 2. `BigUint64Array`

Jalankan delapan pass stabil, satu untuk tiap byte dari least-significant ke most-significant. Pada setiap pass hitung frekuensi 256 bucket dari `(value >> BigInt(8 * pass)) & 0xffn`, ubah frekuensi menjadi offset prefix, lalu tulis item ke buffer tujuan dalam urutan input agar pass stabil. Tukar buffer sumber/tujuan setelah pass; delapan pass genap berarti hasil akhir kembali ke buffer awal jika implementasi mengatur awal demikian.

Waktu $\Theta(8n + 8·256)=\Theta(n)$ dan ruang tambahan $\Theta(n+256)$ untuk buffer serta counter. `BigInt` tidak boleh dicampur dengan `number`; signedness dan batas `BigUint64Array` juga perlu dijaga.
