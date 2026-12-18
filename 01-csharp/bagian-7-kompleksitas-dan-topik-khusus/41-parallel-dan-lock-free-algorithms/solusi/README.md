# Solusi Modul 41

## Pembahasan latihan

1. `max(120/P,20)`: P=4 memberi ≥30; P=16 memberi ≥20. Batas span berarti speedup maksimum 120/20=6.
2. Head bernilai A lagi sehingga CAS pointer saja tidak melihat perubahan riwayat/next. Version-tagged pointer/counter atau hazard/epoch reclamation dapat membantu; GC saja bukan bukti bebas ABA.
