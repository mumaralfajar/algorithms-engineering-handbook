# Solusi latihan — Modul 42

## Membaca rasio dan validitas benchmark

Rasio doubling sampel: `205/100=2.05`, `420/205≈2.05`, `840/420=2.00`. Nilai ini konsisten dengan kernel mendekati linear pada rentang ukur tersebut, tetapi tidak membuktikan kompleksitas asimtotik: overhead tetap atau cache dapat menghasilkan slope serupa.

Ancaman validitas antara lain JIT/warmup belum stabil dan garbage collection atau proses lain mengganggu; CPU scaling/cache turut memengaruhi. Kurangi dengan warmup eksplisit, beberapa fork dan sampel, input deterministik, hasil dipakai melalui checksum/Blackhole, pencatatan hardware/JDK, dan pengulangan pada rentang ukuran lebih luas. Laporkan distribusi/sampel; jangan jadikan rasio waktu sebagai correctness gate.
