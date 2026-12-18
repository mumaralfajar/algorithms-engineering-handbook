# Solusi latihan — Modul 41

[← Kembali ke modul](../README.md)

### Latihan 1 — Work-span
`T₁/P+T∞=1200/8+100=250` adalah batas atas greedy, sedangkan `max(1200/8,100)=150` adalah batas bawah. Maka model membatasi waktu ideal pada rentang 150–250 unit.

### Latihan 2 — Push
Linearization point adalah CAS sukses yang mengganti head dari nilai lama ke node baru. Sebelum titik itu operasi belum tampak terjadi; setelah sukses node sudah menjadi puncak atomik stack.

### Latihan 3 — ABA dan wrap
Tag menjadikan head `(tag,index)`, sehingga perubahan A→B→A biasanya menaikkan tag dan CAS lama gagal. Tag 16-bit akhirnya dapat wrap setelah 65.536 perubahan; jika thread tertunda cukup lama, pasangan dapat berulang. Width lebih besar, reclamation/hazard protocol, atau asumsi bound operasi diperlukan untuk jaminan lebih kuat.
