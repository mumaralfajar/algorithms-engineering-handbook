# Solusi latihan — Modul 29

## Floyd–Warshall

Jarak awal diagonal nol; edge yang diberikan mengisi `A→B=3`, `B→C=2`, `A→C=9`, `C→A=8`; pasangan lain infinity. Saat simpul internal B diizinkan, `A→C=min(9,3+2)=5`. Siklus `A→B→C→A` berbobot `3+2+8=13`, positif, sehingga bukan siklus negatif. Floyd–Warshall dan Johnson memberi hasil sama karena tidak ada siklus negatif; Johnson lebih baik secara asimtotik pada graf sparse dengan heap, tetapi memerlukan Bellman–Ford potensial awal.

Jangan menjumlahkan sentinel infinity dengan nilai lain tanpa guard; angka infinity sentinel yang mendekati `Long.MAX_VALUE` dapat overflow. `Math.addExact` dapat mendeteksi overflow, tetapi representasi jarak tetap harus membedakan nilai tak terjangkau.
